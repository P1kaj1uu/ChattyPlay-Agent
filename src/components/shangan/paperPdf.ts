import { jsPDF } from 'jspdf'
import { assetUrl, type Asset, type Material, type PracticeSet } from './data'

const PAGE_WIDTH = 794
const PAGE_HEIGHT = 1123
const MARGIN = 56
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2
const PAGE_BOTTOM = PAGE_HEIGHT - 58
const SCALE = 2
const FONT = '"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
const assetPattern = /\[\[asset:([\w-]+)\]\]/g

interface PdfLabels {
  questionCount: string
  material: string
  materialReference: (number: number) => string
}
interface LoadedAsset {
  image: ImageBitmap
  kind: string
}

/** 仅导出题干、选项和材料引用的资源，跳过隐藏答案中的资源。 */
export function paperAssetIds(set: PracticeSet): string[] {
  const text = [
    ...set.questions.flatMap((q) => [q.text, ...q.options]),
    ...set.materials
      .filter((m) => set.questions.some((q) => q.materialId === m.id))
      .flatMap((m) => [
        m.title,
        ...(m.table ? [m.table.caption, m.table.unit, ...m.table.columns] : []),
        ...m.paragraphs.flatMap((p) => p.map((run) => run.text)),
        ...(m.table?.rows.flatMap((row) => [row.label, ...row.values]) || [])
      ])
  ].join('\n')
  return [...new Set([...text.matchAll(assetPattern)].map((match) => match[1]))]
}

export function paperPdfFilename(title: string): string {
  return `${
    title
      .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
      .trim()
      .slice(0, 160) || 'questions'
  }.pdf`
}

async function loadAssets(set: PracticeSet, signal: AbortSignal): Promise<Map<string, LoadedAsset>> {
  const ids = paperAssetIds(set)
  const metadata = new Map<string, Asset>(
    [...set.questions.flatMap((q) => q.assets || []), ...set.materials.flatMap((m) => m.assets || [])].map(
      (a) => [a.id, a]
    )
  )
  const loaded = new Map<string, LoadedAsset>()
  let next = 0
  const controller = new AbortController()
  const combined = AbortSignal.any([signal, controller.signal])
  try {
    // 限制并发请求数，避免在移动网络上加载大量试卷配图时卡顿。
    const results = await Promise.allSettled(
      Array.from({ length: Math.min(4, ids.length) }, async () => {
        try {
          while (next < ids.length) {
            combined.throwIfAborted()
            const id = ids[next++]
            const response = await fetch(assetUrl(id), {
              signal: AbortSignal.any([combined, AbortSignal.timeout(30000)])
            })
            if (!response.ok || !response.headers.get('content-type')?.startsWith('image/'))
              throw new Error('PDF_IMAGE_UNAVAILABLE')
            const image = await createImageBitmap(await response.blob())
            if (combined.aborted) {
              image.close()
              combined.throwIfAborted()
            }
            loaded.set(id, { image, kind: metadata.get(id)?.kind || 'figure' })
          }
        } catch (error) {
          controller.abort()
          throw error
        }
      })
    )
    const failure = results.find((result) => result.status === 'rejected')
    if (failure?.status === 'rejected') throw failure.reason
    return loaded
  } catch (error) {
    loaded.forEach((asset) => asset.image.close())
    throw error
  }
}

/**
 * 以 192 dpi 逐页绘制 A4 试卷，使用浏览器字体显示中文。
 * 按文本行和图片的位置分页，避免跨页截断内容。
 * 整个过程在浏览器内完成，不向 PDF 转换服务发送学习记录或文档内容。
 */
export async function createPaperPdf(
  set: PracticeSet,
  labels: PdfLabels,
  signal: AbortSignal
): Promise<Blob> {
  if (!set.questions.length) throw new Error('EMPTY_PAPER')
  for (const q of set.questions) {
    if (q.materialId && !set.materials.some((m) => m.id === q.materialId))
      throw new Error('PDF_MATERIAL_UNAVAILABLE')
  }
  await document.fonts.ready
  const assets = await loadAssets(set, signal)
  const canvas = document.createElement('canvas')
  canvas.width = PAGE_WIDTH * SCALE
  canvas.height = PAGE_HEIGHT * SCALE
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    assets.forEach((a) => a.image.close())
    throw new Error('CANVAS_UNAVAILABLE')
  }
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4', compress: true })
  pdf.setProperties({ title: set.title, subject: labels.questionCount, creator: 'ChattyPlay' })
  let y = 64
  let pages = 0
  const resetPage = () => {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT)
    ctx.fillStyle = '#717884'
    ctx.font = `11px ${FONT}`
    ctx.textBaseline = 'top'
    if (pages) ctx.fillText(Array.from(set.title).slice(0, 48).join(''), MARGIN, 30)
    ctx.strokeStyle = '#dfe3e9'
    ctx.lineWidth = 0.6
    ctx.beginPath()
    ctx.moveTo(MARGIN, PAGE_HEIGHT - 43)
    ctx.lineTo(PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 43)
    ctx.stroke()
    y = 64
  }
  const finishPage = async () => {
    signal.throwIfAborted()
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b?.type === 'image/jpeg' ? resolve(b) : reject(new Error('PDF_ENCODING_FAILED'))),
        'image/jpeg',
        0.95
      )
    )
    if (pages) pdf.addPage()
    pdf.addImage(
      new Uint8Array(await blob.arrayBuffer()),
      'JPEG',
      0,
      0,
      pdf.internal.pageSize.getWidth(),
      pdf.internal.pageSize.getHeight()
    )
    pages++
    // 每页绘制完成后让出主线程，让浏览器更新加载提示并响应用户操作。
    await new Promise((resolve) => setTimeout(resolve, 0))
  }
  const ensureSpace = async (height: number) => {
    signal.throwIfAborted()
    if (y + height > PAGE_BOTTOM) {
      await finishPage()
      resetPage()
    }
  }
  type Run = { text: string; width: number } | { image: ImageBitmap; width: number; height: number }
  const layoutRich = (text: string, size = 16, bold = false, indent = 0) => {
    const font = `${bold ? '600' : '400'} ${size}px ${FONT}`
    const width = CONTENT_WIDTH - indent
    const lines: {
      runs: Run[]
      height: number
      figure?: { image: ImageBitmap; width: number; height: number }
    }[] = []
    let line: Run[] = [],
      used = 0
    const flushLine = () => {
      lines.push({
        runs: line,
        height: Math.max(size * 1.75, ...line.map((run) => ('image' in run ? run.height + 4 : 0)))
      })
      line = []
      used = 0
    }
    const add = (run: Run) => {
      if (used && used + run.width > width && !('text' in run && /^[，。？！；：、）】》”’]$/.test(run.text)))
        flushLine()
      line.push(run)
      used += run.width
    }
    ctx.font = font
    for (const part of text.split(/(\[\[asset:[\w-]+\]\])/g)) {
      const match = /^\[\[asset:([\w-]+)\]\]$/.exec(part)
      if (match) {
        const asset = assets.get(match[1])
        if (!asset) throw new Error('PDF_IMAGE_UNAVAILABLE')
        const { image } = asset
        if (asset.kind === 'formula') {
          const scale = Math.min(1, 30 / image.height, width / image.width)
          add({ image, width: image.width * scale, height: image.height * scale })
        } else {
          if (line.length) flushLine()
          const scale = Math.min(1, width / image.width, (PAGE_BOTTOM - 64 - 130) / image.height)
          const height = image.height * scale
          lines.push({ runs: [], height: height + 18, figure: { image, width: image.width * scale, height } })
        }
      } else {
        for (const char of Array.from(part.replace(/\r\n?/g, '\n'))) {
          if (char === '\n') {
            flushLine()
            continue
          }
          add({ text: char, width: ctx.measureText(char).width })
        }
      }
    }
    if (line.length) flushLine()
    return { font, lines }
  }
  const richHeight = (text: string, size = 16, bold = false, indent = 0) =>
    layoutRich(text, size, bold, indent).lines.reduce((sum, line) => sum + line.height, 0)
  const rich = async (text: string, size = 16, bold = false, indent = 0, color = '#202631') => {
    const { font, lines } = layoutRich(text, size, bold, indent)
    for (const line of lines) {
      await ensureSpace(line.height)
      ctx.font = font
      ctx.fillStyle = color
      ctx.textBaseline = 'top'
      if (line.figure)
        ctx.drawImage(line.figure.image, MARGIN + indent, y + 6, line.figure.width, line.figure.height)
      else {
        let x = MARGIN + indent
        for (const run of line.runs) {
          if ('image' in run)
            ctx.drawImage(run.image, x, y + (line.height - run.height) / 2, run.width, run.height)
          else ctx.fillText(run.text, x, y + (line.height - size) / 2 - 1)
          x += run.width
        }
      }
      y += line.height
    }
  }
  const table = async (value: NonNullable<Material['table']>) => {
    if (!value.columns.length) return
    if (value.caption || value.unit) await rich(`${value.caption} ${value.unit}`, 13)
    // 表格逐行换行和分页，避免截断单元格内容。
    await rich(value.columns.join('  |  '), 13, true)
    for (const row of value.rows) await rich([row.label, ...row.values].join('  |  '), 13, !!row.total)
    y += 10
  }
  try {
    resetPage()
    await rich(set.title, 22, true)
    y += 8
    await rich(labels.questionCount, 13, false, 0, '#717884')
    y += 20
    const materialNumbers = new Map<string, number>()
    for (const [index, q] of set.questions.entries()) {
      signal.throwIfAborted()
      const material = set.materials.find((m) => m.id === q.materialId)
      if (material && !materialNumbers.has(material.id)) {
        const number = materialNumbers.size + 1
        materialNumbers.set(material.id, number)
        const firstParagraph = material.paragraphs[0]?.map((run) => run.text).join('') || ''
        await ensureSpace(Math.min(PAGE_BOTTOM - 64, 90 + richHeight(firstParagraph)))
        await rich(`${labels.material} ${number}`, 17, true)
        if (material.title) await rich(material.title, 15, true)
        for (const paragraph of material.paragraphs) {
          await rich(paragraph.map((run) => run.text).join(''))
          y += 8
        }
        if (material.table) await table(material.table)
        y += 16
      }
      const questionHeight =
        richHeight(`${index + 1}. ${q.text}`, 16, true) +
        30 +
        (material ? 24 : 0) +
        q.options.reduce(
          (sum, option, i) =>
            sum + richHeight(`${String.fromCharCode(65 + i)}. ${option}`, 15, false, 14) + 4,
          0
        )
      await ensureSpace(Math.min(questionHeight, PAGE_BOTTOM - 64))
      if (material)
        await rich(labels.materialReference(materialNumbers.get(material.id)!), 12, false, 0, '#717884')
      await rich(`${index + 1}. ${q.text}`, 16, true)
      y += 8
      for (const [i, option] of q.options.entries()) {
        await rich(`${String.fromCharCode(65 + i)}. ${option}`, 15, false, 14)
        y += 4
      }
      y += 22
    }
    await finishPage()
    const width = pdf.internal.pageSize.getWidth(),
      height = pdf.internal.pageSize.getHeight()
    for (let i = 1; i <= pages; i++) {
      pdf.setPage(i)
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(9)
      pdf.setTextColor(113, 120, 132)
      pdf.text(`${i} / ${pages}`, width / 2, height - 19, { align: 'center' })
    }
    signal.throwIfAborted()
    return pdf.output('blob')
  } finally {
    assets.forEach((asset) => asset.image.close())
    canvas.width = canvas.height = 0
  }
}

export function savePaperPdf(blob: Blob, title: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = paperPdfFilename(title)
  document.body.append(link)
  link.click()
  link.remove()
  // 延迟释放临时地址，确保 Safari 和移动端浏览器有时间读完 Blob。
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
