import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import type { Question } from './data'
import { RichContent } from './RichContent'

export const QuestionExplanation = memo(function QuestionExplanation({ question }: { question: Question }) {
  const { t } = useTranslation()
  const analysis = question.analysis?.trim()
  return (
    <div className="sa-explanation-copy">
      <h3>{t('shangan.analysis')}</h3>
      {analysis ? (
        analysis.split(/\n\s*\n/).map((paragraph, i) => (
          <p key={i}>
            <RichContent text={paragraph} assets={question.assets} />
          </p>
        ))
      ) : (
        <p className="sa-muted">{t('shangan.noAnalysis')}</p>
      )}
      {question.formula?.trim() && (
        <div className="sa-explanation-formula">
          <h4>{t('shangan.formula')}</h4>
          <RichContent text={question.formula} assets={question.assets} />
        </div>
      )}
      {question.tip?.trim() && (
        <div>
          <h4>{t('shangan.tip')}</h4>
          <RichContent text={question.tip} assets={question.assets} />
        </div>
      )}
    </div>
  )
})
