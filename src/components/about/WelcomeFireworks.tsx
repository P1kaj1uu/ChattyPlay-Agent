import React, { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import styled, { keyframes } from 'styled-components'
import { useTranslation } from 'react-i18next'

const reveal = keyframes`
  0%, 10% { opacity: 0; transform: translateY(16px) scale(.94); filter: blur(8px); }
  24%, 78% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
  100% { opacity: 0; transform: translateY(-8px); filter: blur(3px); }
`
const Show = styled.div`
  position: fixed; inset: 0; z-index: 2000; pointer-events: none;
  background: radial-gradient(ellipse at center, rgb(12 16 35 / 22%), rgb(12 16 35 / 52%));
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .welcome { position: absolute; inset: 0; display: grid; place-items: center; padding: 28px; }
  h2 { max-width: 1100px; margin: 0; text-align: center; text-wrap: balance; font-family: 'STXingkai', 'Xingkai SC', 'STKaiti', 'KaiTi', 'Kaiti SC', cursive; font-size: clamp(32px, 5.4vw, 76px); font-weight: 700; line-height: 1.7; letter-spacing: .09em;
    color: #fff0bd; background: linear-gradient(120deg, #fff9df 10%, #f8d990 38%, #fff9eb 55%, #d8c8ff 85%); background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 0 16px rgb(250 208 123 / 35%)); text-shadow: 0 2px 24px rgb(255 218 155 / 18%); animation: ${reveal} 6s ease both;
  }
  @media (prefers-reduced-motion: reduce) { canvas { display: none; } h2 { animation: none; } }
`
interface Particle { x: number; y: number; vx: number; vy: number; life: number; total: number; color: string; size: number }
const WelcomeFireworks: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { t } = useTranslation()
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const end = setTimeout(onClose, 6000)
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', escape)
    const element = canvas.current
    const context = element?.getContext('2d')
    let raf = 0
    let width = innerWidth, height = innerHeight
    const resize = () => {
      width = innerWidth; height = innerHeight
      if (!element || !context) return
      const ratio = Math.min(devicePixelRatio || 1, 2)
      element.width = Math.round(width * ratio); element.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    resize(); window.addEventListener('resize', resize)
    if (element && context && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let particles: Particle[] = []
      const colors = ['#ffd78a', '#f9a8b8', '#b6c5ff', '#98e2d1', '#fff2d2']
      const start = performance.now()
      let previous = start, nextBurst = 350, burstIndex = 0
      const draw = (now: number) => {
        const elapsed = now - start
        const step = Math.min((now - previous) / 1000, .04); previous = now
        context.clearRect(0, 0, width, height)
        if (elapsed >= nextBurst && elapsed < 3800) {
          nextBurst += 550; burstIndex++
          const x = width * (.15 + Math.random() * .7), y = height * (.15 + Math.random() * .45)
          const color = colors[burstIndex % colors.length]
          const count = width < 600 ? 60 : 100
          for (let i = 0; i < count; i++) {
            const angle = Math.PI * 2 * i / count
            const speed = (50 + Math.random() * 140) * Math.min(width / 900, 1)
            const life = 1.3 + Math.random() * 1.1
            particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, total: life, color, size: 1 + Math.random() * 1.3 })
          }
        }
        context.globalCompositeOperation = 'lighter'
        for (const p of particles) {
          p.life -= step
          if (p.life <= 0) continue
          const oldX = p.x, oldY = p.y
          p.vx *= Math.exp(-.65 * step); p.vy += 36 * step
          p.x += p.vx * step; p.y += p.vy * step
          context.globalAlpha = Math.max(0, p.life / p.total)
          context.strokeStyle = p.color; context.lineWidth = p.size; context.lineCap = 'round'
          context.beginPath(); context.moveTo(oldX, oldY); context.lineTo(p.x, p.y); context.stroke()
        }
        particles = particles.filter(p => p.life > 0)
        context.globalAlpha = 1; context.globalCompositeOperation = 'source-over'
        raf = requestAnimationFrame(draw)
      }
      raf = requestAnimationFrame(draw)
    }
    return () => { clearTimeout(end); cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('keydown', escape) }
  }, [onClose])
  return createPortal(<Show>
    <canvas ref={canvas} aria-hidden="true" />
    <div className="welcome" role="status"><h2>{t('about.fireworksWelcome')}</h2></div>
  </Show>, document.body)
}
export default WelcomeFireworks
