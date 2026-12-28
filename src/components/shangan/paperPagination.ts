import { source, type Paper } from './data'

export const PAPER_PAGE_SIZE = 20
export interface PaperPage {
  items: Paper[]
  hasMore: boolean
}
export type PaperFilters = { module: string; year: string; region: string; search: string }
type PageReader = (page: number, signal: AbortSignal) => Promise<PaperPage>

/** 查找首个没有下一页的页码。请求次数随页数呈对数增长，无需下载整个题库。 */
export async function findPaperPageCount(read: PageReader, signal: AbortSignal): Promise<number> {
  const probe = async (page: number) => {
    signal.throwIfAborted()
    const result = await read(page, signal)
    signal.throwIfAborted()
    if (
      !Array.isArray(result.items) ||
      typeof result.hasMore !== 'boolean' ||
      result.items.length > PAPER_PAGE_SIZE ||
      (result.hasMore && result.items.length !== PAPER_PAGE_SIZE)
    )
      throw new Error('INVALID_PAPER_PAGE')
    return result
  }
  if (!(await probe(0)).hasMore) return 1
  let lower = 0,
    upper = 1
  while ((await probe(upper)).hasMore) {
    lower = upper
    upper *= 2
    if (!Number.isSafeInteger(upper * PAPER_PAGE_SIZE)) throw new Error('INVALID_PAPER_PAGE')
  }
  while (lower + 1 < upper) {
    const middle = Math.floor((lower + upper) / 2)
    if ((await probe(middle)).hasMore) lower = middle
    else upper = middle
  }
  return upper + 1
}

const countCache = new Map<string, { count: number; expires: number }>()
export async function getPaperPageCount(filters: PaperFilters, signal: AbortSignal): Promise<number> {
  const key = JSON.stringify(filters)
  const cached = countCache.get(key)
  signal.throwIfAborted()
  if (cached && cached.expires > Date.now()) return cached.count
  const count = await findPaperPageCount(
    (page, requestSignal) =>
      source<PaperPage>(
        '/practice-sets',
        { ...filters, offset: String(page * PAPER_PAGE_SIZE) },
        requestSignal
      ),
    signal
  )
  // 限制缓存大小，重复使用相同筛选条件时可以直接读取页数。
  if (countCache.size >= 40) countCache.delete(countCache.keys().next().value!)
  countCache.set(key, { count, expires: Date.now() + 5 * 60 * 1000 })
  return count
}
