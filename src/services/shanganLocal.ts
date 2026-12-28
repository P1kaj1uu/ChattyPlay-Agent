import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import type { Asset, Material, Module, Paper, Question } from '../components/shangan/data'

type LocalPaper = Paper & { questions: Question[] }
const digest = (value: string) => createHash('sha256').update(value).digest('hex').slice(0, 16)

export async function loadLocalBank(root: string) {
  const modules: Module[] = []
  const papers = new Map<string, LocalPaper>()
  const materials = new Map<string, Material>()
  const images = new Map<string, string>()

  function rich(raw: string, assets: Asset[]) {
    return raw
      .replace(
        /<img\b[^>]*src="\.\.\/90-图片\/(题目图|公式图)\/([\w.-]+\.(?:png|jpg))"[^>]*>/gi,
        (_, folder, file) => {
          const id = 'xc-' + digest(folder + '/' + file)
          images.set(id, join(root, '90-图片', folder, file))
          assets.push({
            id,
            kind: folder === '公式图' ? 'formula' : 'image',
            url: '/api/shangan/assets/' + id,
            alt: ''
          })
          return '[[asset:' + id + ']]'
        }
      )
      .replace(/<\/p>|<br\s*\/?>/gi, '\n')
      .replace(/<\/?(?:p|u)\b[^>]*>/gi, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .trim()
  }

  for (const folder of (await readdir(root)).filter((f) => /^0[1-6]-/.test(f)).sort()) {
    const moduleId = 'module-' + folder[1]
    let questionCount = 0
    for (const file of (await readdir(join(root, folder))).sort()) {
      if (!file.endsWith('.md') || file === 'README.md') continue
      const md = (await readFile(join(root, folder, file), 'utf8')).replace(/\r/g, '')
      const field = (name: string) => md.match(new RegExp('^' + name + ': "(.+)"$', 'm'))?.[1] || ''
      const title = field('试卷'),
        region = field('地区'),
        year = Number(field('年份'))
      const id = 'xc-' + digest(title)
      const paper: LocalPaper = papers.get(id) || { id, title, region, year, questions: [], questionCount: 0 }
      papers.set(id, paper)
      let materialId: string | undefined
      for (const block of md.split(/(?=^##(?:#)? (?:材料|第 ))/m).slice(1)) {
        const assets: Asset[] = []
        const body = block
          .slice(block.indexOf('\n'))
          .replace(/\n---\s*$/, '')
          .trim()
        if (block.startsWith('## 材料')) {
          const label = block.split('\n')[0].slice(3)
          materialId = id + '-' + moduleId + '-' + digest(label)
          const paragraphs = rich(body, assets)
            .split('\n')
            .map((text) => [{ text }])
          materials.set(materialId, {
            id: materialId,
            title: label,
            label,
            source: title,
            paragraphs,
            assets
          })
          continue
        }
        if (block.startsWith('## 第')) materialId = undefined
        const meta = block.match(/^##+ 第 (\d+) 题\s*<sub>qid (\d+) · (.*?)<\/sub>/)
        const answer = body.match(/^\*\*答案\*\*：([A-D])$/m)
        // 页面仅支持单选题，跳过多选题和选项不全的题目。
        if (!meta || !answer) continue
        const [prompt, analysis] = body.split('**官方解析**')
        const [stem, ...choices] = prompt.split('**答案**')[0].split(/^- \*\*[A-D]\*\*\. /m)
        if (choices.length !== 4) continue
        const [, number, qid, tag] = meta
        const text = rich(stem, assets)
        const options = choices.map((choice) => rich(choice.replace(/✅/g, ''), assets))
        paper.questions.push({
          id: id + '-' + moduleId + '-' + number,
          moduleId,
          categoryId: tag,
          tag,
          materialId,
          text,
          options,
          answer: answer[1].charCodeAt(0) - 65,
          analysis: rich(analysis || '', assets),
          assets,
          source: { paper: title, year, region, qid }
        })
        paper.questionCount++
        questionCount++
      }
    }
    modules.push({ id: moduleId, name: folder.slice(3), available: questionCount > 0, questionCount })
  }
  const list = [...papers.values()].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'zh'))
  const questions = list.flatMap((p) => p.questions)
  if (!questions.length) throw new Error('Empty local question bank')
  function batch(id: string, title: string, items: Question[]) {
    const ids = new Set(items.map((q) => q.materialId))
    return {
      id,
      title,
      questions: items,
      materials: [...ids].flatMap((key) => (key && materials.has(key) ? [materials.get(key)!] : []))
    }
  }
  return async (path: string, params: URLSearchParams) => {
    const get = (key: string) => params.get(key) || ''
    const mod = get('module')
    const matches = (q: Question) => !mod || q.moduleId === mod
    const offset = Math.max(0, Number(get('offset')) || 0)
    const json = (value: unknown) => Response.json(value, { headers: { 'Cache-Control': 'no-store' } })
    if (path === '/modules') return json(modules)
    if (path === '/practice-categories') {
      const counts = new Map<string, number>()
      for (const q of questions.filter(matches)) counts.set(q.tag, (counts.get(q.tag) || 0) + 1)
      return json({ items: [...counts].map(([name, questionCount]) => ({ id: name, name, questionCount })) })
    }
    if (path === '/practice-set-facets' || path === '/practice-sets') {
      const filtered = list.filter((p) => p.questions.some(matches))
      if (path === '/practice-set-facets')
        return json({
          years: [...new Set(filtered.map((p) => p.year))],
          regions: [...new Set(filtered.map((p) => p.region))]
        })
      const result = filtered.filter(
        (p) =>
          (!get('year') || p.year === Number(get('year'))) &&
          (!get('region') || p.region === get('region')) &&
          p.title.includes(get('search').trim())
      )
      const items = result
        .slice(offset, offset + 20)
        .map(({ id, title, year, region, questionCount }) => ({ id, title, year, region, questionCount }))
      return json({ items, hasMore: offset + items.length < result.length })
    }
    if (path === '/questions/random') {
      // 不同地区的试卷可能包含相同题目。保留原卷，随机抽题时按 qid 去重。
      const seen = new Set<string>()
      const pool = questions.filter((q) => {
        if (!matches(q) || (get('category') && get('category') !== q.categoryId)) return false
        if (get('fromYear') && Number(q.source?.year) < Number(get('fromYear'))) return false
        const key = q.source?.qid || q.id
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      // 同一轮练习的每一页都用相同的种子打乱题目，保持顺序一致。
      let state = parseInt(digest(get('seed')).slice(0, 8), 16)
      for (let i = pool.length - 1; i > 0; i--) {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0
        const j = Math.floor((state / 4294967296) * (i + 1))
        ;[pool[i], pool[j]] = [pool[j], pool[i]]
      }
      const items = pool.slice(offset, offset + Math.min(20, Math.max(1, Number(get('limit')) || 20)))
      const nextOffset = offset + items.length
      return json({
        batch: batch('random', '随机练习', items),
        total: pool.length,
        nextOffset,
        hasMore: nextOffset < pool.length
      })
    }
    const key = path.split('/').pop()!
    const paper = papers.get(key)
    if (path.startsWith('/practice-sets/') && paper) return json(batch(key, paper.title, paper.questions))
    const image = images.get(key)
    if (path.startsWith('/assets/') && image)
      return new Response(await readFile(image), {
        headers: {
          'Content-Type': image.endsWith('.png') ? 'image/png' : 'image/jpeg',
          'Cache-Control': 'private, max-age=86400'
        }
      })
    return new Response(null, { status: 404 })
  }
}
