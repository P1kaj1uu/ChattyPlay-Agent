export interface Asset {
  id: string
  url: string
  kind: string
  alt: string
}
export interface Question {
  id: string
  moduleId: string
  categoryId: string
  materialId?: string
  tag: string
  text: string
  options: string[]
  answer: number
  analysis: string
  formula?: string
  tip?: string
  assets?: Asset[]
  source?: { paper: string; year: number; region: string; qid: string }
}
export interface Material {
  id: string
  title: string
  label: string
  source: string
  assets?: Asset[]
  paragraphs: { text: string; bold?: boolean; highlight?: boolean }[][]
  table?: {
    caption: string
    unit: string
    columns: string[]
    rows: { label: string; values: string[]; total?: boolean }[]
  }
}
export interface PracticeSet {
  id: string
  title: string
  questions: Question[]
  materials: Material[]
}
export interface Module {
  id: string
  name: string
  questionCount: number
  available: boolean
}
export interface Category {
  id: string
  name: string
  questionCount: number
}
export interface Paper {
  id: string
  title: string
  year: number
  region: string
  questionCount: number
}
export interface RandomResult {
  batch: PracticeSet
  total: number
  nextOffset: number
  hasMore: boolean
}
export interface Entry {
  question: Question
  material?: Material
  choice?: number
  wrong: boolean
  favorite: boolean
  uncertain: boolean
  note: string
}
export interface Session {
  id: string
  title: string
  mode: 'practice' | 'exam'
  questions: Question[]
  materials: Material[]
  answers: Record<string, number>
  submitted: string[]
  index: number
  startedAt: number
  deadline?: number
  endedAt?: number
  random?: {
    module: string
    category: string
    fromYear: string
    seed: string
    offset: number
    hasMore: boolean
  }
}
export interface Study {
  version: 1
  entries: Record<string, Entry>
  days: Record<string, { answered: number; correct: number }>
  sessions: Session[]
  active?: Session
}
export const storageKey = 'chattyplay:shangan:v1'
export const emptyStudy = (): Study => ({ version: 1, entries: {}, days: {}, sessions: [] })
export function loadStudy(): { study: Study; error: boolean } {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return { study: emptyStudy(), error: false }
    const value = JSON.parse(raw)
    if (
      value.version !== 1 ||
      !value.entries ||
      !value.days ||
      !Array.isArray(value.sessions) ||
      (value.active &&
        (!Array.isArray(value.active.questions) ||
          !value.active.answers ||
          !Array.isArray(value.active.submitted)))
    )
      throw new Error('Invalid storage')
    return { study: value, error: false }
  } catch {
    return { study: emptyStudy(), error: true }
  }
}
export const beijingDay = (time = Date.now()) =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(time)
export const assetUrl = (id: string) => `/api/shangan/assets/${encodeURIComponent(id)}`
export async function source<T>(
  path: string,
  params: Record<string, string> = {},
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(`/api/shangan${path}?${new URLSearchParams(params)}`, {
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(30000)]) : AbortSignal.timeout(30000)
  })
  if (response.status === 403) throw new Error('LOCAL_ONLY')
  if (!response.ok || !response.headers.get('content-type')?.includes('application/json'))
    throw new Error('SOURCE_UNAVAILABLE')
  return response.json()
}
export function recordAnswers(study: Study, session: Session, ids: string[], time: number): Study {
  const entries = { ...study.entries },
    days = { ...study.days }
  const day = beijingDay(time),
    counts = { ...(days[day] || { answered: 0, correct: 0 }) }
  for (const q of session.questions) {
    if (!ids.includes(q.id)) continue
    const choice = session.answers[q.id]
    if (choice === undefined) continue
    const correct = choice === q.answer
    const old = entries[q.id]
    entries[q.id] = {
      question: q,
      material: session.materials.find((m) => m.id === q.materialId),
      favorite: old?.favorite || false,
      uncertain: old?.uncertain || false,
      note: old?.note || '',
      wrong: old?.wrong || !correct,
      choice
    }
    counts.answered++
    if (correct) counts.correct++
  }
  days[day] = counts
  return { ...study, entries, days }
}

// 配图和题目来自同一服务，断连时无法加载配图。
export function localPractice(study: Study): PracticeSet {
  const questions = new Map<string, Question>()
  const materials = new Map<string, Material>()
  for (const session of study.sessions) {
    for (const m of session.materials) materials.set(m.id, m)
    for (const q of session.questions) questions.set(q.id, q)
  }
  for (const { question, material } of Object.values(study.entries)) {
    if (material) materials.set(material.id, material)
    questions.set(question.id, question)
  }
  const available = [...questions.values()].filter((q) => {
    if (q.assets?.length) return false
    const material = q.materialId && materials.get(q.materialId)
    return !q.materialId || (material && !material.assets?.length)
  })
  const used = new Set(available.map((q) => q.materialId))
  return {
    id: 'local',
    title: '',
    questions: available,
    materials: [...materials.values()].filter((m) => used.has(m.id))
  }
}
