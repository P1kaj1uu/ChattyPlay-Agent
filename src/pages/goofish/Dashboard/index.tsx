import React, { useEffect } from 'react'
import { Card, Avatar, Button, Statistic, Badge, Space, Alert, Spin } from 'antd'
import { 
  UserOutlined, 
  ReloadOutlined,
  WarningOutlined
} from '@ant-design/icons'
import { useGoofishWebSocket } from '@/hooks/goofish'
import { useAccounts } from '@/hooks/goofish/useAccounts'
import { GOOFISH_USES_REMOTE_BACKEND } from '@/services/goofish/config'
import { getToken } from '@/utils/token'

const Dashboard: React.FC = () => {
  const { connected, connecting, status, failedStatusRequest, refetchStatus } = useGoofishWebSocket({
    onMessage: (data) => {
      if (data.type === 'status') {
        refetchStatus()
      }
    }
  })
  
  const { accounts, loadAccounts, state } = useAccounts()
  const loading = state === 'pending'
  const enabledIds = accounts.filter(a => a.enabled).map(a => a.id)
  const activeAccounts = enabledIds.length
  const accountKey = JSON.stringify(enabledIds.sort())
  useEffect(() => {
    if (activeAccounts) refetchStatus(true)
  }, [accountKey, activeAccounts, refetchStatus])
  useEffect(() => {
    if (!activeAccounts || !failedStatusRequest) return
    const timer = window.setTimeout(() => refetchStatus(), 10000)
    return () => window.clearTimeout(timer)
  }, [activeAccounts, failedStatusRequest, refetchStatus])

  const refresh = () => {
    loadAccounts()
    refetchStatus()
  }
  const statusUnavailable = activeAccounts > 0 && !status
  const connectedAccounts = accounts.filter(a => a.enabled && status?.clients?.some((c: any) => c.accountId === a.id && c.connected)).length
  const requiresSiteLogin = GOOFISH_USES_REMOTE_BACKEND && !getToken()

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {activeAccounts > 0 && failedStatusRequest && (
          <Alert type="warning" message="在线状态和消息统计刷新失败，10 秒后自动重试" />
        )}
        {state === 'stale' && <Alert type="warning" message="账号刷新失败，暂时显示上次的账号列表" />}
        {connecting ? (
          <div style={{ padding: '16px', textAlign: 'center' }}>
            <Spin size="small" />
            <span style={{ marginLeft: 8 }}>正在连接闲鱼服务器...</span>
          </div>
        ) : !connected && (
          <Alert
            message={requiresSiteLogin ? '需要站点账号登录' : '服务离线'}
            description={requiresSiteLogin
              ? '远程闲鱼后端需要使用本站用户名和密码登录，Google/GitHub 临时登录无法访问。'
              : '无法连接到闲鱼服务器，请检查服务是否正常运行。'}
            type="warning"
            showIcon
            icon={<WarningOutlined />}
            closable
          />
        )}

        {/* 统计卡片 */}
        <div className="gf-summary">
          <Statistic title="账号总数" value={accounts.length} loading={loading} />
          <Statistic title="启用账号" value={activeAccounts} loading={loading} />
          <Statistic title="在线账号" value={statusUnavailable ? '—' : connectedAccounts} loading={loading} />
          <Statistic title="消息总数" value={statusUnavailable ? '—' : activeAccounts ? status.messageCount : 0} loading={loading} />
        </div>

        {/* 账号状态列表 */}
        <Card className="gf-accounts" title="账号状态" extra={
          <Button type="text" icon={<ReloadOutlined />} onClick={refresh}>刷新</Button>
        }>
          {loading ? (
            <div className="gf-account-placeholder"><Spin size="small" /></div>
          ) : state === 'error' ? (
            <Alert type="warning" showIcon message="账号列表刷新失败" />
          ) : accounts.length === 0 ? (
            <div className="gf-account-placeholder">暂无账号，请先添加账号</div>
          ) : (
            <div>
              {accounts.map(account => {
                const clientStatus = status?.clients?.find((c: any) => c.accountId === account.id)
                const isConnected = clientStatus?.connected || false
                
                return (
                  <div className="gf-account" key={account.id}>
                    <Space size={12}>
                      <Avatar size={40} src={account.avatar} icon={<UserOutlined />} />
                      <div>
                        <strong>{account.nickname || account.userId || '未命名账号'}</strong>
                        <small>ID {account.id}{account.remark && ` · ${account.remark}`}</small>
                      </div>
                    </Space>
                    <Space>
                      <Badge 
                        status={account.enabled ? (isConnected ? 'success' : 'warning') : 'default'} 
                        text={
                          !account.enabled ? '已禁用' : 
                          statusUnavailable ? '状态未知' : isConnected ? '已连接' : '未连接'
                        } 
                      />
                    </Space>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </Space>
    </div>
  )
}

export default Dashboard
