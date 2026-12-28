import { useCallback, useEffect, useRef, useState } from 'react'
import { accountApi } from '@/services/goofish'
import type { Account } from '@/types/goofish'

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [state, setState] = useState<'pending' | 'ready' | 'stale' | 'error'>('pending')
  const version = useRef(0)

  const loadAccounts = useCallback(async () => {
    const request = ++version.current
    try {
      const { data } = await accountApi.getAccounts()
      if (request !== version.current) return
      if (!Array.isArray(data?.accounts)) throw new Error('账号列表格式错误')
      const next: Account[] = data.accounts
      if (!next.some(account => account.enabled)) {
        localStorage.removeItem('goofish_goods_filter_account')
        localStorage.removeItem('goofish_goods_filter_status')
      }
      setAccounts(next)
      setState('ready')
    } catch {
      if (request === version.current) {
        setState(previous => previous === 'ready' || previous === 'stale' ? 'stale' : 'error')
      }
    }
  }, [])

  useEffect(() => {
    loadAccounts()
    const timer = window.setInterval(loadAccounts, 30000)
    window.addEventListener('focus', loadAccounts)
    return () => {
      version.current++
      window.clearInterval(timer)
      window.removeEventListener('focus', loadAccounts)
    }
  }, [loadAccounts])

  return { accounts, loadAccounts, state }
}
