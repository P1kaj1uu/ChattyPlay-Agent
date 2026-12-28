import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  AppstoreOutlined,
  ArrowRightOutlined,
  BarChartOutlined,
  CalendarOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  LoadingOutlined,
  FlagOutlined,
  ReloadOutlined,
  SearchOutlined,
  StarFilled,
  StarOutlined
} from '@ant-design/icons'
import { Modal, Tooltip } from 'antd'
import {
  beijingDay,
  emptyStudy,
  localPractice,
  loadStudy,
  recordAnswers,
  source,
  storageKey,
  type Category,
  type Entry,
  type Module,
  type Paper,
  type PracticeSet,
  type RandomResult,
  type Session,
  type Study
} from '../components/shangan/data'
import { ReadingMaterial, RichContent } from '../components/shangan/RichContent'
import { SessionClock, formatStudyTime as clock } from '../components/shangan/SessionClock'
import { QuestionExplanation } from '../components/shangan/QuestionExplanation'
import { getPaperPageCount, PAPER_PAGE_SIZE, type PaperPage } from '../components/shangan/paperPagination'
import cheerImage from '../assets/images/shangan-cheer.webp'
import './Shangan.css'

type Tab = 'directions' | 'library' | 'review' | 'exams'
const tabs: Tab[] = ['directions', 'library', 'exams', 'review']
const icons = [<BarChartOutlined />, <AppstoreOutlined />, <ClockCircleOutlined />, <ReloadOutlined />]

export default function Shangan({ dataEnabled }: { dataEnabled: boolean }) {
  const { t, i18n } = useTranslation()
  const tr = (key: string, options?: Record<string, unknown>) => t(`shangan.${key}`, options || {})
  const [params, setParams] = useSearchParams()
  const tab = tabs.includes(params.get('tab') as Tab) ? (params.get('tab') as Tab) : 'directions'
  const [initial] = useState(() => (dataEnabled ? loadStudy() : { study: emptyStudy(), error: false }))
  const [study, setStudy] = useState(initial.study)
  const [storageError, setStorageError] = useState(initial.error)
  const storageBlocked = useRef(!dataEnabled || initial.error)
  const latest = useRef(study)
  const [sessionView, setSessionView] = useState(false)
  const [modules, setModules] = useState<Module[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [connection, setConnection] = useState<
    'empty' | 'loading' | 'online' | 'offline' | 'localOnly'
  >(dataEnabled ? 'loading' : 'empty')
  const local = useMemo(
    () => (connection === 'offline' || connection === 'localOnly' ? localPractice(study) : null),
    [connection, study]
  )
  const [reload, setReload] = useState(0)
  const [moduleId, setModuleId] = useState('')
  const [category, setCategory] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [paperModule, setPaperModule] = useState('')
  const [year, setYear] = useState('')
  const [region, setRegion] = useState('')
  const [search, setSearch] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(0)
  const [papers, setPapers] = useState<Paper[]>([])
  const [hasMore, setHasMore] = useState(false)
  const [totalPages, setTotalPages] = useState<number | null>(dataEnabled ? null : 1)
  const [jumpPage, setJumpPage] = useState('1')
  const paperFilters = useMemo(
    () => ({ module: paperModule, year, region, search: searchQuery }),
    [paperModule, year, region, searchQuery]
  )
  const [paperBusy, setPaperBusy] = useState(false)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const downloadController = useRef<AbortController | null>(null)
  useEffect(() => () => downloadController.current?.abort(), [])
  const [facets, setFacets] = useState<{ years: number[]; regions: string[] }>({ years: [], regions: [] })
  const [reviewKind, setReviewKind] = useState<'wrong' | 'favorite' | 'uncertain'>('wrong')
  const [reviewModule, setReviewModule] = useState('')
  const [examCount, setExamCount] = useState(20)
  const [examMinutes, setExamMinutes] = useState(30)
  const [examModule, setExamModule] = useState('')
  const [examCategory, setExamCategory] = useState('')
  const [examFromYear, setExamFromYear] = useState('')
  const [showFinish, setShowFinish] = useState(false)
  const [showAnswers, setShowAnswers] = useState(false)
  const [reference, setReference] = useState<'material' | 'scratch'>('material')
  const [stats, setStats] = useState(false)
  const active = study.active
  const question = active?.questions[active.index]
  const entry = question && study.entries[question.id]
  const material = active?.materials.find((m) => m.id === question?.materialId)
  const isEnglish = i18n.resolvedLanguage?.startsWith('en')
  const sourceLabel = (name: string) => t(`shangan.sourceLabels.${name}`, { defaultValue: name })
  const moduleName = (id: string) => tr(`modules.${id}`)
  const total = modules.reduce((sum, m) => sum + m.questionCount, 0)
  const today = study.days[beijingDay()] || { answered: 0, correct: 0 }
  const wrong = Object.values(study.entries).filter((e) => e.wrong)
  const reviewEntries = Object.values(study.entries).filter(
    (e) => e[reviewKind] && (!reviewModule || e.question.moduleId === reviewModule)
  )
  const navigate = (next: Tab) => {
    setParams({ tab: next })
    setSessionView(false)
    setError('')
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  const questionBody = useRef<HTMLDivElement>(null)
  const analysisPanel = useRef<HTMLElement>(null)
  const scrollToExplanation = useRef(false)
  const pendingSave = useRef(false)
  const flushStudy = useCallback(() => {
    if (!pendingSave.current || storageBlocked.current) return
    try {
      localStorage.setItem(storageKey, JSON.stringify(latest.current))
      pendingSave.current = false
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [])

  // 合并连续编辑，空闲时序列化数据，刷新或离开页面时立即保存。
  useEffect(() => {
    if (!pendingSave.current || storageBlocked.current) return
    if ('requestIdleCallback' in window) {
      const handle = window.requestIdleCallback(flushStudy, { timeout: 1000 })
      return () => window.cancelIdleCallback(handle)
    }
    const handle = setTimeout(flushStudy, 200)
    return () => clearTimeout(handle)
  }, [study, flushStudy])
  useEffect(() => {
    const hide = () => {
      if (document.hidden) flushStudy()
    }
    window.addEventListener('pagehide', flushStudy)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('pagehide', flushStudy)
      document.removeEventListener('visibilitychange', hide)
      flushStudy()
    }
  }, [flushStudy])

  // 立即更新内存中的学习记录，另行安排持久化写入。
  const updateStudy = useCallback((update: (current: Study) => Study) => {
    const next = update(latest.current)
    latest.current = next
    setStudy(next)
    pendingSave.current = true
  }, [])
  const updateActive = (update: (s: Session) => Session) =>
    updateStudy((s) => (s.active ? { ...s, active: update(s.active) } : s))
  const finish = useCallback(() => {
    updateStudy((s) => {
      const a = s.active
      if (!a || a.endedAt) return s
      const time = Date.now()
      const finished = {
        ...a,
        endedAt: time,
        answers:
          a.mode === 'practice'
            ? Object.fromEntries(Object.entries(a.answers).filter(([id]) => a.submitted.includes(id)))
            : a.answers
      }
      const next =
        a.mode === 'exam'
          ? recordAnswers(
              s,
              a,
              a.questions.map((q) => q.id),
              time
            )
          : s
      return { ...next, active: finished, sessions: [finished, ...s.sessions].slice(0, 20) }
    })
    setShowFinish(false)
    setShowAnswers(false)
  }, [updateStudy])

  useEffect(() => {
    if (!dataEnabled) return
    const controller = new AbortController()
    const { signal } = controller
    async function connect() {
      try {
        const data = await source<Module[]>('/modules', {}, signal)
        if (signal.aborted) return
        if (!Array.isArray(data)) throw new Error('INVALID_MODULES')
        setModules(data)
        setConnection('online')
      } catch (error) {
        if (signal.aborted) return
        setModules([])
        setConnection(error instanceof Error && error.message === 'LOCAL_ONLY' ? 'localOnly' : 'offline')
      }
    }
    void connect()
    return () => controller.abort()
  }, [dataEnabled, reload])
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(search)
      setPage(0)
    }, 350)
    return () => clearTimeout(timer)
  }, [search])
  useEffect(() => {
    if (connection !== 'online' || !moduleId) {
      setCategories([])
      return
    }
    const controller = new AbortController()
    setCategories([])
    source<{ items: Category[] }>('/practice-categories', { module: moduleId }, controller.signal)
      .then((r) => setCategories(r.items))
      .catch(() => {
        if (!controller.signal.aborted) setError('loadError')
      })
    return () => controller.abort()
  }, [moduleId, reload, connection])
  useEffect(() => {
    if (connection !== 'online' || tab !== 'library') return
    const controller = new AbortController()
    setPaperBusy(true)
    setPapers([])
    source<PaperPage>(
      '/practice-sets',
      { ...paperFilters, offset: String(page * PAPER_PAGE_SIZE) },
      controller.signal
    )
      .then((r) => {
        setPapers(r.items)
        setHasMore(r.hasMore)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('loadError')
      })
      .finally(() => {
        if (!controller.signal.aborted) setPaperBusy(false)
      })
    return () => controller.abort()
  }, [tab, paperFilters, page, reload, connection])
  useEffect(() => {
    if (connection !== 'online' || tab !== 'library') return
    const controller = new AbortController()
    setTotalPages(null)
    getPaperPageCount(paperFilters, controller.signal)
      .then((count) => {
        if (controller.signal.aborted) return
        setTotalPages(count)
        setPage((current) => Math.min(current, count - 1))
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('pageCountError')
      })
    return () => controller.abort()
  }, [tab, paperFilters, reload, connection])
  useEffect(() => {
    setJumpPage(String(page + 1))
  }, [page])
  useEffect(() => {
    if (connection !== 'online' || tab !== 'library') return
    const controller = new AbortController()
    source<typeof facets>('/practice-set-facets', { module: paperModule }, controller.signal)
      .then(setFacets)
      .catch(() => {
        if (!controller.signal.aborted) setError('loadError')
      })
    return () => controller.abort()
  }, [paperModule, tab, reload, connection])
  const deadline = active?.mode === 'exam' && !active.endedAt ? active.deadline : undefined
  useEffect(() => {
    if (!deadline) return
    let timer: ReturnType<typeof setTimeout>
    const check = () => {
      clearTimeout(timer)
      const remaining = deadline - Date.now()
      if (remaining <= 0) finish()
      else timer = setTimeout(check, Math.min(remaining, 2147483647))
    }
    check()
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pageshow', check)
    }
  }, [deadline, finish])

  async function run(operation: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await operation()
    } catch {
      setError('loadError')
    } finally {
      setBusy(false)
    }
  }
  function openSession(set: PracticeSet, mode: Session['mode'], random?: Session['random']) {
    if (!set.questions.length) {
      setError('noQuestions')
      return
    }
    const time = Date.now()
    const session: Session = {
      id: crypto.randomUUID(),
      title: set.title,
      mode,
      questions: set.questions,
      materials: set.materials,
      answers: {},
      submitted: [],
      index: 0,
      startedAt: time,
      ...(mode === 'exam' ? { deadline: time + examMinutes * 60000 } : {}),
      random
    }
    updateStudy((s) => ({ ...s, active: session }))
    setSessionView(true)
    setShowAnswers(false)
    setReference('material')
  }
  function startRandom(mode: Session['mode'] = 'practice', mod = '', cat = '', from = '') {
    if (latest.current.active && !latest.current.active.endedAt) {
      setSessionView(true)
      return
    }
    void run(async () => {
      const seed = crypto.randomUUID(),
        count = mode === 'exam' ? examCount : 20
      let result: RandomResult | undefined
      let questions: PracticeSet['questions'] = [],
        materials: PracticeSet['materials'] = []
      let offset = 0
      do {
        result = await source<RandomResult>('/questions/random', {
          module: mod,
          seed,
          offset: String(offset),
          limit: String(Math.min(20, count - questions.length)),
          ...(cat ? { category: cat } : {}),
          ...(from ? { fromYear: from } : {})
        })
        questions = [...questions, ...result.batch.questions]
        materials = [...new Map([...materials, ...result.batch.materials].map((m) => [m.id, m])).values()]
        offset = result.nextOffset
      } while (mode === 'exam' && questions.length < count && result.hasMore && result.batch.questions.length)
      openSession(
        {
          id: seed,
          title: mod ? moduleName(mod) : tr(mode === 'exam' ? 'examRoom' : 'random'),
          questions,
          materials
        },
        mode,
        mode === 'practice'
          ? { module: mod, category: cat, fromYear: from, seed, offset, hasMore: result.hasMore }
          : undefined
      )
    })
  }
  function openPaper(id: string, print = false) {
    if (!print && latest.current.active && !latest.current.active.endedAt) {
      setSessionView(true)
      return
    }
    void run(async () => {
      const set = await source<PracticeSet>(`/practice-sets/${encodeURIComponent(id)}`)
      if (print) {
        setPrintSet(set)
        return
      }
      openSession(set, 'practice')
    })
  }
  async function downloadPaper(id: string) {
    if (downloadController.current) return
    const controller = new AbortController()
    downloadController.current = controller
    setDownloadingId(id)
    setError('')
    try {
      const [{ createPaperPdf, savePaperPdf }, set] = await Promise.all([
        import('../components/shangan/paperPdf'),
        source<PracticeSet>(`/practice-sets/${encodeURIComponent(id)}`, {}, controller.signal)
      ])
      const blob = await createPaperPdf(
        set,
        {
          questionCount: tr('questions', { count: set.questions.length }),
          material: tr('material'),
          materialReference: (number) => tr('pdfMaterialRef', { number })
        },
        controller.signal
      )
      controller.signal.throwIfAborted()
      savePaperPdf(blob, set.title)
    } catch {
      if (!controller.signal.aborted) setError('downloadError')
    } finally {
      downloadController.current = null
      if (!controller.signal.aborted) setDownloadingId(null)
    }
  }
  const [printSet, setPrintSet] = useState<PracticeSet | null>(null)
  useEffect(() => {
    if (printSet) {
      const timer = setTimeout(() => window.print(), 300)
      return () => clearTimeout(timer)
    }
  }, [printSet])
  const patchEntry = (q: NonNullable<typeof question>, patch: Partial<Entry>) =>
    updateStudy((s) => ({
      ...s,
      entries: {
        ...s.entries,
        [q.id]: {
          ...(s.entries[q.id] || {
            question: q,
            material: s.active?.materials.find((m) => m.id === q.materialId),
            wrong: false,
            favorite: false,
            uncertain: false,
            note: ''
          }),
          ...patch
        }
      }
    }))
  function submitAnswer() {
    scrollToExplanation.current = true
    updateStudy((s) => {
      const a = s.active,
        q = a?.questions[a.index]
      if (!a || !q || a.answers[q.id] === undefined || a.submitted.includes(q.id) || a.endedAt) return s
      const next = recordAnswers(s, a, [q.id], Date.now())
      return { ...next, active: { ...a, submitted: [...a.submitted, q.id] } }
    })
  }
  function nextQuestion() {
    if (!active) return
    if (active.index < active.questions.length - 1) {
      updateActive((a) => ({ ...a, index: a.index + 1 }))
      return
    }
    if (!active.random?.hasMore || active.endedAt) {
      setShowFinish(true)
      return
    }
    void run(async () => {
      const r = active.random!
      const result = await source<RandomResult>('/questions/random', {
        module: r.module,
        seed: r.seed,
        offset: String(r.offset),
        limit: '20',
        ...(r.category ? { category: r.category } : {}),
        ...(r.fromYear ? { fromYear: r.fromYear } : {})
      })
      if (!result.batch.questions.length) {
        updateActive((a) => ({ ...a, random: { ...r, hasMore: false } }))
        return
      }
      updateActive((a) => ({
        ...a,
        questions: [...a.questions, ...result.batch.questions],
        materials: [...new Map([...a.materials, ...result.batch.materials].map((m) => [m.id, m])).values()],
        index: a.index + 1,
        random: { ...r, offset: result.nextOffset, hasMore: result.hasMore }
      }))
    })
  }
  function practiceEntries(entries: Entry[]) {
    if (latest.current.active && !latest.current.active.endedAt) {
      setSessionView(true)
      return
    }
    openSession(
      {
        id: 'review',
        title: tr('review'),
        questions: entries.map((e) => e.question),
        materials: [
          ...new Map(
            entries.flatMap((e) => (e.material ? [[e.material.id, e.material] as const] : []))
          ).values()
        ]
      },
      'practice'
    )
  }
  const exportStudy = () => {
    const url = URL.createObjectURL(
      new Blob(
        [
          storageBlocked.current
            ? localStorage.getItem(storageKey) || ''
            : JSON.stringify(latest.current, null, 2)
        ],
        { type: 'application/json' }
      )
    )
    const a = document.createElement('a')
    a.href = url
    a.download = `shangan-${beijingDay()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const moduleOptions = (
    <>
      <option value="">{tr('allModules')}</option>
      {modules.map((m) => (
        <option key={m.id} value={m.id}>
          {moduleName(m.id)}
        </option>
      ))}
    </>
  )
  const selectModule = (id: string) => {
    setModuleId(id)
    setCategory('')
  }
  const moduleCards = !dataEnabled ? (
    <p className="sa-empty">{tr('noData')}</p>
  ) : (
    <div className="sa-modules">
      {modules.map((m, i) => (
        <button
          key={m.id}
          className={`sa-module ${moduleId === m.id ? 'selected' : ''}`}
          onClick={() => {
            selectModule(m.id)
            if (tab === 'directions') navigate('library')
          }}
          disabled={!m.available}
        >
          <span className="sa-number">0{i + 1}</span>
          <span>
            <strong>{moduleName(m.id)}</strong>
            <small>{tr('questions', { count: m.questionCount })}</small>
          </span>
          <ArrowRightOutlined />
        </button>
      ))}
    </div>
  )
  const date = new Intl.DateTimeFormat(isEnglish ? 'en-US' : 'zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    timeZone: 'Asia/Shanghai'
  }).format(new Date())
  const correctCount = active?.questions.filter((q) => active.answers[q.id] === q.answer).length || 0
  const answeredCount = active ? Object.keys(active.answers).length : 0
  const accuracy = active
    ? Math.round(
        (correctCount / Math.max(1, active.mode === 'exam' ? active.questions.length : answeredCount)) * 100
      )
    : 0
  const revealed =
    !!active &&
    ((active.mode === 'practice' && active.submitted.includes(question?.id || '')) || !!active.endedAt)

  const showExplanation = useCallback(() => {
    const body = questionBody.current,
      panel = analysisPanel.current
    if (!body || !panel) return
    if (body.scrollHeight > body.clientHeight) {
      body.scrollTo({
        top: body.scrollTop + panel.getBoundingClientRect().top - body.getBoundingClientRect().top - 16,
        behavior: 'instant'
      })
    } else panel.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [])
  useLayoutEffect(() => {
    if (sessionView) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [sessionView, active?.id])
  useLayoutEffect(() => {
    questionBody.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [question?.id, sessionView, showAnswers])
  useLayoutEffect(() => {
    if (revealed && scrollToExplanation.current) {
      scrollToExplanation.current = false
      showExplanation()
    }
  }, [revealed, showExplanation])

  return (
    <div className="sa-layout">
      <nav className="sa-nav" aria-label={t('nav.shangan')}>
        {tabs.map((key, i) => (
          <button key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => navigate(key)}>
            {icons[i]}
            <span>{tr(key === 'directions' ? 'overview' : key)}</span>
          </button>
        ))}
      </nav>
      <section className="sa-main" aria-label={tr(tab === 'directions' ? 'overview' : tab)}>
        {dataEnabled && (
          <div className="sa-save" role="status">
            <span className={storageError ? 'warning' : ''}>●</span>
            {storageError ? tr('storageError') : tr('saved')}
            <button onClick={exportStudy} title={tr('exportHint')}>
              {tr('export')}
            </button>
          </div>
        )}
        {(connection === 'offline' || connection === 'localOnly') && !sessionView && (
          <div className="sa-error" role="status">
            {tr(connection)}{' '}
            <button
              onClick={() => {
                setError('')
                setConnection('loading')
                setReload((r) => r + 1)
              }}
            >
              {tr('retry')}
            </button>
            {!!local?.questions.length && (!active || active.endedAt) && (
              <button
                className="sa-primary"
                onClick={() => openSession({ ...local, title: tr('localPractice') }, 'practice')}
              >
                {tr('localPractice')} · {tr('questions', { count: local.questions.length })}
              </button>
            )}
          </div>
        )}
        {connection === 'loading' && !sessionView && (
          <div role="status" className="sa-loading">
            {tr('connecting')}
          </div>
        )}
        {!!error && (
          <div className="sa-error" role="alert">
            {tr(error)}{' '}
            <button
              onClick={() => {
                setError('')
                setReload((r) => r + 1)
              }}
            >
              {tr('retry')}
            </button>
          </div>
        )}
        {busy && (
          <div role="status" className="sa-loading">
            {tr('loading')}
          </div>
        )}
        {downloadingId && (
          <div role="status" className="sa-loading">
            {tr('downloadPreparing')}
          </div>
        )}
        {isEnglish && <p className="sa-muted sa-language-note">{tr('sourceContent')}</p>}
        {active && !active.endedAt && !sessionView && (
          <div className="sa-resume">
            <span>{tr('resumeHint')}</span>
            <button className="sa-primary" onClick={() => setSessionView(true)}>
              {tr('continue')} →
            </button>
          </div>
        )}
        {sessionView && active ? (
          <>
            <div className="sa-session-header">
              <button onClick={() => setSessionView(false)}>← {tr('leave')}</button>
              <strong>{active.title}</strong>
              <SessionClock
                startedAt={active.startedAt}
                deadline={active.deadline}
                endedAt={active.endedAt}
              />
              {!active.endedAt && (
                <button onClick={() => setShowFinish(true)}>
                  {tr(active.mode === 'exam' ? 'handIn' : 'finish')}
                </button>
              )}
            </div>
            {active.endedAt && !showAnswers ? (
              <div className="sa-result">
                <p className="sa-eyebrow">{tr('result')}</p>
                <h1>
                  {active.mode === 'exam' ? tr('score') : tr('accuracy')}{' '}
                  <b>
                    {accuracy}
                    {active.mode === 'practice' ? '%' : ''}
                  </b>
                </h1>
                <div className="sa-metrics">
                  <div>
                    {tr('completed')}
                    <strong>
                      {answeredCount} / {active.questions.length}
                    </strong>
                  </div>
                  <div>
                    {tr('accuracy')}
                    <strong>{accuracy}%</strong>
                  </div>
                  <div>
                    {tr('spent')}
                    <strong>{clock(Math.floor((active.endedAt - active.startedAt) / 1000))}</strong>
                  </div>
                </div>
                <div className="sa-actions">
                  <button className="sa-primary" onClick={() => setShowAnswers(true)}>
                    {tr('viewAnalysis')}
                  </button>
                  <button onClick={() => setSessionView(false)}>{tr('returnHome')}</button>
                </div>
              </div>
            ) : (
              question && (
                <>
                  <details className="sa-answer-sheet" open>
                    <summary>
                      {tr('answerCard')} · {answeredCount} / {active.questions.length}
                    </summary>
                    <div>
                      {active.questions.map((q, i) => (
                        <button
                          key={q.id}
                          aria-current={active.index === i ? 'step' : undefined}
                          className={active.answers[q.id] !== undefined ? 'selected' : ''}
                          onClick={() => updateActive((a) => ({ ...a, index: i }))}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </details>
                  <div className="sa-desk">
                    <aside className="sa-reference">
                      <div className="sa-reference-tabs">
                        {(['material', 'scratch'] as const).map((key) => (
                          <button
                            key={key}
                            aria-pressed={reference === key}
                            onClick={() => setReference(key)}
                          >
                            {tr(key)}
                          </button>
                        ))}
                      </div>
                      <div className="sa-reading">
                        {reference === 'material' ? (
                          <ReadingMaterial material={material} />
                        ) : (
                          <label className="sa-notes">
                            {tr('scratchHint')}
                            <textarea
                              value={entry?.note || ''}
                              onChange={(e) => patchEntry(question, { note: e.target.value })}
                            />
                          </label>
                        )}
                      </div>
                    </aside>
                    <article className="sa-question">
                      <div className="sa-question-top">
                        <span>
                          {active.index + 1} / {active.questions.length}
                        </span>
                        <span>{sourceLabel(question.tag)}</span>
                        <Tooltip
                          title={tr(entry?.favorite ? 'unfavorite' : 'favorite')}
                          trigger={['hover', 'focus']}
                        >
                          <button
                            aria-label={tr(entry?.favorite ? 'unfavorite' : 'favorite')}
                            aria-pressed={!!entry?.favorite}
                            onClick={() => patchEntry(question, { favorite: !entry?.favorite })}
                          >
                            {entry?.favorite ? <StarFilled /> : <StarOutlined />}
                          </button>
                        </Tooltip>
                        <Tooltip
                          title={tr(entry?.uncertain ? 'unflag' : 'flag')}
                          trigger={['hover', 'focus']}
                        >
                          <button
                            aria-label={tr(entry?.uncertain ? 'unflag' : 'flag')}
                            aria-pressed={!!entry?.uncertain}
                            onClick={() => patchEntry(question, { uncertain: !entry?.uncertain })}
                          >
                            <FlagOutlined />
                          </button>
                        </Tooltip>
                      </div>
                      <div className="sa-question-body" ref={questionBody}>
                        <p className="sa-muted">
                          {tr('singleChoice')} · {question.source?.paper}
                        </p>
                        <h2>
                          <RichContent text={question.text} assets={question.assets} />
                        </h2>
                        <div className="sa-options">
                          {question.options.map((option, i) => (
                            <button
                              key={i}
                              disabled={revealed}
                              aria-pressed={active.answers[question.id] === i}
                              className={`${active.answers[question.id] === i ? 'selected' : ''} ${revealed && i === question.answer ? 'correct' : ''} ${revealed && active.answers[question.id] === i && i !== question.answer ? 'wrong' : ''}`}
                              onClick={() =>
                                updateActive((a) => ({ ...a, answers: { ...a.answers, [question.id]: i } }))
                              }
                            >
                              <span className="sa-letter">{String.fromCharCode(65 + i)}</span>
                              <RichContent text={option} assets={question.assets} />
                              {revealed && i === question.answer && <CheckOutlined />}
                            </button>
                          ))}
                        </div>
                        {revealed && (
                          <section className="sa-analysis" ref={analysisPanel}>
                            <h3>
                              {tr(active.answers[question.id] === question.answer ? 'right' : 'incorrect')}
                            </h3>
                            <p>
                              {tr('answer')}: {String.fromCharCode(65 + question.answer)} · {tr('yourAnswer')}
                              :{' '}
                              {active.answers[question.id] === undefined
                                ? tr('unanswered')
                                : String.fromCharCode(65 + active.answers[question.id])}
                            </p>
                            <QuestionExplanation question={question} />
                            {entry?.wrong && active.answers[question.id] === question.answer && (
                              <p>
                                <button onClick={() => patchEntry(question, { wrong: false })}>
                                  {tr('removeWrong')}
                                </button>
                              </p>
                            )}
                          </section>
                        )}
                      </div>
                      <div className="sa-question-footer">
                        <button
                          disabled={active.index === 0}
                          onClick={() => updateActive((a) => ({ ...a, index: a.index - 1 }))}
                        >
                          ← <span>{tr('prevQuestion')}</span>
                        </button>
                        {active.mode === 'practice' && !revealed && (
                          <button
                            className="sa-primary"
                            disabled={active.answers[question.id] === undefined}
                            onClick={submitAnswer}
                          >
                            {tr('confirmAnswer')}
                          </button>
                        )}
                        {revealed && <button onClick={showExplanation}>{tr('viewAnalysis')}</button>}
                        <button
                          disabled={
                            busy || (!!active.endedAt && active.index === active.questions.length - 1)
                          }
                          onClick={nextQuestion}
                        >
                          {tr('nextQuestion')} →
                        </button>
                      </div>
                    </article>
                  </div>
                </>
              )
            )}
          </>
        ) : (
          <>
            {tab === 'directions' && (
              <>
                <header className="sa-heading sa-today-heading">
                  <div>
                    <p>{date}</p>
                    <h1>{tr('todayTitle')}</h1>
                  </div>
                  <button onClick={() => setStats(true)}>{tr('stats')}</button>
                </header>
                <div className="sa-hero">
                  <img className="sa-cheer" src={cheerImage} width="800" height="695" alt="" />
                  <p className="sa-eyebrow">{tr('eyebrow')}</p>
                  <h2>{tr('heroTitle')}</h2>
                  <p>{tr('heroText')}</p>
                  <button
                    className="sa-primary"
                    disabled={busy || !modules.length}
                    onClick={() => startRandom()}
                  >
                    {tr('random')} <ArrowRightOutlined />
                  </button>
                </div>
                <div className="sa-metrics">
                  <div>
                    {tr('answered')}
                    <strong>{today.answered}</strong>
                  </div>
                  <div>
                    {tr('correctToday')}
                    <strong>{today.correct}</strong>
                  </div>
                  <div>
                    {tr('wrongCount')}
                    <strong>{wrong.length}</strong>
                  </div>
                </div>
                <div className="sa-shortcuts">
                  <button onClick={() => navigate('exams')}>
                    <ClockCircleOutlined />
                    <span>
                      <strong>{tr('examTitle')}</strong>
                      <small>{tr('examText')}</small>
                    </span>
                    <ArrowRightOutlined />
                  </button>
                  <button onClick={() => navigate('review')}>
                    <ReloadOutlined />
                    <span>
                      <strong>{tr('reviewTitle')}</strong>
                      <small>{tr('reviewText')}</small>
                    </span>
                    <ArrowRightOutlined />
                  </button>
                </div>
                <div className="sa-section-heading">
                  <h2>{tr('directions')}</h2>
                  <button onClick={() => navigate('library')}>{tr('fullLibrary')} →</button>
                </div>
                {moduleCards}
              </>
            )}
            {tab === 'library' && (
              <>
                <header className="sa-heading">
                  <div>
                    <h1>{tr('library')}</h1>
                    <p>{tr('bankIntro', { count: total })}</p>
                  </div>
                </header>
                <div className="sa-shortcuts">
                  <button
                    className="sa-blue-card"
                    disabled={busy || !modules.length}
                    onClick={() => startRandom('practice')}
                  >
                    <span>
                      <strong>{tr('random')}</strong>
                      <small>{tr('heroText')}</small>
                    </span>
                    <ArrowRightOutlined />
                  </button>
                  <button onClick={() => navigate('review')}>
                    <span>
                      <strong>{tr('trainWrong')}</strong>
                      <small>{tr('questions', { count: wrong.length })}</small>
                    </span>
                    <ArrowRightOutlined />
                  </button>
                </div>
                <div className="sa-section-heading">
                  <h2>{tr('special')}</h2>
                  <span>{tr('specialIntro')}</span>
                </div>
                {moduleCards}
                {moduleId && (
                  <section className="sa-box">
                    <h2>{moduleName(moduleId)}</h2>
                    <div className="sa-chips">
                      <button aria-pressed={!category} onClick={() => setCategory('')}>
                        {tr('allTypes')}
                      </button>
                      {categories.map((c) => (
                        <button
                          key={c.id}
                          disabled={!c.questionCount}
                          aria-pressed={category === c.id}
                          onClick={() => setCategory(c.id)}
                        >
                          {sourceLabel(c.name)} <small>{c.questionCount}</small>
                        </button>
                      ))}
                    </div>
                    <p className="sa-muted">{tr('categoryHint')}</p>
                    <div className="sa-actions">
                      <button
                        className="sa-primary"
                        disabled={busy || !modules.length}
                        onClick={() => startRandom('practice', moduleId, category)}
                      >
                        {tr('startSpecial')}
                      </button>
                      <button
                        onClick={() => {
                          setExamModule(moduleId)
                          setExamCategory(category)
                          setExamFromYear('')
                          navigate('exams')
                        }}
                      >
                        {tr('examRange')}
                      </button>
                    </div>
                  </section>
                )}
                <div className="sa-section-heading">
                  <div>
                    <h2>{tr('papers')}</h2>
                    <span>{tr('papersIntro')}</span>
                  </div>
                </div>
                <div className="sa-filters sa-paper-filters">
                  <label>
                    {tr('search')}
                    <SearchOutlined aria-hidden="true" />
                    <input
                      type="search"
                      placeholder={tr('searchHint')}
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </label>
                  <label>
                    {tr('moduleLabel')}
                    <AppstoreOutlined aria-hidden="true" />
                    <select
                      value={paperModule}
                      onChange={(e) => {
                        setPaperModule(e.target.value)
                        setPage(0)
                        setYear('')
                        setRegion('')
                      }}
                    >
                      {moduleOptions}
                    </select>
                  </label>
                  <label>
                    {tr('year')}
                    <CalendarOutlined aria-hidden="true" />
                    <select
                      value={year}
                      onChange={(e) => {
                        setYear(e.target.value)
                        setPage(0)
                      }}
                    >
                      <option value="">{tr('allYears')}</option>
                      {facets.years.map((y) => (
                        <option key={y}>{y}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {tr('region')}
                    <EnvironmentOutlined aria-hidden="true" />
                    <select
                      value={region}
                      onChange={(e) => {
                        setRegion(e.target.value)
                        setPage(0)
                      }}
                    >
                      <option value="">{tr('allRegions')}</option>
                      {facets.regions.map((r) => (
                        <option key={r} value={r}>
                          {sourceLabel(r)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="sa-papers" aria-busy={paperBusy}>
                  {paperBusy ? (
                    <p>{tr('loading')}</p>
                  ) : papers.length ? (
                    papers.map((p) => (
                      <div key={p.id} className="sa-paper">
                        <button disabled={busy} onClick={() => openPaper(p.id)}>
                          <strong>{p.title}</strong>
                          <small>
                            {p.year} · {sourceLabel(p.region)} · {tr('questions', { count: p.questionCount })}
                          </small>
                        </button>
                        <div className="sa-paper-actions">
                          <button
                            disabled={!!downloadingId}
                            aria-busy={downloadingId === p.id}
                            aria-label={`${tr('downloadPdf')}: ${p.title}`}
                            onClick={() => void downloadPaper(p.id)}
                          >
                            {downloadingId === p.id ? <LoadingOutlined spin /> : <DownloadOutlined />}{' '}
                            {tr('downloadPdf')}
                          </button>
                          <button disabled={busy} onClick={() => openPaper(p.id, true)}>
                            {tr('print')}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="sa-empty">{tr('noPapers')}</p>
                  )}
                </div>
                <nav className="sa-pagination" aria-label={tr('paperPagination')}>
                  <div className="sa-pagination-pages">
                    <button disabled={!page || paperBusy} onClick={() => setPage((p) => p - 1)}>
                      {tr('previous')}
                    </button>
                    <span aria-live="polite">
                      {page + 1} / {totalPages ?? '…'}
                    </span>
                    <button
                      disabled={!hasMore || paperBusy || (totalPages !== null && page + 1 >= totalPages)}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      {tr('next')}
                    </button>
                  </div>
                  <form
                    className="sa-page-jump"
                    onSubmit={(event) => {
                      event.preventDefault()
                      const target = Number(jumpPage)
                      if (
                        totalPages !== null &&
                        Number.isInteger(target) &&
                        target >= 1 &&
                        target <= totalPages
                      )
                        setPage(target - 1)
                    }}
                  >
                    <label htmlFor="sa-page-number">{tr('jumpToPage')}</label>
                    <input
                      id="sa-page-number"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={totalPages ?? 1}
                      step={1}
                      required
                      value={jumpPage}
                      disabled={totalPages === null || paperBusy}
                      onChange={(event) => setJumpPage(event.target.value)}
                      aria-label={tr('pageNumber')}
                    />
                    <button type="submit" disabled={totalPages === null || paperBusy}>
                      {tr('jump')}
                    </button>
                  </form>
                </nav>
              </>
            )}
            {tab === 'review' && (
              <>
                <header className="sa-heading">
                  <div>
                    <h1>{tr('review')}</h1>
                    <p>{tr('reviewIntro')}</p>
                  </div>
                </header>
                <section className="sa-box sa-review-callout">
                  <div>
                    <h2>{tr('trainWrong')}</h2>
                    <p>{tr('questions', { count: reviewEntries.length })}</p>
                  </div>
                  <button
                    className="sa-primary"
                    disabled={!reviewEntries.length}
                    onClick={() => practiceEntries(reviewEntries)}
                  >
                    {tr('repractice')}
                  </button>
                </section>
                <div className="sa-filters">
                  <div className="sa-chips">
                    {(['wrong', 'favorite', 'uncertain'] as const).map((key) => (
                      <button key={key} aria-pressed={reviewKind === key} onClick={() => setReviewKind(key)}>
                        {tr(key === 'favorite' ? 'favorites' : key)}{' '}
                        {Object.values(study.entries).filter((e) => e[key]).length}
                      </button>
                    ))}
                  </div>
                  <label>
                    {tr('moduleLabel')}
                    <AppstoreOutlined aria-hidden="true" />
                    <select value={reviewModule} onChange={(e) => setReviewModule(e.target.value)}>
                      {moduleOptions}
                    </select>
                  </label>
                </div>
                {reviewEntries.length ? (
                  reviewEntries.map((e) => (
                    <details className="sa-review-item" key={e.question.id}>
                      <summary>
                        <span>
                          {sourceLabel(e.question.tag)} · {e.question.source?.year}
                        </span>
                        <RichContent text={e.question.text} assets={e.question.assets} />
                      </summary>
                      <ReadingMaterial material={e.material} />
                      <div className="sa-review-options">
                        {e.question.options.map((o, i) => (
                          <p key={i}>
                            {String.fromCharCode(65 + i)}. <RichContent text={o} assets={e.question.assets} />
                          </p>
                        ))}
                      </div>
                      <h3>
                        {tr('answer')}: {String.fromCharCode(65 + e.question.answer)}
                      </h3>
                      <QuestionExplanation question={e.question} />
                      <div className="sa-actions">
                        <button onClick={() => practiceEntries([e])}>{tr('repractice')}</button>
                        <button onClick={() => patchEntry(e.question, { [reviewKind]: false })}>
                          {tr('remove')}
                        </button>
                      </div>
                    </details>
                  ))
                ) : (
                  <div className="sa-empty">
                    <ReloadOutlined />
                    <h3>{tr('emptyReview')}</h3>
                    <p>{tr('emptyReviewHint')}</p>
                  </div>
                )}
              </>
            )}
            {tab === 'exams' && (
              <>
                <header className="sa-heading">
                  <div>
                    <p className="sa-eyebrow">{tr('examEyebrow')}</p>
                    <h1>{tr('examRoom')}</h1>
                    <p>{tr('examIntro')}</p>
                  </div>
                </header>
                <div className="sa-exam-templates">
                  {[
                    ['warmup', 10, 15],
                    ['steady', 20, 30],
                    ['endurance', 50, 60]
                  ].map(([key, count, minutes], i) => (
                    <button
                      key={key}
                      className="sa-template"
                      onClick={() => {
                        setExamCount(Number(count))
                        setExamMinutes(Number(minutes))
                        document
                          .getElementById('sa-exam-config')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                      }}
                    >
                      <span className="sa-number">0{i + 1}</span>
                      <h2>{tr(String(key))}</h2>
                      <p>{tr(`${key}Desc`)}</p>
                      <p>
                        {tr('questions', { count })} · {tr('minutes', { count: minutes })}
                      </p>
                      <strong>{tr('prepare')} →</strong>
                    </button>
                  ))}
                </div>
                <section className="sa-box" id="sa-exam-config">
                  <h2>{tr('custom')}</h2>
                  <p>{tr('customDesc')}</p>
                  <div className="sa-filters">
                    <label>
                      {tr('moduleLabel')}
                      <AppstoreOutlined aria-hidden="true" />
                      <select
                        value={examModule}
                        onChange={(e) => {
                          setExamModule(e.target.value)
                          setExamCategory('')
                          setExamFromYear('')
                        }}
                      >
                        {moduleOptions}
                      </select>
                    </label>
                    <label>
                      {tr('count')}
                      <FileTextOutlined aria-hidden="true" />
                      <select value={examCount} onChange={(e) => setExamCount(Number(e.target.value))}>
                        {[10, 20, 50, 100].map((n) => (
                          <option key={n} value={n}>
                            {tr('questions', { count: n })}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      {tr('duration')}
                      <ClockCircleOutlined aria-hidden="true" />
                      <select value={examMinutes} onChange={(e) => setExamMinutes(Number(e.target.value))}>
                        {[15, 30, 60, 120].map((n) => (
                          <option key={n} value={n}>
                            {tr('minutes', { count: n })}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {examCategory && <p>{categories.find((c) => c.id === examCategory)?.name}</p>}
                  <button
                    className="sa-primary"
                    disabled={busy || !modules.length}
                    onClick={() => startRandom('exam', examModule, examCategory, examFromYear)}
                  >
                    {tr('beginExam')} →
                  </button>
                  <p className="sa-muted">{tr('examNotice')}</p>
                </section>
                <div className="sa-section-heading">
                  <h2>{tr('reports')}</h2>
                  <button onClick={() => setStats(true)}>{tr('stats')}</button>
                </div>
                {study.sessions.filter((s) => s.mode === 'exam').length ? (
                  study.sessions
                    .filter((s) => s.mode === 'exam')
                    .map((s) => (
                      <button
                        className="sa-report"
                        key={s.id}
                        onClick={() => {
                          if (!latest.current.active || latest.current.active.endedAt)
                            updateStudy((p) => ({ ...p, active: s }))
                          setSessionView(true)
                          setShowAnswers(false)
                        }}
                      >
                        <span>
                          {s.title}
                          <small>
                            {new Date(s.endedAt!).toLocaleString(isEnglish ? 'en-US' : 'zh-CN', {
                              timeZone: 'Asia/Shanghai'
                            })}
                          </small>
                        </span>
                        <strong>
                          {Math.round(
                            (s.questions.filter((q) => s.answers[q.id] === q.answer).length /
                              s.questions.length) *
                              100
                          )}{' '}
                          / 100 →
                        </strong>
                      </button>
                    ))
                ) : (
                  <div className="sa-empty">{tr('emptyReports')}</div>
                )}
              </>
            )}
          </>
        )}
        <Modal
          open={showFinish}
          title={tr('confirmFinish')}
          onCancel={() => setShowFinish(false)}
          onOk={finish}
          okText={tr('confirmFinish')}
          cancelText={tr('cancel')}
        >
          <p>
            {tr('finishPrompt', {
              count: active ? active.questions.length - Object.keys(active.answers).length : 0
            })}
          </p>
        </Modal>
        <Modal open={stats} title={tr('stats')} onCancel={() => setStats(false)} footer={null}>
          <div className="sa-stats">
            {[
              ['totalAnswered', Object.values(study.days).reduce((n, d) => n + d.answered, 0)],
              ['totalCorrect', Object.values(study.days).reduce((n, d) => n + d.correct, 0)],
              ['totalExams', study.sessions.filter((s) => s.mode === 'exam').length]
            ].map(([key, value]) => (
              <p key={key}>
                <span>{tr(String(key))}</span>
                <strong>{value}</strong>
              </p>
            ))}
          </div>
          <button onClick={exportStudy}>{tr('export')}</button>
        </Modal>
        <Modal
          width={960}
          open={!!printSet}
          title={printSet?.title}
          onCancel={() => setPrintSet(null)}
          footer={<button onClick={() => window.print()}>{tr('print')}</button>}
        >
          <div className="sa-print-preview">
            {printSet?.questions.map((q, i) => (
              <article key={q.id}>
                <ReadingMaterial material={printSet.materials.find((m) => m.id === q.materialId)} />
                <h3>
                  {i + 1}. <RichContent text={q.text} assets={q.assets} />
                </h3>
                {q.options.map((o, j) => (
                  <p key={j}>
                    {String.fromCharCode(65 + j)}. <RichContent text={o} assets={q.assets} />
                  </p>
                ))}
              </article>
            ))}
          </div>
        </Modal>
      </section>
    </div>
  )
}
