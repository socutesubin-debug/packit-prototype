/**
 * 사진 → 스티커: 브라우저 안에서 배경을 지우고(누끼), 흰 다이컷 테두리를 붙여요.
 * 누끼 모델은 public/bgdata 에 함께 올려 두고 처음 한 번 내려받아요(약 55MB).
 */
export type MadeSticker = { src: string; date: string | null }

let lib: Promise<typeof import('@imgly/background-removal')> | null = null
const load = () => (lib ??= import('@imgly/background-removal'))

/** 사진 찍은 날짜(EXIF) → 'YYYY-MM-DD'. 없으면 null */
async function shotDate(file: File): Promise<string | null> {
  try {
    const { parse } = await import('exifr')
    const x = await parse(file, ['DateTimeOriginal', 'CreateDate'])
    const d: Date | undefined = x?.DateTimeOriginal ?? x?.CreateDate
    if (!d || isNaN(+d)) return null
    const p = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
  } catch {
    return null
  }
}

/** 누끼 결과에 흰 테두리 + 여백을 붙이고, 물건 크기에 맞게 잘라요 */
async function dieCut(blob: Blob): Promise<string> {
  const bmp = await createImageBitmap(blob)
  // 물건이 있는 영역 찾기
  const probe = document.createElement('canvas')
  probe.width = bmp.width
  probe.height = bmp.height
  const pc = probe.getContext('2d', { willReadFrequently: true })!
  pc.drawImage(bmp, 0, 0)
  const { data } = pc.getImageData(0, 0, bmp.width, bmp.height)
  let x0 = bmp.width,
    y0 = bmp.height,
    x1 = 0,
    y1 = 0
  for (let y = 0; y < bmp.height; y += 2)
    for (let x = 0; x < bmp.width; x += 2)
      if (data[(y * bmp.width + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x
        if (y < y0) y0 = y
        if (x > x1) x1 = x
        if (y > y1) y1 = y
      }
  if (x1 <= x0 || y1 <= y0) throw new Error('물건을 찾지 못했어요')
  const w = x1 - x0,
    h = y1 - y0
  const s = Math.min(1, 480 / Math.max(w, h))
  const cw = Math.round(w * s),
    ch = Math.round(h * s)
  const edge = Math.max(6, Math.round(Math.max(cw, ch) * 0.03))
  const pad = edge + 4
  // 물건만 잘라 둔 캔버스
  const cut = document.createElement('canvas')
  cut.width = cw
  cut.height = ch
  cut.getContext('2d')!.drawImage(bmp, x0, y0, w, h, 0, 0, cw, ch)
  // 흰 테두리: 같은 모양을 둥글게 돌려 찍은 뒤 흰색으로 채우기
  const out = document.createElement('canvas')
  out.width = cw + pad * 2
  out.height = ch + pad * 2
  const o = out.getContext('2d')!
  for (let a = 0; a < 360; a += 12) o.drawImage(cut, pad + Math.cos((a * Math.PI) / 180) * edge, pad + Math.sin((a * Math.PI) / 180) * edge)
  o.globalCompositeOperation = 'source-in'
  o.fillStyle = '#ffffff'
  o.fillRect(0, 0, out.width, out.height)
  o.globalCompositeOperation = 'source-over'
  o.drawImage(cut, pad, pad)
  return out.toDataURL('image/png')
}

/** 사진 한 장 → 스티커. onProgress 는 처음 모델을 내려받는 동안 0~1 */
export async function makeSticker(file: File, onProgress?: (p: number) => void): Promise<MadeSticker> {
  const [{ removeBackground }, date] = await Promise.all([load(), shotDate(file)])
  const blob = await removeBackground(file, {
    publicPath: new URL('bgdata/', location.href).href,
    model: 'small',
    output: { format: 'image/png' },
    progress: (key: string, cur: number, total: number) => {
      if (key.startsWith('fetch') && total) onProgress?.(cur / total)
    },
  })
  return { src: await dieCut(blob), date }
}
