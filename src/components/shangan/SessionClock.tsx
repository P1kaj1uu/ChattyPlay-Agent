import { memo, useEffect, useState } from 'react'

export const formatStudyTime = (seconds: number) =>
  `${Math.floor(Math.max(0, seconds) / 60)
    .toString()
    .padStart(2, '0')}:${(Math.max(0, seconds) % 60).toString().padStart(2, '0')}`

// 每秒只重新渲染计时器，避免重复渲染题干、图片和列表。
export const SessionClock = memo(function SessionClock({
  startedAt,
  deadline,
  endedAt
}: {
  startedAt: number
  deadline?: number
  endedAt?: number
}) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (endedAt) return
    const tick = () => {
      if (!document.hidden) setNow(Date.now())
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [endedAt])
  return (
    <span className={deadline && !endedAt && deadline - now < 60000 ? 'sa-danger' : ''}>
      {formatStudyTime(Math.floor(((endedAt || now) - startedAt) / 1000))}
      {deadline && !endedAt ? ` / ${formatStudyTime(Math.ceil((deadline - now) / 1000))}` : ''}
    </span>
  )
})
