import React, { lazy, Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from 'antd'
import { MessageOutlined, PictureOutlined, VideoCameraOutlined, CodeSandboxOutlined, CrownOutlined, RobotOutlined, CompassOutlined, CodeOutlined } from '@ant-design/icons'
import styled from 'styled-components'
import { useTranslation } from 'react-i18next'
import GPT from './GPT'
import TextToPhoto from './TextToPhoto'
import AIDrama from './AIDrama'
import ImageTo3D from './ImageTo3D'
import LittlePrince from './LittlePrince'
import WorkerAgent from './WorkerAgent'

const Terminal = lazy(() => import('./Terminal'))
const AIFortune = lazy(() => import('./AIFortune'))

const PageContainer = styled.div`
  display: grid;
  grid-template-columns: 156px minmax(0, 1fr);
  align-items: start;
  gap: 24px;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 28px 24px;
  min-height: calc(100vh - 200px);
  > [role='tabpanel'] { min-width: 0; }
  > [hidden] { display: none; }
  @media (max-width: 768px) {
    grid-template-columns: 64px minmax(0, 1fr);
    gap: 12px;
    padding: 16px 10px;
  }
`
const TabContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  position: sticky;
  top: 88px;
  padding: 6px;
  background: #eeefed;
  border: 1px solid #e4e5e2;
  border-radius: 14px;
  @media (max-width: 768px) { padding: 4px; border-radius: 12px; }
`
const TabButton = styled(Button)<{ $active: boolean }>`
  && {
    width: 100%; min-width: 0; height: 46px;
    display: flex; align-items: center; justify-content: flex-start;
    padding: 0 12px; gap: 9px;
    border: 1px solid ${p => p.$active ? '#dedfdb' : 'transparent'};
    border-radius: 9px;
    background: ${p => p.$active ? '#fff' : 'transparent'};
    color: ${p => p.$active ? '#252923' : '#73766f'};
    box-shadow: ${p => p.$active ? '0 1px 3px rgb(0 0 0 / 4%)' : 'none'};
    font-size: 14px; font-weight: ${p => p.$active ? 600 : 400};
    transition: background-color 150ms, color 150ms, transform 150ms;
    .anticon { font-size: 17px; }
    &:hover { color: #252923; background: ${p => p.$active ? '#fff' : '#e5e7e2'}; border-color: ${p => p.$active ? '#dedfdb' : 'transparent'}; }
    &:focus-visible { outline: 2px solid #687561; outline-offset: 2px; }
    &:active { transform: scale(.96); }
  }
  @media (max-width: 768px) {
    && { height: auto; min-height: 68px; flex-direction: column; justify-content: center; padding: 10px 2px; gap: 6px; font-size: 11px; }
    && > span:last-child { margin-inline-start: 0; white-space: normal; overflow-wrap: anywhere; text-align: center; line-height: 1.5; }
  }
  @media (prefers-reduced-motion: reduce) { && { transition: none; } &&:active { transform: none; } }
`

type AssistantTab = 'chat' | 'terminal' | 'image' | 'model3d' | 'drama' | 'worker' | 'fortune' | 'prince'

const Assistant: React.FC = () => {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab')
  const activeTab: AssistantTab = tab === 'terminal' || tab === 'image' || tab === 'model3d' || tab === 'drama' || tab === 'worker' || tab === 'fortune' || tab === 'prince' ? tab : 'chat'
  const [visitedTabs, setVisitedTabs] = useState<AssistantTab[]>([activeTab])

  useEffect(() => {
    setVisitedTabs(previous => previous.includes(activeTab) ? previous : [...previous, activeTab])
  }, [activeTab])

  const setActiveTab = (tab: AssistantTab) => {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous)
      if (tab === 'chat') next.delete('tab')
      else next.set('tab', tab)
      return next
    })
  }

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const tabs = ['chat', 'terminal', 'image', 'model3d', 'drama', 'worker', 'fortune', 'prince'] as const
    const currentIndex = tabs.indexOf(activeTab)
    let nextIndex: number
    if (event.key === 'ArrowDown') nextIndex = (currentIndex + 1) % tabs.length
    else if (event.key === 'ArrowUp') nextIndex = (currentIndex + tabs.length - 1) % tabs.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = tabs.length - 1
    else return
    event.preventDefault()
    setActiveTab(tabs[nextIndex])
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]?.focus()
  }

  return (
    <PageContainer>
      <TabContainer role="tablist" aria-orientation="vertical" aria-label={t('nav.chatgpt')} onKeyDown={handleTabKeyDown}>
        <TabButton
          id="assistant-chat-tab"
          role="tab"
          aria-selected={activeTab === 'chat'}
          tabIndex={activeTab === 'chat' ? 0 : -1}
          aria-controls="assistant-chat-panel"
          $active={activeTab === 'chat'}
          icon={<MessageOutlined />}
          onClick={() => setActiveTab('chat')}
        >
          {t('gpt.title')}
        </TabButton>
        <TabButton id="assistant-terminal-tab" role="tab" aria-selected={activeTab === 'terminal'} tabIndex={activeTab === 'terminal' ? 0 : -1} aria-controls="assistant-terminal-panel" $active={activeTab === 'terminal'} icon={<CodeOutlined />} onClick={() => setActiveTab('terminal')}>
          {t(import.meta.env.DEV ? 'terminal.title' : 'terminal.sshTitle')}
        </TabButton>
        <TabButton
          id="assistant-image-tab"
          role="tab"
          aria-selected={activeTab === 'image'}
          tabIndex={activeTab === 'image' ? 0 : -1}
          aria-controls="assistant-image-panel"
          $active={activeTab === 'image'}
          icon={<PictureOutlined />}
          onClick={() => setActiveTab('image')}
        >
          {t('textToPhoto.title')}
        </TabButton>
        <TabButton id="assistant-model3d-tab" role="tab" aria-selected={activeTab === 'model3d'} tabIndex={activeTab === 'model3d' ? 0 : -1} aria-controls="assistant-model3d-panel" $active={activeTab === 'model3d'} icon={<CodeSandboxOutlined />} onClick={() => setActiveTab('model3d')}>
          {t('model3d.title')}
        </TabButton>
        <TabButton
          id="assistant-drama-tab"
          role="tab"
          aria-selected={activeTab === 'drama'}
          tabIndex={activeTab === 'drama' ? 0 : -1}
          aria-controls="assistant-drama-panel"
          $active={activeTab === 'drama'}
          icon={<VideoCameraOutlined />}
          onClick={() => setActiveTab('drama')}
        >
          {t('drama.tab')}
        </TabButton>
        <TabButton id="assistant-worker-tab" role="tab" aria-selected={activeTab === 'worker'} tabIndex={activeTab === 'worker' ? 0 : -1} aria-controls="assistant-worker-panel" $active={activeTab === 'worker'} icon={<RobotOutlined />} onClick={() => setActiveTab('worker')}>
          {t('assistantWorker.title')}
        </TabButton>
        <TabButton id="assistant-fortune-tab" role="tab" aria-selected={activeTab === 'fortune'} tabIndex={activeTab === 'fortune' ? 0 : -1} aria-controls="assistant-fortune-panel" $active={activeTab === 'fortune'} icon={<CompassOutlined />} onClick={() => setActiveTab('fortune')}>
          {t('fortune.title')}
        </TabButton>
        <TabButton id="assistant-prince-tab" role="tab" aria-selected={activeTab === 'prince'} tabIndex={activeTab === 'prince' ? 0 : -1} aria-controls="assistant-prince-panel" $active={activeTab === 'prince'} icon={<CrownOutlined />} onClick={() => setActiveTab('prince')}>
          {t('littlePrince.title')}
        </TabButton>
      </TabContainer>

      <div id="assistant-chat-panel" role="tabpanel" aria-labelledby="assistant-chat-tab" hidden={activeTab !== 'chat'}>
        {(activeTab === 'chat' || visitedTabs.includes('chat')) && <GPT embedded />}
      </div>
      <div id="assistant-terminal-panel" role="tabpanel" aria-labelledby="assistant-terminal-tab" hidden={activeTab !== 'terminal'}>
        {(activeTab === 'terminal' || visitedTabs.includes('terminal')) && <Suspense fallback={<p role="status">{t('terminal.loading')}</p>}><Terminal /></Suspense>}
      </div>
      <div id="assistant-image-panel" role="tabpanel" aria-labelledby="assistant-image-tab" hidden={activeTab !== 'image'}>
        {activeTab === 'image' && <TextToPhoto embedded />}
      </div>
      <div id="assistant-model3d-panel" role="tabpanel" aria-labelledby="assistant-model3d-tab" hidden={activeTab !== 'model3d'}>
        {activeTab === 'model3d' && <ImageTo3D />}
      </div>
      <div id="assistant-drama-panel" role="tabpanel" aria-labelledby="assistant-drama-tab" hidden={activeTab !== 'drama'}>
        {activeTab === 'drama' && <AIDrama />}
      </div>
      <div id="assistant-worker-panel" role="tabpanel" aria-labelledby="assistant-worker-tab" hidden={activeTab !== 'worker'}>
        {activeTab === 'worker' && <WorkerAgent embedded />}
      </div>
      <div id="assistant-fortune-panel" role="tabpanel" aria-labelledby="assistant-fortune-tab" hidden={activeTab !== 'fortune'}>
        {activeTab === 'fortune' && <Suspense fallback={<p role="status">{t('fortune.loading')}</p>}><AIFortune /></Suspense>}
      </div>
      <div id="assistant-prince-panel" role="tabpanel" aria-labelledby="assistant-prince-tab" hidden={activeTab !== 'prince'}>
        {activeTab === 'prince' && <LittlePrince />}
      </div>
    </PageContainer>
  )
}

export default Assistant
