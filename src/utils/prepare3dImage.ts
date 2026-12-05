// Fit the subject without cropping, padding extreme aspect ratios for Seed3D.
export function image3dSize(width: number, height: number) {
  let w = width, h = height
  if (w / h < .4) w = h * .4
  if (w / h > 2.5) h = w / 2.5
  const scale = Math.min(1, 2048 / Math.max(w, h))
  w *= scale; h *= scale
  const up = Math.max(1, 300 / Math.min(w, h))
  return { width: Math.ceil(w * up), height: Math.ceil(h * up) }
}
export async function prepare3dImage(file: File): Promise<string> {
  const source = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = source
    await image.decode()
    const size = image3dSize(image.naturalWidth, image.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = size.width; canvas.height = size.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('IMAGE_PROCESSING')
    context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height)
    const scale = Math.min(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight)
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale
    context.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h)
    for (const quality of [.92, .8, .65, .45]) {
      const data = canvas.toDataURL('image/jpeg', quality)
      if (data.length <= 2700000) return data
    }
    throw new Error('IMAGE_PROCESSING')
  } finally { URL.revokeObjectURL(source) }
}
