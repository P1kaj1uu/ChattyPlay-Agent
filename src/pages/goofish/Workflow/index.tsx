import React, { useEffect, useState } from 'react'
import { 
  Card, 
  Button, 
  Space, 
  message, 
  Modal, 
  Form, 
  Input, 
  Switch, 
  Tag,
  Typography,
  Row,
  Col,
  Empty,
  Divider,
  Popconfirm,
} from 'antd'
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined,
  BranchesOutlined,
  ArrowRightOutlined
} from '@ant-design/icons'
import { workflowApi } from '@/services/goofish'
import type { Workflow } from '@/types/goofish'

const { TextArea } = Input
const { Text, Title } = Typography

const NODE_TYPES = [
  { value: 'trigger', label: '触发器', color: 'blue' },
  { value: 'autoreply', label: '自动回复', color: 'green' },
  { value: 'delivery', label: '发货', color: 'orange' },
  { value: 'ship', label: '确认发货', color: 'cyan' },
  { value: 'delay', label: '延迟', color: 'purple' },
  { value: 'condition', label: '条件判断', color: 'red' }
]

const Workflow: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadWorkflows()
  }, [])

  const loadWorkflows = async () => {
    try {
      const response = await workflowApi.getWorkflows()
      setWorkflows(response.data?.workflows || [])
    } catch (error) {
      message.error('加载工作流失败')
    }
  }

  const onCreate = () => {
    setEditingId(null)
    form.resetFields()
    setModalVisible(true)
  }

  const onEdit = (workflow: Workflow) => {
    setEditingId(workflow.id)
    form.setFieldsValue({
      name: workflow.name,
      description: workflow.description,
      isDefault: workflow.isDefault,
      enabled: workflow.enabled
    })
    setModalVisible(true)
  }

  const onDelete = async (id: number) => {
    try {
      await workflowApi.deleteWorkflow(id)
      message.success('删除成功')
      loadWorkflows()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const onModalOk = async () => {
    try {
      const values = await form.validateFields()
      if (editingId) {
        await workflowApi.updateWorkflow(editingId, values)
        message.success('更新成功')
      } else {
        await workflowApi.createWorkflow({
          ...values,
          definition: {
            nodes: [
              { id: 'trigger', type: 'trigger', name: '触发', config: {}, posX: 100, posY: 200 },
              { id: 'delivery', type: 'delivery', name: '发货', config: {}, posX: 350, posY: 200 },
              { id: 'ship', type: 'ship', name: '标记发货', config: {}, posX: 600, posY: 200 }
            ],
            connections: [
              { fromNode: 'trigger', fromOutput: 'output_1', toNode: 'delivery', toInput: 'input_1' },
              { fromNode: 'delivery', fromOutput: 'output_1', toNode: 'ship', toInput: 'input_1' }
            ]
          }
        })
        message.success('创建成功')
      }
      setModalVisible(false)
      loadWorkflows()
    } catch (error) {
      message.error('操作失败')
    }
  }

  const renderWorkflowPreview = (workflow: Workflow) => {
    const nodeCount = workflow.definition?.nodes?.length || 0
    const edgeCount = workflow.definition?.connections?.length || 0
    
    return (
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        <div className="gf-flow-steps">
          {workflow.definition?.nodes?.map((node, index, nodes) => (
            <React.Fragment key={node.id}>
              {index > 0 && workflow.definition.connections?.some(
                link => link.fromNode === nodes[index - 1].id && link.toNode === node.id
              ) && <ArrowRightOutlined />}
              <span className="gf-flow-step" data-trigger={node.type === 'trigger'}>
                {node.name || NODE_TYPES.find(t => t.value === node.type)?.label || node.type}
              </span>
            </React.Fragment>
          ))}
        </div>
        <Text type="secondary" style={{ fontSize: '12px' }}>
          {nodeCount} 个节点 · {edgeCount} 条连线
        </Text>
      </Space>
    )
  }

  return (
    <div>
      <Card
        title={
          <Space>
            <BranchesOutlined />
            工作流管理
          </Space>
        }
        extra={
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            onClick={onCreate}
          >
            新建工作流
          </Button>
        }
      >
        {workflows.length === 0 ? (
          <Empty
            description="暂无工作流"
            style={{ padding: '40px 0' }}
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>
              创建第一个工作流
            </Button>
          </Empty>
        ) : (
          <Row gutter={[16, 16]}>
            {workflows.map((workflow) => (
              <Col xs={24} md={12} xxl={8} key={workflow.id}>
                <Card className="gf-flow"
                  size="small"
                >
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <Space direction="vertical" size={0}>
                        <Title level={5} style={{ margin: 0 }}>
                          {workflow.name}
                        </Title>
                        {workflow.isDefault && (
                          <Tag color="green">默认</Tag>
                        )}
                        {!workflow.enabled && (
                          <Tag color="default">已禁用</Tag>
                        )}
                      </Space>
                      <Space size="small">
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={() => onEdit(workflow)}
                        />
                        {!workflow.isDefault && (
                          <Popconfirm title="确定删除此工作流？" onConfirm={() => onDelete(workflow.id)}
                            okText="删除" cancelText="取消">
                            <Button type="text" size="small" danger aria-label="删除工作流" icon={<DeleteOutlined />} />
                          </Popconfirm>
                        )}
                      </Space>
                    </div>
                    
                    {workflow.description && (
                      <Text type="secondary" ellipsis>
                        {workflow.description}
                      </Text>
                    )}
                    
                    <Divider style={{ margin: '8px 0' }} />
                    
                    {renderWorkflowPreview(workflow)}
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Card>

      {/* 编辑/创建工作流弹窗 */}
      <Modal rootClassName="gf-modal"
        title={editingId ? '编辑工作流' : '新建工作流'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={onModalOk}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            enabled: true,
            isDefault: false
          }}
        >
          <Form.Item
            label="工作流名称"
            extra={!editingId ? '使用标准流程，触发后发送内容，再标记无需物流发货。' : undefined}
            name="name"
            rules={[{ required: true, message: '请输入工作流名称' }]}
          >
            <Input placeholder="例如：标准发货流程" autoComplete="off" />
          </Form.Item>

          <Form.Item
            label="描述"
            name="description"
          >
            <TextArea rows={2} placeholder="描述此工作流的用途" />
          </Form.Item>

          <Form.Item
            label="设为默认"
            name="isDefault"
            valuePropName="checked"
            extra="未指定流程的发货规则都会使用默认工作流"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            label="启用状态"
            name="enabled"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Workflow
