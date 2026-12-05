import React, { useEffect, useRef, useState } from 'react'
import { Input, Button, Select, Card, Row, Col, message, Typography, Slider, Collapse } from 'antd'
import {
  PictureOutlined,
  DownloadOutlined,
  ClearOutlined,
  SettingOutlined
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import styled from 'styled-components'

const { TextArea } = Input
const { Option } = Select
const { Title, Paragraph, Text } = Typography
const { Panel } = Collapse

const PageContainer = styled.div<{ $embedded: boolean }>`
  max-width: 1160px;
  margin: 0 auto;
  padding: ${props => props.$embedded ? '0' : '40px 20px'};
  min-height: ${props => props.$embedded ? 'auto' : 'calc(100vh - 200px)'};
`

const GeneratorCard = styled(Card)`
  border-radius: 16px;
  border: 1px solid #e4e6e0;
  box-shadow: none;
  .ant-card-body { padding: 30px; }
  .generator-header { padding-bottom: 24px; margin-bottom: 28px; border-bottom: 1px solid #eeefeb; }
  .generator-header h2 { color: #2c302a; font-size: 24px; font-weight: 600; margin: 0 0 8px; }
  .generator-header .ant-typography { text-align: left; }
  .generator-header > div { color: #7b8076; font-size: 13px; line-height: 1.8; margin: 0; }
  .ant-btn { border-radius: 7px; font-size: 13px; box-shadow: none; }
  .ant-btn-primary { background: #384334; border-color: #384334; color: #fff; }
  .ant-btn-primary span, .ant-btn-primary .anticon { color: #fff; }
  .ant-btn-primary:disabled, .ant-btn-primary:disabled:hover { background: #93998f; border-color: #93998f; color: #fff; box-shadow: none; cursor: not-allowed; }
  .ant-btn-primary:not(:disabled):hover { background: #4b5945; border-color: #4b5945; color: #fff; }
  .ant-slider-track { background: #68765e; }
  .ant-slider-handle::after { box-shadow: 0 0 0 2px #68765e; }
  .ant-collapse-header { padding-inline: 0 !important; color: #646d5d !important; }
  .ant-collapse-content-box { padding-inline: 0 !important; }
  .ant-btn:focus-visible { outline: 2px solid #687561; outline-offset: 2px; }
  .ant-btn:active:not(:disabled) { transform: scale(.96); }
  @media (max-width: 768px) { .ant-card-body { padding: 22px; } }
  @media (max-width: 600px) {
    border-radius: 9px;
    .ant-card-body { padding: 18px 14px; }
    .generator-header { padding-bottom: 18px; margin-bottom: 22px; }
    .generator-header h2 { font-size: 20px; }
  }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; transform: none !important; } }
`

const TextAreaWrapper = styled.div`
  .ant-input {
    border-radius: 8px;
    min-height: 120px;
    font-size: 14px;
    line-height: 1.9;
    border-color: #dfe2d9;
    &:focus { border-color: #88937f; box-shadow: 0 0 0 2px #edf0e9; }
    @media (max-width: 600px) { font-size: 16px; }
  }
`

const ImagePreview = styled.div`
  background: #f5f6f2;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  min-height: 340px;
  border: 1px solid #e9ebe4;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  img {
    max-width: 100%;
    max-height: 500px;
    border-radius: 8px;
    outline: 1px solid rgb(0 0 0 / 10%);
  }

  .placeholder {
    color: #7e8578;
    font-size: 12px;
    line-height: 1.8;
  }

  .images-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    width: 100%;

    img {
      width: 100%;
      height: auto;
    }
  }

  @media (max-width: 600px) {
    min-height: 210px;
    padding: 14px;
    .images-grid {
      grid-template-columns: 1fr;
    }
  }
`

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-start;
  flex-wrap: wrap;
  margin-top: 24px;

  .ant-btn {
    border-radius: 7px;
    min-height: 42px;
    height: auto;
    padding: 10px 18px;
    font-size: 13px;
  }
`

const SettingItem = styled.div`
  margin-bottom: 16px;

  .setting-label {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 0.9rem;
    color: #64748b;
  }

  .ant-slider {
    margin: 8px 0;
  }
`

const TextToPhoto: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { t } = useTranslation()
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState('')
  const [imageSize, setImageSize] = useState('1024x1024')
  const [samples, setSamples] = useState(1)
  const [generatedImages, setGeneratedImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [imageLoadState, setImageLoadState] = useState<Record<number, boolean>>({})

  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  const sizeOptions = ['1024x1024', '768x1344', '864x1152', '1344x768', '1152x864', '1440x720', '720x1440'].map(value => ({ value, label: value }))

  const finalPrompt = negativePrompt.trim() ? `${prompt.trim()}\nAvoid: ${negativePrompt.trim()}` : prompt.trim()
  const canGenerate = !!prompt.trim() && finalPrompt.length <= 1024

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      message.warning(t('textToPhoto.enterPositivePrompt'))
      return
    }

    if (controller.current) return
    if (finalPrompt.length > 1024) { message.warning(t('textToPhoto.promptTooLong')); return }
    const abort = new AbortController(); controller.current = abort
    setLoading(true)
    setGeneratedImages([])
    setImageLoadState({})
    try {
      const images: string[] = []
      for (let i = 0; i < samples; i++) {
        const response = await fetch('/api/images/generate', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: finalPrompt, size: imageSize }), signal: abort.signal
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'PROVIDER_ERROR')
        if (typeof data.url !== 'string' || !data.url.startsWith('https://')) throw new Error('INVALID_RESPONSE')
        abort.signal.throwIfAborted()
        images.push(data.url)
        setGeneratedImages([...images])
      }
      message.success(t('textToPhoto.generateSuccess').replace('X', images.length.toString()))
    } catch (error) {
      if (!abort.signal.aborted) {
        const code = error instanceof Error ? error.message : 'PROVIDER_ERROR'
        const allowed = ['MISSING_API_KEY', 'INVALID_API_KEY', 'RATE_LIMIT', 'INVALID_INPUT', 'INVALID_RESPONSE']
        message.error(t(`textToPhoto.apiErrors.${allowed.includes(code) ? code : 'PROVIDER_ERROR'}`))
      }
    } finally {
      controller.current = null
      if (!abort.signal.aborted) setLoading(false)
    }
  }

  const handleDownload = (imageUrl: string, index: number) => {
    const link = document.createElement('a')
    link.href = imageUrl
    link.download = `generated_image_${Date.now()}_${index + 1}.png`
    link.target = '_blank'
    link.click()
  }

  const handleDownloadAll = () => {
    if (generatedImages.length === 0) {
      message.warning(t('textToPhoto.noImagesToDownload'))
      return
    }

    generatedImages.forEach((imageUrl, index) => {
      setTimeout(() => {
        handleDownload(imageUrl, index)
      }, index * 500)
    })
    message.success(t('textToPhoto.startDownload').replace('X', generatedImages.length.toString()))
  }

  const handleClear = () => {
    setPrompt('')
    setNegativePrompt('')
    setGeneratedImages([])
    setSamples(1)
    setImageSize('1024x1024')
    setImageLoadState({})
  }

  return (
    <PageContainer $embedded={embedded}>
      <GeneratorCard>
        <header className="generator-header">
          <Title level={2}>{t('textToPhoto.title')}</Title>
          <Paragraph>{t('textToPhoto.description')}</Paragraph>
        </header>

        <Row gutter={[32, 28]}>
          <Col xs={24} lg={12}>
            <div style={{ marginBottom: '16px' }}>
              <Text strong>{t('textToPhoto.positivePrompt')}</Text>
              <Text type="secondary" style={{ marginLeft: '8px' }}>{t('textToPhoto.positivePromptDesc')}</Text>
            </div>
            <TextAreaWrapper>
              <TextArea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                maxLength={1024}
                disabled={loading}
                placeholder={t('textToPhoto.positivePromptPlaceholder')}
                autoSize={{ minRows: 3, maxRows: 6 }}
                style={{ background: '#fff', marginBottom: '16px' }}
              />
            </TextAreaWrapper>

            <div style={{ marginBottom: '16px' }}>
              <Text strong>{t('textToPhoto.negativePrompt')}</Text>
              <Text type="secondary" style={{ marginLeft: '8px' }}>{t('textToPhoto.negativePromptDesc')}</Text>
            </div>
            <TextAreaWrapper>
              <TextArea
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                maxLength={512}
                disabled={loading}
                placeholder={t('textToPhoto.negativePromptPlaceholder')}
                autoSize={{ minRows: 2, maxRows: 4 }}
                style={{ background: '#fff', marginBottom: '16px' }}
              />
            </TextAreaWrapper>

            <Collapse
              ghost
              expandIconPosition="end"
              style={{ marginBottom: '16px' }}
            >
              <Panel header={<span><SettingOutlined /> {t('textToPhoto.advancedSettings')}</span>} key="settings">
                <SettingItem>
                  <div className="setting-label">
                    <span>{t('textToPhoto.imageSize')}</span>
                    <Text>{imageSize}</Text>
                  </div>
                  <Select
                    value={imageSize}
                    disabled={loading}
                    onChange={setImageSize}
                    style={{ width: '100%' }}
                  >
                    {sizeOptions.map(option => (
                      <Option key={option.value} value={option.value}>
                        {option.label}
                      </Option>
                    ))}
                  </Select>
                </SettingItem>

                <SettingItem>
                  <div className="setting-label">
                    <span>{t('textToPhoto.samples')}</span>
                    <Text>{samples}</Text>
                  </div>
                  <Slider
                    min={1}
                    max={4}
                    value={samples}
                    disabled={loading}
                    onChange={setSamples}
                  />
                </SettingItem>

              </Panel>
            </Collapse>

            <ActionButtons>
              <Button
                type="primary"
                size="large"
                icon={<PictureOutlined />}
                onClick={handleGenerate}
                loading={loading}
                disabled={loading || !canGenerate}

              >
                {t('textToPhoto.generateBtn')}
              </Button>
              {generatedImages.length > 0 && (
                <>
                  <Button
                    icon={<ClearOutlined />}
                    size="large"
                    onClick={handleClear}
                    disabled={loading}
                  >
                    {t('textToPhoto.clearBtn')}
                  </Button>
                </>
              )}
            </ActionButtons>
          </Col>

          <Col xs={24} lg={12}>
            <ImagePreview>
              {generatedImages.length > 0 ? (
                <div style={{ width: '100%' }}>
                  {generatedImages.length === 1 ? (
                    <img
                      src={generatedImages[0]}
                      alt="Generated"

                      onLoad={() => setImageLoadState({ 0: true })}
                      onError={() => message.warning(t('textToPhoto.imageLoadFailed'))}
                      style={{ opacity: imageLoadState[0] ? 1 : 0.5 }}
                    />
                  ) : (
                    <div className="images-grid">
                      {generatedImages.map((imageUrl, index) => (
                        <div key={index} style={{ position: 'relative' }}>
                          <img
                            src={imageUrl}
                            alt={`Generated ${index + 1}`}

                            onLoad={() => setImageLoadState((prev) => ({ ...prev, [index]: true }))}
                            onError={() => message.warning(t('textToPhoto.imageNLoadFailed').replace('X', (index + 1).toString()))}
                            style={{ opacity: imageLoadState[index] ? 1 : 0.5 }}
                          />
                          <Button
                            type="primary"
                            size="small"
                            icon={<DownloadOutlined />}
                            onClick={() => handleDownload(imageUrl, index)}
                            style={{
                              position: 'absolute',
                              bottom: '8px',
                              right: '8px',
                              opacity: 0.9
                            }}
                          >
                            {t('textToPhoto.downloadBtn')}
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  {generatedImages.length === 1 && <Button icon={<DownloadOutlined />} onClick={() => handleDownload(generatedImages[0], 0)} style={{ marginTop: 16 }}>{t('textToPhoto.downloadBtn')}</Button>}
                  {generatedImages.length > 1 && (
                    <Button
                      type="primary"
                      icon={<DownloadOutlined />}
                      onClick={handleDownloadAll}
                      style={{
                        marginTop: '16px',
                        border: 'none'
                      }}
                    >
                      {t('textToPhoto.downloadAllBtn')}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="placeholder">
                  <PictureOutlined style={{ fontSize: '26px', marginBottom: '16px', display: 'block' }} />
                  {loading ? t('textToPhoto.generatingImage') : t('textToPhoto.imageDisplayPlaceholder')}
                </div>
              )}
            </ImagePreview>
          </Col>
        </Row>
      </GeneratorCard>
    </PageContainer>
  )
}

export default TextToPhoto
