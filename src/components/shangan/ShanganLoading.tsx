import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import cheerImage from '../../assets/images/shangan-cheer.webp'
import './ShanganLoading.css'

const duration = 3000

export default function ShanganLoading({ onFinish }: { onFinish: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useTranslation()
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    const timer = window.setTimeout(onFinish, duration)
    return () => {
      window.clearTimeout(timer)
      dialog.close()
    }
  }, [onFinish])

  return (
    <dialog
      className="sa-splash"
      ref={ref}
      style={{ '--sa-duration': duration + 'ms' } as CSSProperties}
      aria-labelledby="sa-wish"
      onCancel={onFinish}
    >
      <div className="sa-night-sky" aria-hidden="true">
        <span className="sa-meteor" />
        <span className="sa-meteor" />
        <span className="sa-meteor" />
      </div>
      <div className="sa-reflection" aria-hidden="true" />
      <div className="sa-splash-content">
        <div className="sa-splash-mark" aria-hidden="true">
          <img src={cheerImage} alt="" />
        </div>
        <p className="sa-splash-from">{t('shangan.wishFrom')}</p>
        <h1 id="sa-wish">{t('shangan.wish')}</h1>
        <div className="sa-splash-track" aria-hidden="true">
          <span />
        </div>
        <p role="status">{t('shangan.fetching')}</p>
      </div>
    </dialog>
  )
}
