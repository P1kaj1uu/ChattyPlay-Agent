import React, { useEffect, useState, useRef } from 'react'
import { 
  List, 
  Input, 
  Button, 
  Avatar, 
  Badge, 
  message,
  Spin,
  Empty
} from 'antd'
import { 
  SendOutlined, 
  UserOutlined,
  LeftOutlined,
  MessageOutlined
} from '@ant-design/icons'
import { useOutletContext } from 'react-router-dom'
import type { Account } from '@/types/goofish'
import { useGoofishWebSocket } from '@/hooks/goofish'
import { conversationApi, messageApi } from '@/services/goofish'
import type { Conversation } from '@/types/goofish'

const { TextArea } = Input

interface MessageItem {
  id?: number
  senderId?: string
  senderName?: string
  content?: string
  direction?: 'in' | 'out'
  msgTime?: string
  timestamp?: number
}

const chatKey = (chat: Conversation) => JSON.stringify([chat.accountId, chat.chatId])

export const Conversations: React.FC = () => {
  const { connected, ws } = useGoofishWebSocket({
    onMessage: (data) => {
      // 处理 WebSocket 对话更新消息
      if (data.event === 'conversations' && data.data) {
        handleConversationsUpdate(data.data)
      }
    }
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<MessageItem[]>([])
  const [nextOffset, setNextOffset] = useState<number | null>(null)
  const listRequest = useRef(0)
  const [loading, setLoading] = useState(false)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [inputText, setInputText] = useState('')
  const [isMobile, setIsMobile] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const accounts = useOutletContext<Account[]>()
  const activeChat = useRef<string | null>(null)
  const messageRequest = useRef(0)
  const drafts = useRef(new Map<string, string>())

  useEffect(() => {
    if (selectedConversation && !accounts.some(a => a.id === selectedConversation.accountId)) {
      backToList()
    }
  }, [accounts, selectedConversation])

  useEffect(() => {
    const area = messagesEndRef.current?.closest('.gf-history')
    if (area) area.scrollTop = area.scrollHeight
  }, [messages, showChat, isMobile])

  const accountKey = JSON.stringify(accounts.map(a => a.id).sort())
  useEffect(() => {
    loadConversations()
  }, [accountKey])

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // 订阅 WebSocket 对话更新
  useEffect(() => {
    if (ws?.readyState === WebSocket.OPEN) {
      console.log('[Conversations] 订阅对话更新')
      ws.send(JSON.stringify({
        action: 'subscribe',
        events: ['conversations'],
        params: { limit: 50 }
      }))
    }

    return () => {
      if (ws?.readyState === WebSocket.OPEN) {
        console.log('[Conversations] 取消订阅对话更新')
        ws.send(JSON.stringify({
          action: 'unsubscribe',
          events: ['conversations']
        }))
      }
    }
  }, [ws])

  // 处理 WebSocket 对话更新
  const handleConversationsUpdate = (data: { conversations?: Conversation[]; total?: number }) => {
    const { conversations: newConversations } = data

    console.log('[Conversations] 处理对话更新:', newConversations?.length, '个对话')

    if (!newConversations || newConversations.length === 0) {
      console.log('[Conversations] 没有新对话，跳过更新')
      return
    }

    // 更新对话列表
    setConversations(prevConversations => {
      const updatedMap = new Map()

      // 先添加新对话数据
      for (const conv of newConversations) {
        updatedMap.set(chatKey(conv), conv)
      }

      // 保留旧数据中不在新数据里的对话
      for (const conv of prevConversations) {
        if (!updatedMap.has(chatKey(conv))) {
          updatedMap.set(chatKey(conv), conv)
        }
      }

      // 转换为数组并排序（最新的在前面）
      return Array.from(updatedMap.values()).sort((a, b) => {
        const timeA = Number(a.lastTime || 0)
        const timeB = Number(b.lastTime || 0)
        return timeB - timeA
      })
    })

    // 如果当前正在查看某个对话，检查是否有新消息
    if (selectedConversation) {
      const updatedConv = newConversations.find(c => chatKey(c) === chatKey(selectedConversation))
      if (updatedConv && updatedConv.unread > 0) {
        // 对话有新消息，重新加载消息
        const request = ++messageRequest.current
        conversationApi.getConversation(updatedConv.chatId, updatedConv.accountId).then(response => {
          if (request !== messageRequest.current || activeChat.current !== chatKey(updatedConv)) return
          const newMessages = response.data?.messages || []
          setMessages(newMessages)
          return conversationApi.markAsRead(updatedConv.chatId, updatedConv.accountId)
        }).catch(error => {
          console.error('加载消息失败:', error)
        })

        // 更新当前对话的信息（未读数、最后消息等）
        setSelectedConversation(updatedConv)
      }
    }
  }

  const formatTime = (time?: string | number): string => {
    if (!time) return ''

    let date: Date

    // 处理数字时间戳（毫秒）
    if (typeof time === 'number') {
      date = new Date(time)
    } else {
      // 处理字符串时间 - 尝试多种格式
      // 尝试标准格式
      date = new Date(time)

      // 如果解析失败，尝试 "2026/2/27 20:49:11" 格式
      if (isNaN(date.getTime())) {
        const parts = time.split(' ')
        if (parts.length === 2) {
          const datePart = parts[0].replace(/\//g, '-')
          const timePart = parts[1]
          date = new Date(`${datePart} ${timePart}`)
        }
      }

      // 如果还是失败，尝试 Unix 时间戳字符串
      if (isNaN(date.getTime())) {
        const timestamp = parseInt(time)
        if (!isNaN(timestamp)) {
          date = new Date(timestamp)
        }
      }
    }

    if (isNaN(date.getTime())) {
      console.warn('Invalid date format:', time)
      return String(time)
    }

    const now = new Date()
    const diff = now.getTime() - date.getTime()

    // 如果是未来的时间，直接返回格式化的日期时间
    if (diff < 0) {
      return date.toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`

    // 超过7天显示具体日期
    return date.toLocaleDateString('zh-CN')
  }

  const loadConversations = async (offset = 0) => {
    const request = ++listRequest.current
    setLoading(true)
    try {
      const response = await conversationApi.getConversations({ limit: 50, offset })
      if (request !== listRequest.current) return
      const page: Conversation[] = response.data.conversations
      const next = offset + page.length
      setNextOffset(page.length && next < response.data.total ? next : null)
      setConversations(previous => {
        if (!offset) return page
        const keys = new Set(previous.map(chatKey))
        return [...previous, ...page.filter(chat => !keys.has(chatKey(chat)))]
      })
    } catch (error) {
      if (request === listRequest.current) message.error('加载对话列表失败')
    } finally {
      if (request === listRequest.current) setLoading(false)
    }
  }

  const selectConversation = async (conversation: Conversation) => {
    const key = chatKey(conversation)
    if (activeChat.current) drafts.current.set(activeChat.current, inputText)
    activeChat.current = key
    setInputText(drafts.current.get(key) || '')
    setMessages([])
    setShowChat(true)
    setSelectedConversation(conversation)
    setMessagesLoading(true)

    const request = ++messageRequest.current
    // 标记对话为已读
    conversationApi.markAsRead(conversation.chatId, conversation.accountId).then(() => {
      // 更新对话列表中的未读数
      setConversations(prev =>
        prev.map(c =>
          chatKey(c) === chatKey(conversation) ? { ...c, unread: 0 } : c
        )
      )
    }).catch(error => console.error('标记已读失败:', error))

    try {
      const response = await conversationApi.getConversation(conversation.chatId, conversation.accountId)
      if (request !== messageRequest.current) return
      setMessages(response.data?.messages || [])
    } catch (error) {
      if (request === messageRequest.current) message.error('加载消息失败')
    } finally {
      if (activeChat.current === key) setMessagesLoading(false)
    }
  }

  const backToList = () => {
    if (activeChat.current) drafts.current.set(activeChat.current, inputText)
    activeChat.current = null
    messageRequest.current++
    setMessages([])
    setShowChat(false)
    setSelectedConversation(null)
  }

  const sendMessage = async () => {
    if (sending) return
    if (!inputText.trim() || !selectedConversation) {
      message.warning('请输入消息内容')
      return
    }

    setSending(true)
    try {
      await messageApi.sendMessage({
        accountId: selectedConversation.accountId,
        chatId: selectedConversation.chatId,
        toUserId: selectedConversation.userId,
        text: inputText.trim()
      })
      
      const key = chatKey(selectedConversation)
      drafts.current.delete(key)
      if (activeChat.current !== key) return
      // 添加消息到列表
      setMessages(prev => [...prev, {
        content: inputText.trim(),
        direction: 'out' as const,
        msgTime: new Date().toLocaleString('zh-CN'),
        timestamp: Date.now()
      }])
      
      setInputText('')
      message.success('发送成功')
    } catch (error) {
      message.error('发送失败')
    } finally {
      setSending(false)
    }
  }

  const loadMore = nextOffset !== null && (
    <Button block type="text" loading={loading} onClick={() => loadConversations(nextOffset)}>
      加载更多对话
    </Button>
  )
  const visibleChats = conversations.filter(chat => accounts.some(a => a.id === chat.accountId))
  const showThread = !isMobile || (showChat && selectedConversation)
  return (
    <div className="gf-chat">
      {(!isMobile || !showThread) && (
        <aside className="gf-chat-list">
          <div className="gf-chat-bar">
            <strong>对话列表</strong>
            <Badge status={connected ? 'success' : 'error'} text={connected ? '已连接' : '未连接'} />
          </div>
          <div className="gf-chat-scroll">
            <Spin spinning={loading}>
              <List
                split={false}
                rowKey={chatKey}
                dataSource={visibleChats}
                loadMore={loadMore}
                locale={{ emptyText: '暂无对话' }}
                renderItem={item => (
                  <List.Item>
                    <button
                      type="button"
                      className="gf-chat-row"
                      aria-current={selectedConversation ? chatKey(selectedConversation) === chatKey(item) : false}
                      onClick={() => selectConversation(item)}
                    >
                      <Avatar size={40} src={item.userAvatar} icon={<UserOutlined />} />
                      <span className="gf-chat-preview">
                        <strong>{item.userName || item.userId}</strong>
                        <time>{formatTime(item.lastTime)}</time>
                        <span>{item.lastMessage || '暂无消息'}</span>
                        {item.unread > 0 && <Badge count={item.unread} size="small" />}
                      </span>
                    </button>
                  </List.Item>
                )}
              />
            </Spin>
          </div>
        </aside>
      )}
      {showThread && (
        <section className="gf-thread">
          {selectedConversation ? (
            <>
              <div className="gf-chat-bar">
                {isMobile && <Button type="text" icon={<LeftOutlined />} onClick={backToList}>返回</Button>}
                <div className="gf-chat-contact">
                  <strong>{selectedConversation.userName || selectedConversation.userId}</strong>
                  <small>ID {selectedConversation.userId}</small>
                </div>
              </div>
              <div className="gf-history">
                <Spin spinning={messagesLoading}>
                  {messages.length === 0 && !messagesLoading && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无消息" />}
                  {messages.map((msg, index) => (
                    <div className="gf-message" data-side={msg.direction} key={msg.id ?? 'local-' + index}>
                      {msg.direction === 'in' && <Avatar src={selectedConversation.userAvatar} icon={<UserOutlined />} />}
                      <div>
                        <div className="gf-bubble">{msg.content}</div>
                        <time>{formatTime(msg.msgTime || msg.timestamp)}</time>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </Spin>
              </div>
              <div className="gf-compose">
                <TextArea
                  aria-label="消息内容"
                  value={inputText}
                  readOnly={sending}
                  onChange={e => setInputText(e.target.value)}
                  placeholder="输入消息…"
                  autoSize={{ minRows: 1, maxRows: 4 }}
                  onPressEnter={e => {
                    if (!e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault()
                      sendMessage()
                    }
                  }}
                />
                <Button type="primary" icon={<SendOutlined />} loading={sending}
                  disabled={!inputText.trim()} onClick={sendMessage}>发送</Button>
              </div>
            </>
          ) : (
            <div className="gf-chat-empty">
              <MessageOutlined />
              选择一个对话开始聊天
            </div>
          )}
        </section>
      )}
    </div>
  )
}
