import { useCallback, useEffect, useState, useRef } from 'react'
import { statusApi } from '@/services/goofish'
import { GOOFISH_USES_REMOTE_BACKEND, GOOFISH_WS_URL } from '@/services/goofish/config'
import { getToken } from '@/utils/token'

interface UseWebSocketOptions {
  onMessage?: (data: any) => void
  onError?: (error: Event) => void
  reconnectInterval?: number
}

export function useGoofishWebSocket(options: UseWebSocketOptions = {}) {
  const [connected, setConnected] = useState(false)
  const [connecting, setConnecting] = useState(true)
  const [status, setStatus] = useState<any>(null)
  const [wsInstance, setWsInstance] = useState<WebSocket | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimerRef = useRef<NodeJS.Timeout | null>(null)
  const connectionTimerRef = useRef<NodeJS.Timeout | null>(null)
  const mountedRef = useRef(false)
  const { onMessage, onError, reconnectInterval = 5000 } = options

  const messageHandler = useRef(onMessage)
  useEffect(() => {
    messageHandler.current = onMessage
  }, [onMessage])

  // 连接 WebSocket
  const connect = () => {
    if (!mountedRef.current || wsRef.current?.readyState === WebSocket.OPEN || wsRef.current?.readyState === WebSocket.CONNECTING) {
      return
    }

    const token = getToken()
    if (GOOFISH_USES_REMOTE_BACKEND && !token) {
      console.warn('Goofish WebSocket requires a site account login')
      setConnecting(false)
      return
    }

    setConnecting(true)
    const protocols = token ? [`chattyplay.jwt.${token}`] : undefined
    const ws = protocols
      ? new WebSocket(GOOFISH_WS_URL, protocols)
      : new WebSocket(GOOFISH_WS_URL)
    wsRef.current = ws
    connectionTimerRef.current = setTimeout(() => {
      if (ws.readyState === WebSocket.CONNECTING) ws.close()
    }, 30000)

    ws.onopen = () => {
      if (connectionTimerRef.current) {
        clearTimeout(connectionTimerRef.current)
        connectionTimerRef.current = null
      }
      console.log('Goofish WebSocket connected')
      setConnected(true)
      setConnecting(false)
      setWsInstance(ws)
    }

    ws.onclose = () => {
      if (connectionTimerRef.current) {
        clearTimeout(connectionTimerRef.current)
        connectionTimerRef.current = null
      }
      console.log('Goofish WebSocket disconnected')
      setConnected(false)
      setConnecting(false)
      setWsInstance(null)

      // 自动重连
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current)
      }
      if (!mountedRef.current) return
      reconnectTimerRef.current = setTimeout(() => {
        console.log('Reconnecting to Goofish WebSocket...')
        connect()
      }, reconnectInterval)
    }

    ws.onerror = (error) => {
      console.error('Goofish WebSocket error:', error)
      setConnecting(false)
      onError?.(error)
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        messageHandler.current?.(data)
      } catch (e) {
        console.error('Failed to parse WebSocket message:', e)
      }
    }
  }

  // 断开连接
  const disconnect = () => {
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current)
    }
    if (connectionTimerRef.current) {
      clearTimeout(connectionTimerRef.current)
      connectionTimerRef.current = null
    }
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    setConnected(false)
  }

  // 获取状态
  const [failedStatusRequest, setFailedStatusRequest] = useState<number | null>(null)
  const statusRequest = useRef(0)
  const fetchStatus = useCallback(async (reset = false) => {
    const request = ++statusRequest.current
    setFailedStatusRequest(null)
    if (reset) setStatus(null)
    try {
      const response = await statusApi.getStatus()
      if (request === statusRequest.current) setStatus(response.data)
    } catch (error) {
      if (request !== statusRequest.current) return
      setFailedStatusRequest(request)
      console.error('Failed to fetch status:', error)
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true
    connect()
    fetchStatus()

    return () => {
      statusRequest.current++
      mountedRef.current = false
      disconnect()
    }
  }, [])

  return {
    connected,
    connecting,
    status,
    failedStatusRequest,
    refetchStatus: fetchStatus,
    ws: wsInstance
  }
}
