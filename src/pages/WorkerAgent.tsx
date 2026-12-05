import React, { useState } from 'react'
import { Spin, Empty } from 'antd'
import { useTranslation } from 'react-i18next'
import styled from 'styled-components'

const WorkerContainer = styled.div<{ $embedded: boolean }>`
  position: relative;
  ${props => props.$embedded && `background: #fff; border: 1px solid #e4e6e0; border-radius: 16px; overflow: hidden;`}
  .worker-content { box-sizing: border-box; height: 75vh; min-height: 580px; }
  @media (max-width: 600px) {
    ${props => props.$embedded && 'border-radius: 9px;'}
    .worker-content { height: 70vh; min-height: 440px; }
  }
`


function serviceUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim() || value.includes('your_agent_api_url_here')) return undefined
  try {
    const url = new URL(value.trim())
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return undefined
    return url.href
  } catch { return undefined }
}

const WorkerAgent: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { t } = useTranslation()
  const visible = embedded || process.env.NODE_ENV === 'production'
  const source = serviceUrl(import.meta.env.VITE_AGENT_API_URL)
  const [loading, setLoading] = useState(visible && !!source)

  return (
    <WorkerContainer $embedded={embedded}>
      {loading && (
        <div style={{ 
          position: 'absolute', 
          top: '50%', 
          left: '50%', 
          transform: 'translate(-50%, -50%)',
          zIndex: 1
        }}>
          <Spin size="large" />
        </div>
      )}
      {visible && !source && (
        <div className="worker-content" style={{ display: 'grid', placeItems: 'center', padding: 24 }}>
          <Empty style={{ margin: 0 }} description={t('assistantWorker.unconfigured')} />
        </div>
      )}
      {visible && source && (
        <iframe
          src={source}
          title={t('assistantWorker.title')}
          width="100%"
          className="worker-content"
          style={{ display: 'block', border: 'none', opacity: loading ? 0 : 1 }}
          onLoad={() => setLoading(false)}
        />
      )}
    </WorkerContainer>
  );
}

export default WorkerAgent
