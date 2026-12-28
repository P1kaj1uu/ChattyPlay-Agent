import { useOutletContext } from 'react-router-dom'
import type { Account } from '@/types/goofish'
import React, { useEffect, useState } from 'react'
import { 
  Card, 
  Form, 
  Input, 
  Button, 
  Switch, 
  Select, 
  Table, 
  Space, 
  message, 
  Popconfirm,
  Row,
  Col,
  Tag,
  Typography
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  ReloadOutlined,
  GiftOutlined
} from '@ant-design/icons'
import { autoSellApi } from '@/services/goofish'
import type { AutoSellRule } from '@/types/goofish'

const { TextArea } = Input
const { Option } = Select
const { Text } = Typography

const DELIVERY_TYPES = [
  { value: 'fixed', label: '静态内容' },
  { value: 'api', label: 'API 接口' }
]

const AutoSell: React.FC = () => {
  const [rules, setRules] = useState<AutoSellRule[]>([])
  const accounts = useOutletContext<Account[]>()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form] = Form.useForm()
  const editor = React.useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (editingId) editor.current?.scrollIntoView({ block: 'nearest' })
  }, [editingId])
  const [deliveryType, setDeliveryType] = useState<'fixed' | 'api'>('fixed')

  useEffect(() => {
    loadRules()
  }, [])

  const loadRules = async () => {
    setLoading(true)
    try {
      const response = await autoSellApi.getRules()
      setRules(response.data?.rules || [])
    } catch (error) {
      message.error('加载规则失败')
    } finally {
      setLoading(false)
    }
  }

  const onFinish = async (values: any) => {
    setSaving(true)
    try {
      const { apiUrl, apiMethod, apiHeaders, ...fields } = values
      let headers: Record<string, string> = {}
      if (deliveryType === 'api' && apiHeaders?.trim()) {
        try {
          headers = JSON.parse(apiHeaders)
          if (!headers || Array.isArray(headers) || typeof headers !== 'object' ||
            Object.values(headers).some(value => typeof value !== 'string')) throw new Error()
        } catch {
          form.setFields([{ name: 'apiHeaders', errors: ['请输入键和值均为字符串的 JSON 对象'] }])
          return
        }
      }
      const data = {
        ...fields,
        accountId: fields.accountId || null,
        itemId: fields.itemId?.trim() || null,
        deliveryType,
        apiConfig: deliveryType === 'api' ? { url: apiUrl, method: apiMethod || 'GET', headers } : null
      }
      if (editingId) {
        await autoSellApi.updateRule(editingId, data)
        message.success('更新成功')
      } else {
        await autoSellApi.createRule(data)
        message.success('添加成功')
      }
      form.resetFields()
      setDeliveryType('fixed')
      setEditingId(null)
      loadRules()
    } catch (error) {
      message.error('操作失败')
    } finally {
      setSaving(false)
    }
  }

  const onEdit = (record: AutoSellRule) => {
    if (record.deliveryType === 'stock') {
      message.info('库存规则暂不支持在此编辑')
      return
    }
    form.resetFields()
    setEditingId(record.id)
    const type = record.deliveryType === 'api' ? 'api' : 'fixed'
    setDeliveryType(type)
    
    const formValues: any = {
      name: record.name,
      enabled: record.enabled,
      itemId: record.itemId,
      accountId: record.accountId,
      triggerOn: record.triggerOn === 'ordered' ? undefined : record.triggerOn,
      deliveryContent: record.deliveryContent
    }
    
    if (type === 'api' && record.apiConfig) {
      try {
        const config = typeof record.apiConfig === 'string' ? JSON.parse(record.apiConfig) : record.apiConfig
        formValues.apiUrl = config.url
        formValues.apiMethod = config.method
        formValues.apiHeaders = typeof config.headers === 'string' ? config.headers : JSON.stringify(config.headers || {})
      } catch (e) {
        console.error('解析 API 配置失败', e)
      }
    }
    
    form.setFieldsValue(formValues)
  }

  const onCancelEdit = () => {
    setEditingId(null)
    form.resetFields()
    setDeliveryType('fixed')
  }

  const onDelete = async (id: number) => {
    try {
      await autoSellApi.deleteRule(id)
      message.success('删除成功')
      loadRules()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const columns = [
    {
      title: '规则名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: AutoSellRule) => (
        <Space>
          <GiftOutlined />
          {name}
          {!record.enabled && <Tag color="default">已禁用</Tag>}
        </Space>
      )
    },
    {
      title: '商品ID',
      dataIndex: 'itemId',
      key: 'itemId',
      render: (itemId?: string) => itemId || <Text type="secondary">全部商品</Text>
    },
    {
      title: '发货方式',
      dataIndex: 'deliveryType',
      key: 'deliveryType',
      render: (type: string) => {
        const config = DELIVERY_TYPES.find(t => t.value === type)
        return <Tag color={type === 'api' ? 'blue' : 'green'}>{config?.label || type}</Tag>
      }
    },
    {
      title: '触发时机',
      dataIndex: 'triggerOn',
      key: 'triggerOn',
      render: (trigger: string) => (
        <Tag>{trigger === 'paid' ? '付款后' : trigger === 'confirmed' ? '待收货后' : '请重新选择触发时机'}</Tag>
      )
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: AutoSellRule) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => onEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该规则？"
            onConfirm={() => onDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="text"
              danger
              size="small"
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      {/* 规则列表 */}
      <Card className="gf-table" style={{ marginBottom: 16 }}
        title="规则列表" extra={<Button type="text" icon={<ReloadOutlined />} onClick={loadRules}>刷新</Button>}>
        <Table
          columns={columns}
          dataSource={rules}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10, hideOnSinglePage: true }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      {/* 添加/编辑表单 */}
      <Row gutter={[20, 12]}>
        <Col ref={editor} xs={24} lg={15}>
          <Card
            title={editingId ? '编辑规则' : '添加规则'}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              initialValues={{
                enabled: true,
                triggerOn: 'paid',
                apiMethod: 'GET'
              }}
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="规则名称"
                    name="name"
                    rules={[{ required: true, message: '请输入规则名称' }]}
                  >
                    <Input placeholder="例如：虚拟商品自动发货" autoComplete="off" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="触发时机"
                    name="triggerOn"
                    rules={[{ required: true }]}
                  >
                    <Select>
                      <Option value="paid">付款后</Option>
                      <Option value="confirmed">进入待收货状态后</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="商品ID"
                    name="itemId"
                    extra="留空则适用于所有商品"
                  >
                    <Input placeholder="输入商品ID" autoComplete="off" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="关联账号"
                    name="accountId"
                    extra="留空则适用于所有账号"
                  >
                    <Select placeholder="选择账号" allowClear>
                      {accounts.map(account => (
                        <Option key={account.id} value={account.id}>
                          {account.nickname || account.id}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="发货方式">
                <Select
                  value={deliveryType}
                  onChange={setDeliveryType}
                >
                  <Option value="fixed">静态发货</Option>
                  <Option value="api">API 发货</Option>
                </Select>
              </Form.Item>

              {deliveryType === 'fixed' ? (
                <Form.Item
                  label="发货内容"
                  name="deliveryContent"
                  rules={[{ required: true, message: '请输入发货内容' }]}
                  extra="该内容将原样发送给买家"
                >
                  <TextArea rows={4} placeholder="例如：您的卡密是：ABC123" />
                </Form.Item>
              ) : (
                <>
                  <Form.Item
                    label="API 地址"
                    name="apiUrl"
                    rules={[{ required: true, type: 'url', message: '请输入有效的 API 地址' }]}
                  >
                    <Input placeholder="https://api.example.com/deliver" autoComplete="off" />
                  </Form.Item>
                  <Row gutter={16}>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="请求方法"
                        name="apiMethod"
                      >
                        <Select>
                          <Option value="GET">GET</Option>
                          <Option value="POST">POST</Option>
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        label="启用状态"
                        name="enabled"
                        valuePropName="checked"
                      >
                        <Switch />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item
                    label="请求头"
                    name="apiHeaders"
                    extra='JSON 格式，例如：{"Authorization": "Bearer xxx"}'
                  >
                    <TextArea rows={2} placeholder='{"Authorization": "Bearer xxx"}' />
                  </Form.Item>
                </>
              )}

              {deliveryType === 'fixed' && (
                <Form.Item
                  label="启用状态"
                  name="enabled"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>
              )}

              <Form.Item>
                <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                  {editingId && (
                    <Button onClick={onCancelEdit}>
                      取消
                    </Button>
                  )}
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={saving}
                    icon={editingId ? <EditOutlined /> : <PlusOutlined />}
                  >
                    {editingId ? '保存' : '添加'}
                  </Button>
                </Space>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        {/* 说明卡片 */}
        <Col xs={24} lg={9}>
          <Card className="gf-guide" title="使用说明" size="small">
            <Space direction="vertical" size="small">
              <Text>订单进入指定状态时，系统会匹配已启用的规则。</Text>
              <ul style={{ paddingLeft: 16, margin: 0 }}>
                <li><strong>静态发货</strong>直接发送填写的内容。</li>
                <li><strong>API 发货</strong>从外部接口获取内容。地址中可用 <code>{'{{orderId}}'}</code> 传递订单号。</li>
              </ul>
              <Text type="secondary">商品和账号都留空时，规则适用于所有商品和账号。</Text>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default AutoSell
