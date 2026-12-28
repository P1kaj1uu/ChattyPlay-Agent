import React, { memo, useState } from 'react'
import { Modal } from 'antd'
import { useTranslation } from 'react-i18next'
import { assetUrl, type Asset, type Material } from './data'

export const RichContent = memo(function RichContent({
  text,
  assets = []
}: {
  text: string
  assets?: Asset[]
}) {
  const { t } = useTranslation()
  const [preview, setPreview] = useState<string | null>(null)
  return (
    <>
      <span className="sa-rich">
        {text.split(/(\[\[asset:[\w-]+\]\])/g).map((part, i) => {
          const match = /^\[\[asset:([\w-]+)\]\]$/.exec(part)
          if (!match) return <React.Fragment key={i}>{part}</React.Fragment>
          const asset = assets.find((a) => a.id === match[1])
          return (
            <img
              key={i}
              loading="lazy"
              decoding="async"
              className={asset?.kind === 'formula' ? 'sa-formula' : 'sa-figure'}
              src={assetUrl(match[1])}
              alt={t('shangan.image')}
              role="button"
              tabIndex={0}
              onClick={(event) => {
                event.stopPropagation()
                setPreview(match[1])
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  event.stopPropagation()
                  setPreview(match[1])
                }
              }}
            />
          )
        })}
      </span>
      {preview && (
        <Modal open footer={null} title={t('shangan.image')} width={960} onCancel={() => setPreview(null)}>
          <img src={assetUrl(preview)} alt={t('shangan.image')} style={{ maxWidth: '100%' }} />
        </Modal>
      )}
    </>
  )
})
export const ReadingMaterial = memo(function ReadingMaterial({ material }: { material?: Material }) {
  const { t } = useTranslation()
  if (!material) return <p className="sa-muted">{t('shangan.noMaterial')}</p>
  return (
    <article className="sa-material">
      <small>{material.source}</small>
      <h3>{material.title}</h3>
      {material.paragraphs.map((paragraph, i) => (
        <p key={i}>
          {paragraph.map((part, j) => (
            <span
              key={j}
              style={{
                fontWeight: part.bold ? 650 : undefined,
                background: part.highlight ? '#fff2bd' : undefined
              }}
            >
              <RichContent text={part.text} assets={material.assets} />
            </span>
          ))}
        </p>
      ))}
      {!!material.table?.columns.length && (
        <div className="sa-table-wrap">
          <table>
            <caption>
              {material.table.caption} {material.table.unit}
            </caption>
            <thead>
              <tr>
                {material.table.columns.map((col, i) => (
                  <th key={i} scope="col">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {material.table.rows.map((row, i) => (
                <tr key={i}>
                  <th scope="row">{row.label}</th>
                  {row.values.map((value, j) => (
                    <td key={j}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  )
})
