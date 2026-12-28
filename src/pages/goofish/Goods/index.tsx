import { useOutletContext } from 'react-router-dom'
import type { Account } from '@/types/goofish'
import React, { useEffect, useRef, useState } from 'react'
import {
  Card,
  Row,
  Col,
  Image,
  Tag,
  Button,
  Select,
  Space,
  Typography,
  Statistic,
  Spin,
  Empty,
  message
} from 'antd'
import {
  ReloadOutlined,
  ShoppingOutlined,
} from '@ant-design/icons'
import { goodsApi } from '@/services/goofish'

const { Option } = Select
const { Text } = Typography

interface GoodsItem {
  id: string
  title: string
  price?: string
  picUrl?: string
  picWidth?: number
  picHeight?: number
  categoryId?: number
  itemStatus: number
  hasVideo?: boolean
  soldPrice?: string
  postInfo?: string
  accountId?: string
}

const Goods: React.FC = () => {
  const [goods, setGoods] = useState<GoodsItem[]>([])
  const accounts = useOutletContext<Account[]>()
  const [loading, setLoading] = useState(false)
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    localStorage.getItem('goofish_goods_filter_account') || ''
  )
  const [selectedStatus, setSelectedStatus] = useState<string>(
    localStorage.getItem('goofish_goods_filter_status') || ''
  )

  const [nextPage, setNextPage] = useState<number | null>(null)
  const requestId = useRef(0)
  const accountId = accounts.some(a => a.id === selectedAccountId) ? selectedAccountId : accounts[0].id
  useEffect(() => {
    setSelectedAccountId(accountId)
    localStorage.setItem('goofish_goods_filter_account', accountId)
    setGoods([])
    setNextPage(null)
    loadGoods()
    return () => { requestId.current++ }
  }, [accountId])

  const loadGoods = async (page = 1) => {
    const request = ++requestId.current
    setLoading(true)
    try {
      const response = await goodsApi.getGoods({ accountId, page })
      if (request !== requestId.current) return
      const data = response.data
      const items: GoodsItem[] = data.items || []
      setGoods(previous => {
        if (page === 1) return items
        const keys = new Set(previous.map(item => item.id))
        return [...previous, ...items.filter(item => !keys.has(item.id))]
      })
      setNextPage(data.nextPage && items.length ? page + 1 : null)
    } catch (error) {
      if (request === requestId.current) message.error('加载商品列表失败')
    } finally {
      if (request === requestId.current) setLoading(false)
    }
  }

  const onAccountChange = (value: string) => {
    setSelectedAccountId(value)
    localStorage.setItem('goofish_goods_filter_account', value)
  }

  const onStatusChange = (value: string) => {
    setSelectedStatus(value)
    localStorage.setItem('goofish_goods_filter_status', value)
  }

  const getStatusText = (status: number): string => {
    switch (status) {
      case 0: return '在售'
      case 1: return '已下架'
      default: return '未知'
    }
  }

  const getStatusColor = (status: number): string => {
    switch (status) {
      case 0: return 'success'
      case 1: return 'warning'
      default: return 'default'
    }
  }

  const filteredGoods = goods.filter(item => {
    if (selectedStatus === '') return true
    return item.itemStatus === Number(selectedStatus)
  })

  const stats = {
    total: goods.length,
    onSale: goods.filter(g => g.itemStatus === 0).length,
    offSale: goods.filter(g => g.itemStatus === 1).length
  }

  const getAccountNickname = (accountId: string): string => {
    const account = accounts.find(a => a.id === accountId)
    return account?.nickname || account?.userId || accountId
  }

  return (
    <div>
      {/* 统计卡片 */}
      <div className="gf-summary" style={{ marginBottom: 16 }}>
        <Statistic title="已加载商品" value={stats.total} />
        <Statistic title="在售" value={stats.onSale} />
        <Statistic title="已下架" value={stats.offSale} />
        <Statistic title="含视频" value={goods.filter(g => g.hasVideo).length} />
      </div>

      <Card className="gf-filter" style={{ marginBottom: 16 }}>
        <Space size="middle" wrap>
          <Select
            style={{ width: 180 }}
            placeholder="选择账号"
            value={accountId}
            onChange={onAccountChange}
          >
            {accounts.map(account => (
              <Option key={account.id} value={account.id}>
                {account.nickname || account.id}
              </Option>
            ))}
          </Select>

          <Select
            style={{ width: 120 }}
            placeholder="商品状态"
            value={selectedStatus}
            onChange={onStatusChange}
          >
            <Option value="">全部状态</Option>
            <Option value="0">在售</Option>
            <Option value="1">已下架</Option>
          </Select>

          <Button icon={<ReloadOutlined />} onClick={() => loadGoods()} loading={loading}>
            刷新
          </Button>
        </Space>
      </Card>

      {/* 商品列表 */}
      <Spin spinning={loading}>
        {filteredGoods.length === 0 ? (
          <Empty
            description="暂无商品"
            style={{ padding: '100px 0' }}
          />
        ) : (
          <Row gutter={[16, 16]}>
            {filteredGoods.map(item => (
              <Col xs={24} sm={12} lg={8} xl={6} key={item.id}>
                <Card className="gf-product" cover={
                  <div className="gf-product-photo">
                    {item.picUrl ? <Image src={item.picUrl} alt={item.title} preview={false} /> : <ShoppingOutlined />}
                    <Tag color={getStatusColor(item.itemStatus)}>{getStatusText(item.itemStatus)}</Tag>
                  </div>
                }>
                  <Text strong ellipsis={{ tooltip: item.title }} style={{ display: 'block' }}>{item.title}</Text>
                  <div className="gf-product-price">{item.price ? '¥' + String(item.price).replace(/^[¥￥]/, '') : '—'}</div>
                  <div className="gf-product-meta">
                    {item.accountId && <span>{getAccountNickname(item.accountId)}</span>}
                    <span>{[item.hasVideo ? '有视频' : '无视频', item.postInfo].filter(Boolean).join(' · ')}</span>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>
      {nextPage !== null && (
        <Button block style={{ marginTop: 16 }} loading={loading} onClick={() => loadGoods(nextPage)}>
          加载更多商品
        </Button>
      )}
    </div>
  )
}

export default Goods
