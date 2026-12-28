import React, { useEffect, useState } from 'react'
import {
  Card,
  Select,
  List,
  Tag,
  Space,
  Button,
  Typography,
  Input,
  Switch
} from 'antd'
import {
  ReloadOutlined,
  SearchOutlined,
  FileTextOutlined,
  BugOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined
} from '@ant-design/icons'
import { logApi } from '@/services/goofish'
import type { LogEntry } from '@/types/goofish'

const { Option } = Select
const { Text } = Typography
const { Search } = Input

const LEVEL_CONFIG: Record<string, { color: string; icon: any }> = {
  DEBUG: { color: 'default', icon: <BugOutlined /> },
  debug: { color: 'default', icon: <BugOutlined /> },
  INFO: { color: 'blue', icon: <InfoCircleOutlined /> },
  info: { color: 'blue', icon: <InfoCircleOutlined /> },
  WARN: { color: 'orange', icon: <ExclamationCircleOutlined /> },
  warn: { color: 'orange', icon: <ExclamationCircleOutlined /> },
  ERROR: { color: 'red', icon: <ExclamationCircleOutlined /> },
  error: { color: 'red', icon: <ExclamationCircleOutlined /> }
}

const Logs: React.FC = () => {

  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [levelFilter, setLevelFilter] = useState<string>('ALL')
  const [searchText, setSearchText] = useState('')
  const [autoRefresh, setAutoRefresh] = useState(true)

  useEffect(() => {
    loadLogs()
    if (autoRefresh) {
      const interval = setInterval(loadLogs, 5000)
      return () => clearInterval(interval)
    }
  }, [levelFilter, autoRefresh])

  const loadLogs = async () => {
    setLoading(true)
    try {
      const response = await logApi.getLogs({
        level: levelFilter === 'ALL' ? undefined : levelFilter,
        limit: 100
      })

      // 解析日志行
      const lines = response.data?.lines || []
      const parsedLogs: LogEntry[] = lines.map((line: string, index: number) => {
        // 日志格式: 2026-02-27 10:30:45 | INFO | Context | Message
        const parts = line.split(' | ')
        let timestamp: string | undefined
        let level: LogEntry['level'] = 'INFO'
        let context: string | undefined
        let message = line

        if (parts.length >= 3) {
          const [timeStr, levelStr, ...rest] = parts
          timestamp = timeStr
          level = levelStr.trim() as LogEntry['level']

          if (rest.length > 1) context = rest.shift()?.trim()
          message = rest.join(' | ')
        }

        return {
          id: index,
          timestamp,
          level,
          context,
          message
        }
      })

      setLogs(parsedLogs)
    } catch (error) {
      console.error('加载日志失败', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter(log => {
    if (!searchText) return true
    return log.message?.toLowerCase().includes(searchText.toLowerCase()) ||
           log.context?.toLowerCase().includes(searchText.toLowerCase())
  })

  const getLevelIcon = (level: string) => {
    return LEVEL_CONFIG[level]?.icon || <FileTextOutlined />
  }

  const getLevelColor = (level: string) => {
    return LEVEL_CONFIG[level]?.color || 'default'
  }

  const formatTime = (time?: string): string => {
    if (!time) return '-'
    return new Date(time).toLocaleTimeString('zh-CN')
  }

  return (
    <div>
      <Card className="gf-logs">
        <Space wrap style={{ marginBottom: 12 }}>
          <Switch checked={autoRefresh} onChange={setAutoRefresh} checkedChildren="自动刷新" unCheckedChildren="已暂停" />
          <Select
            value={levelFilter}
            onChange={setLevelFilter}
            style={{ width: 120 }}
          >
            <Option value="ALL">全部级别</Option>
            <Option value="ERROR">错误</Option>
            <Option value="WARN">警告</Option>
            <Option value="INFO">信息</Option>
            <Option value="DEBUG">调试</Option>
          </Select>
          <Search
            placeholder="搜索日志"
            allowClear
            style={{ width: 200 }}
            onChange={(e) => setSearchText(e.target.value)}
            prefix={<SearchOutlined />}
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={loadLogs}
            loading={loading}
          >
            刷新
          </Button>
        </Space>
        <List
          dataSource={filteredLogs}
          renderItem={(log) => (
            <List.Item key={log.id}>
              <time>{formatTime(log.timestamp)}</time>
              <Tag icon={getLevelIcon(log.level)} color={getLevelColor(log.level)}>{log.level}</Tag>
              <Text type="secondary">{log.context || '—'}</Text>
              <code className="gf-log-message">{log.message}</code>
            </List.Item>
          )}
          loading={loading}
        />
      </Card>
    </div>
  )
}

export default Logs
