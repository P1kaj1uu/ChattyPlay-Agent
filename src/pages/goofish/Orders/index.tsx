import { useOutletContext } from 'react-router-dom'
import type { Account } from '@/types/goofish'
import React, { useEffect, useRef, useState } from 'react'
import { 
  Card, 
  Table, 
  Space, 
  Tag, 
  Button, 
  Select, 
  Image, 
  Modal, 
  Form, 
  message,
  Row,
  Col,
  Statistic,
  Tooltip,
  Typography
} from 'antd'
import {
  ReloadOutlined,
  SendOutlined,
  CheckCircleOutlined
} from '@ant-design/icons'
import { orderApi } from '@/services/goofish'
import type { Order } from '@/types/goofish'

const { Option } = Select
const { Text } = Typography

enum OrderStatus {
  FETCHING = 0,
  PENDING_PAYMENT = 1,
  PENDING_SHIPMENT = 2,
  PENDING_RECEIPT = 3,
  COMPLETED = 4,
  CLOSED = 6
}

const STATUS_CONFIG: Record<number, { text: string; color: string }> = {
  [OrderStatus.FETCHING]: { text: '获取中', color: 'default' },
  [OrderStatus.PENDING_PAYMENT]: { text: '待付款', color: 'orange' },
  [OrderStatus.PENDING_SHIPMENT]: { text: '待发货', color: 'blue' },
  [OrderStatus.PENDING_RECEIPT]: { text: '待收货', color: 'cyan' },
  [OrderStatus.COMPLETED]: { text: '交易成功', color: 'green' },
  [OrderStatus.CLOSED]: { text: '已关闭', color: 'default' }
}

const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const accounts = useOutletContext<Account[]>()
  const [loading, setLoading] = useState(false)
  const [refreshingId, setRefreshingId] = useState<string | null>(null)
  const [shippingModalVisible, setShippingModalVisible] = useState(false)
  const [shipping, setShipping] = useState(false)
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null)
  const [shippingForm] = Form.useForm()
  const [isMobile, setIsMobile] = useState(false)

  // 筛选条件
  const [selectedAccountId, setSelectedAccountId] = useState<string>('')
  const [selectedStatus, setSelectedStatus] = useState<number | ''>('')

  // 分页
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(20)

  // 检测移动端
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    if (selectedAccountId && !accounts.some(a => a.id === selectedAccountId)) {
      setSelectedAccountId('')
      setCurrentPage(1)
    }
    if (currentOrder && !accounts.some(a => a.id === currentOrder.accountId)) {
      setShippingModalVisible(false)
      setCurrentOrder(null)
    }
  }, [accounts, selectedAccountId, currentOrder])

  // 加载数据
  useEffect(() => {
    loadOrders()
  }, [selectedAccountId, selectedStatus, currentPage])

  const orderRequest = useRef(0)
  const loadOrders = async () => {
    const request = ++orderRequest.current
    setLoading(true)
    try {
      const params: any = {
        limit: pageSize,
        offset: (currentPage - 1) * pageSize
      }
      if (selectedAccountId) params.accountId = selectedAccountId
      if (selectedStatus !== '') params.status = selectedStatus

      const response = await orderApi.getOrders(params)
      if (request !== orderRequest.current) return
      setOrders(response.data?.orders || [])
      setTotal(response.data?.total || 0)
    } catch (error) {
      if (request === orderRequest.current) message.error('加载订单列表失败')
    } finally {
      if (request === orderRequest.current) setLoading(false)
    }
  }

  const onRefresh = async (orderId: string) => {
    setRefreshingId(orderId)
    try {
      await orderApi.refreshOrder(orderId)
      message.success('刷新成功')
      loadOrders()
    } catch (error) {
      message.error('刷新失败')
    } finally {
      setRefreshingId(null)
    }
  }

  const onShip = (order: Order) => {
    setCurrentOrder(order)
    setShippingModalVisible(true)
    shippingForm.resetFields()
  }

  const onShipSubmit = async (values: any) => {
    if (!currentOrder || shipping) return
    setShipping(true)
    try {
      if (values.shipmentType === 'free') {
        await orderApi.freeShipping(currentOrder.orderId)
      } else {
        await orderApi.confirmShipment(currentOrder.orderId)
      }
      message.success('发货成功')
      setShippingModalVisible(false)
      loadOrders()
    } catch (error) {
      message.error('发货失败，请核对订单状态后再试')
    } finally {
      setShipping(false)
    }
  }

  const getStatusText = (status: number): string => {
    return STATUS_CONFIG[status]?.text || '未知'
  }

  const getStatusColor = (status: number): string => {
    return STATUS_CONFIG[status]?.color || 'default'
  }

  const formatTime = (time?: string): string => {
    return time ? new Date(time).toLocaleString('zh-CN') : '-'
  }

  // 统计数据
  const stats = {
    pendingShipment: orders.filter(o => o.status === OrderStatus.PENDING_SHIPMENT).length,
    totalAmount: orders.reduce((sum, o) => {
      const price = parseFloat((o.price || '0').replace(/[¥￥,]/g, '')) || 0
      return sum + price
    }, 0)
  }

  const columns = [
    {
      title: '商品',
      dataIndex: 'itemTitle',
      key: 'itemTitle',
      render: (_: any, record: Order) => (
        <Space>
          {record.itemPicUrl && (
            <Image
              width={48}
              height={48}
              src={record.itemPicUrl}
              style={{ borderRadius: 4 }}
            />
          )}
          <div>
            <div style={{ fontWeight: 500 }}>{record.itemTitle || '未知商品'}</div>
            <Text type="secondary" style={{ fontSize: '12px' }}>
              {record.orderId}
            </Text>
          </div>
        </Space>
      )
    },
    {
      title: '买家',
      dataIndex: 'buyerNickname',
      key: 'buyerNickname',
      render: (nickname?: string) => nickname || '-'
    },
    {
      title: '金额',
      dataIndex: 'price',
      key: 'price',
      render: (price?: string) => (
        <Text strong style={{ color: '#27362e' }}>
          ¥{price || '0.00'}
        </Text>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      )
    },
    {
      title: '下单时间',
      dataIndex: 'orderTime',
      key: 'orderTime',
      render: formatTime
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: Order) => (
        <Space size="small">
          <Tooltip title="刷新订单">
            <Button 
              type="text" 
              size="small"
              icon={<ReloadOutlined spin={refreshingId === record.orderId} />}
              onClick={() => onRefresh(record.orderId)}
              loading={refreshingId === record.orderId}
            />
          </Tooltip>
          {record.status === OrderStatus.PENDING_SHIPMENT && accounts.some(a => a.id === record.accountId) && (
            <Button 
              type="primary" 
              size="small"
              icon={<SendOutlined />}
              onClick={() => onShip(record)}
            >
              发货
            </Button>
          )}
        </Space>
      )
    }
  ]

  return (
    <div>
      {/* 统计卡片 */}
      <div className="gf-summary" style={{ marginBottom: 16 }}>
        <Statistic title="总订单数" value={total} />
        <Statistic title="本页待发货" value={stats.pendingShipment} />
        <Statistic title="本页金额（元）" value={stats.totalAmount} precision={2} />
      </div>

      <Card className="gf-filter" style={{ marginBottom: 16 }}>
        <Space size="middle" wrap>
          <Select
            style={{ width: isMobile ? '100%' : 150, maxWidth: 200 }}
            placeholder="选择账号"
            allowClear
            value={selectedAccountId || undefined}
            onChange={(value) => {
              setSelectedAccountId(value || '')
              setCurrentPage(1)
            }}
          >
            {accounts.map(account => (
              <Option key={account.id} value={account.id}>
                {account.nickname || account.id}
              </Option>
            ))}
          </Select>

          <Select
            style={{ width: isMobile ? '100%' : 120, maxWidth: 150 }}
            placeholder="订单状态"
            value={selectedStatus}
            onChange={(value) => {
              setSelectedStatus(value)
              setCurrentPage(1)
            }}
          >
            <Option value="">全部状态</Option>
            {Object.entries(STATUS_CONFIG).map(([value, config]) => (
              <Option key={value} value={Number(value)}>
                {config.text}
              </Option>
            ))}
          </Select>

          <Button icon={<ReloadOutlined />} onClick={loadOrders}>
            刷新
          </Button>
        </Space>
      </Card>

      {/* 订单列表 */}
      <Card className="gf-table">
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="id"
          loading={loading}
          scroll={{ x: 'max-content' }}
          pagination={{
            current: currentPage,
            pageSize,
            total,
            onChange: (page) => setCurrentPage(page),
            showSizeChanger: false,
            hideOnSinglePage: true,
            simple: true
          }}
          expandable={{
            expandedRowRender: (record) => (
              <Card size="small" style={{ margin: 0 }}>
                <Row gutter={[8, 8]}>
                  <Col xs={12} sm={12} md={12}>
                    <Space direction="vertical" size="small">
                      <Text type="secondary">订单编号</Text>
                      <Text copyable style={{ fontSize: 12 }}>{record.orderId}</Text>
                    </Space>
                  </Col>
                  <Col xs={12} sm={12} md={12}>
                    <Space direction="vertical" size="small">
                      <Text type="secondary">商品ID</Text>
                      <Text style={{ fontSize: 12 }}>{record.itemId || '-'}</Text>
                    </Space>
                  </Col>
                  <Col xs={12} sm={12} md={12}>
                    <Space direction="vertical" size="small">
                      <Text type="secondary">买家ID</Text>
                      <Text style={{ fontSize: 12 }}>{record.buyerUserId || '-'}</Text>
                    </Space>
                  </Col>
                  <Col xs={12} sm={12} md={12}>
                    <Space direction="vertical" size="small">
                      <Text type="secondary">付款时间</Text>
                      <Text>{formatTime(record.payTime)}</Text>
                    </Space>
                  </Col>
                </Row>
              </Card>
            )
          }}
        />
      </Card>

      {/* 发货弹窗 */}
      <Modal rootClassName="gf-modal"
        title="确认发货"
        open={shippingModalVisible}
        onCancel={() => !shipping && setShippingModalVisible(false)}
        footer={null}
      >
        <Form
          form={shippingForm}
          layout="vertical"
          onFinish={onShipSubmit}
        >
          <Form.Item
            label="发货方式"
            name="shipmentType"
            rules={[{ required: true, message: '请选择发货方式' }]}
          >
            <Select placeholder="请选择">
              <Option value="free">免拼发货</Option>
              <Option value="manual">无需物流发货</Option>
            </Select>
          </Form.Item>

          <p>订单号 {currentOrder?.orderId}</p>
          <p>仅支持无需物流或免拼发货。需要填写物流单号的订单请在闲鱼客户端处理。</p>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button disabled={shipping} onClick={() => setShippingModalVisible(false)}>
                取消
              </Button>
              <Button type="primary" htmlType="submit" loading={shipping} icon={<CheckCircleOutlined />}>
                确认发货
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Orders
