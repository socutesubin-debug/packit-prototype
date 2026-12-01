import { toCanvas } from 'html-to-image'
import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Sticker } from '@/components/art/Stickers'
import type { ArtSticker, PlacedSticker, Product, StickerKind, Trip } from '@/lib/types'
import sBowl from '@/assets/stickers/bowl.png'
import sCups from '@/assets/stickers/cups.png'
import sKiriko from '@/assets/stickers/kiriko.png'

/* ───────── 스티커 보관함: 공항 검색대 바구니 + 여행별 스티커 팩 ───────── */

const CITY_EN: Record<string, string> = { 도쿄: 'TOKYO', 오사카: 'OSAKA', 교토: 'KYOTO', 후쿠오카: 'FUKUOKA', 삿포로: 'SAPPORO', 오키나와: 'OKINAWA', 나고야: 'NAGOYA' }

/** 팩 한 장에 들어가는 스티커 하나: 사진 누끼(src) · 코드로 그린 스티커(art) · 기본 그림(kind) */
export type PackSticker = { id: string; kind: StickerKind; src?: string; art?: ArtSticker }
export type Pack = { id: string; title: string; sub: string; items: PackSticker[]; basic?: boolean }

const ph = (id: string, src: string): PackSticker => ({ id, kind: 'packit', src })
const ar = (id: string, art: ArtSticker): PackSticker => ({ id, kind: 'packit', art })

/** 여행 팩: 여행에서 찍은 사진 누끼 스티커 + 그 도시 글자 스티커.
 *  사진은 아직 만들기 기능이 없어 피그마에 있던 여행 사진(기리코 잔·찻잔·그릇)을 누끼 떠서 자리를 채워요. */
function tripItems(t: Trip): PackSticker[] {
  const en = CITY_EN[t.city] ?? t.city
  return [
    ...(t.made ?? []).map((m) => ph(m.id, m.src)),
    ph(`${t.id}-kiriko`, sKiriko),
    ar(`${t.id}-t1`, { t: 'text', text: t.city === '오사카' ? '食い倒れ' : 'また来るね :)', tone: 'cream' }),
    ph(`${t.id}-bowl`, sBowl),
    ar(`${t.id}-price`, { t: 'price', text: '¥580' }),
    ph(`${t.id}-cups`, sCups),
    ar(`${t.id}-label`, { t: 'label', text: en }),
    ar(`${t.id}-ticket`, { t: 'ticket', from: t.city === '오사카' ? 'UMEDA' : 'SHIBUYA', to: t.city === '오사카' ? 'NAMBA' : 'HARAJUKU' }),
    ar(`${t.id}-t2`, { t: 'text', text: `${en} ${t.start.slice(2, 4)}`, tone: 'black' }),
    ar(`${t.id}-t3`, { t: 'text', text: 'good trip, good haul', tone: 'sage' }),
  ]
}
const BASIC: PackSticker[] = [
  ar('b-1', { t: 'text', text: 'packed & ready', tone: 'cream' }),
  ar('b-2', { t: 'label', text: 'TRAVELER' }),
  ar('b-3', { t: 'price', text: '¥100' }),
  ar('b-4', { t: 'text', text: 'FRAGILE', tone: 'red' }),
  ar('b-5', { t: 'ticket', from: 'ICN', to: 'NRT' }),
  ar('b-6', { t: 'text', text: 'see you, Japan', tone: 'sage' }),
  ar('b-7', { t: 'text', text: 'PACKIT', tone: 'black' }),
]

/** 여행마다 한 팩(헤더 = 도시 + 연도) + Packit 기본 팩 */
export function packsOf(trips: Trip[], _products?: Product[]): Pack[] {
  const tripPacks = [...trips].sort((a, b) => b.start.localeCompare(a.start)).map((t) => ({ id: t.id, title: `${CITY_EN[t.city] ?? t.city} ${t.start.slice(0, 4)}`, sub: t.name, items: tripItems(t) }))
  return [...tripPacks, { id: 'packit', title: 'Packit', sub: '기본 스티커', basic: true, items: BASIC }]
}

/* ── 스티커 그리기 (네오 스큐어모피즘: 씰 스티커의 두께감 · 광택 · 부드러운 그림자) ── */
export const STICKER_SHADOW = 'drop-shadow(0 1px 1px rgba(0,0,0,0.10)) drop-shadow(0 4px 6px rgba(0,0,0,0.08))'
export const WHITE_EDGE = 'drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) ' + STICKER_SHADOW
const GLOSS = 'linear-gradient(125deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 22%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 72%, rgba(255,255,255,0.22) 86%, rgba(255,255,255,0) 100%)'

/** 사진 누끼 스티커: 흰 다이컷 테두리는 이미지에 구워 두고, 위에 같은 모양으로 광택을 얹어요 */
function PhotoSticker({ src, className }: { src: string; className?: string }) {
  return (
    <span className={'relative inline-block ' + (className ?? '')} style={{ filter: STICKER_SHADOW }}>
      <img src={src} alt="" draggable={false} className="block h-auto w-full" />
      <span className="sticker-gloss pointer-events-none absolute inset-0" style={{ background: GLOSS, WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }} />
    </span>
  )
}

const TONE = {
  cream: { bg: '#F4EFE3', fg: '#23301F', font: 'Georgia, "Times New Roman", serif' },
  black: { bg: '#1E1E1C', fg: '#F2EFE6', font: 'Georgia, "Times New Roman", serif' },
  sage: { bg: '#BFD0C0', fg: '#1F2A22', font: 'Georgia, "Times New Roman", serif' },
  red: { bg: '#D93A2B', fg: '#FFF6EE', font: 'system-ui, sans-serif' },
}
/** 에폭시(돔) 스티커: 도톰한 두께 · 위쪽 반사광 · 아래쪽 안쪽 그림자 */
function Dome({ children, bg, radius = 10, className, style }: { children: React.ReactNode; bg: string; radius?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <span
      className={'relative inline-flex items-center justify-center ' + (className ?? '')}
      style={{ background: bg, borderRadius: radius, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -2px 3px rgba(0,0,0,0.18), inset 0 0 0 1px rgba(0,0,0,0.06), 0 1px 1px rgba(0,0,0,0.1), 0 4px 8px rgba(0,0,0,0.08)', ...style }}
    >
      {children}
      <span className="pointer-events-none absolute inset-0" style={{ borderRadius: radius, background: 'radial-gradient(120% 70% at 30% 0%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 40%, transparent 60%)' }} />
    </span>
  )
}
function ArtFace({ a, className }: { a: ArtSticker; className?: string }) {
  if (a.t === 'text') {
    const t = TONE[a.tone]
    return (
      <Dome bg={t.bg} className={'px-2 py-1.5 text-center ' + (className ?? '')}>
        <span style={{ color: t.fg, fontFamily: t.font, fontSize: 14, lineHeight: '16px', fontStyle: a.tone === 'sage' ? 'italic' : 'normal', fontWeight: a.tone === 'red' ? 800 : 500, letterSpacing: a.tone === 'red' ? 1 : 0 }}>{a.text}</span>
      </Dome>
    )
  }
  if (a.t === 'price')
    return (
      <span className={'relative inline-grid place-items-center ' + (className ?? '')} style={{ filter: STICKER_SHADOW, aspectRatio: '1' }}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <polygon
            points={Array.from({ length: 28 }, (_, i) => {
              const r = i % 2 ? 40 : 50
              const g = (i / 28) * Math.PI * 2
              return `${50 + r * Math.cos(g)},${50 + r * Math.sin(g)}`
            }).join(' ')}
            fill="#FFE14D"
            stroke="#fff"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
        <span className="relative -rotate-12 font-black tracking-tight" style={{ fontSize: 18, color: '#111' }}>
          {a.text}
        </span>
        <span className="pointer-events-none absolute inset-[12%] rounded-full" style={{ background: 'radial-gradient(80% 60% at 30% 20%, rgba(255,255,255,0.55), transparent 60%)' }} />
      </span>
    )
  if (a.t === 'label')
    return (
      <span className={'relative inline-flex flex-col overflow-hidden rounded-[8px] bg-white ' + (className ?? '')} style={{ boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06), 0 1px 1px rgba(0,0,0,0.1), 0 4px 8px rgba(0,0,0,0.08)' }}>
        <span className="flex flex-col items-center bg-[#D7261E] px-3 pt-1 pb-0.5 text-white">
          <span className="text-[12px] leading-[14px] font-black">HELLO</span>
          <span className="text-[6px] leading-[8px]">my trip is</span>
        </span>
        <span className="grid h-7 place-items-center px-3 text-[14px] font-semibold" style={{ fontFamily: '"Comic Sans MS", "Segoe Print", cursive', color: '#1B3FA0' }}>
          {a.text}
        </span>
        <span className="h-1.5 bg-[#D7261E]" />
        <span className="pointer-events-none absolute inset-0" style={{ background: GLOSS }} />
      </span>
    )
  return (
    <span className={'relative inline-flex items-stretch overflow-hidden rounded-[6px] ' + (className ?? '')} style={{ background: '#F6F1E4', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06), 0 1px 1px rgba(0,0,0,0.1), 0 4px 8px rgba(0,0,0,0.08)' }}>
      <span className="w-2 bg-[#2E8B57]" />
      <span className="flex flex-col justify-center px-2 py-1.5">
        <span className="text-[6px] leading-[8px] tracking-wider" style={{ color: '#6B6B60' }}>
          TICKET · 乗車券
        </span>
        <span className="text-[12px] leading-[14px] font-bold" style={{ color: '#222' }}>
          {a.from}
        </span>
        <span className="text-[8px] leading-[10px]" style={{ color: '#6B6B60' }}>
          → {a.to}
        </span>
      </span>
      <span className="border-l border-dashed border-black/20 px-1.5 py-1 text-[10px] font-bold [writing-mode:vertical-rl]" style={{ color: '#2E8B57' }}>
        ¥190
      </span>
      <span className="pointer-events-none absolute inset-0" style={{ background: GLOSS }} />
    </span>
  )
}

/** 스티커 한 장 그리기 (사진 · 코드 스티커 · 기본 그림) */
export function StickerFace({ s, className }: { s: Pick<PlacedSticker, 'kind' | 'src' | 'art'>; className?: string }) {
  if (s.src) return <PhotoSticker src={s.src} className={className} />
  if (s.art) return <ArtFace a={s.art} className={s.art.t === 'price' ? 'w-[72px]' : ''} />
  return <Sticker kind={s.kind} color className={className} />
}

/** 탭·호버하면 살짝 들리고 흔들리는 스티커 (물리적 마이크로 인터랙션) */
export function TactileSticker({ children, rot = 0, onTap, label, disabled }: { children: React.ReactNode; rot?: number; onTap?: () => void; label: string; disabled?: boolean }) {
  return (
    <motion.button
      aria-label={label}
      onClick={onTap}
      disabled={disabled}
      style={{ rotate: rot }}
      whileHover={{ y: -4, scale: 1.04, rotate: [rot, rot - 3, rot + 2, rot], filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.10))', transition: { rotate: { duration: 0.5 }, default: { type: 'spring', stiffness: 400, damping: 20 } } }}
      whileTap={{ y: -6, scale: 1.08, rotate: rot * 0.3, filter: 'drop-shadow(0 12px 14px rgba(0,0,0,0.12))' }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className="grid place-items-center"
    >
      {children}
    </motion.button>
  )
}

/** 공항 검색대 바구니 (위에서 내려다본 회색 플라스틱 통) */
export function SecurityBin({ w, h, children, className }: { w: number; h: number; children?: React.ReactNode; className?: string }) {
  const r = Math.round((Math.min(w, h) * 0.12) / 2) * 2
  const rim = Math.max(4, Math.round((Math.min(w, h) * 0.06) / 2) * 2)
  return (
    <span className={'relative block ' + (className ?? '')} style={{ width: w, height: h }}>
      {/* 테두리(윗면) */}
      <span className="absolute inset-0" style={{ borderRadius: r, background: 'linear-gradient(160deg,#A3A7AC 0%,#8B9095 100%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.12)' }} />
      {/* 안쪽 벽 + 바닥 */}
      <span
        className="absolute overflow-hidden"
        style={{ inset: rim, borderRadius: r - rim / 2, background: '#B3B7BB', boxShadow: `inset 0 ${rim}px ${rim * 1.5}px rgba(60,64,70,0.35), inset 0 -${rim / 2}px ${rim}px rgba(255,255,255,0.25), inset ${rim / 2}px 0 ${rim}px rgba(60,64,70,0.18), inset -${rim / 2}px 0 ${rim}px rgba(60,64,70,0.18)` }}
      >
        {/* 바닥 홈(공항 바구니 특유의 줄) */}
        <span className="absolute inset-[14%] rounded-[6px] opacity-60" style={{ background: 'repeating-linear-gradient(90deg, transparent 0 18%, rgba(0,0,0,0.06) 18% 19%, transparent 19% 20%)' }} />
        {children}
      </span>
    </span>
  )
}

/** 정사각 매트 회색 트레이 (위에서 내려다본 모습): 두꺼운 테두리 → 안쪽 벽 그림자 → 바닥 홈 */
export function SquareTray({ size, children, over, className }: { size: number; children?: React.ReactNode; /** 바닥에 놓이지만 잘리지 않아야 하는 것(날아가는 팩) */ over?: React.ReactNode; className?: string }) {
  const r = Math.round((size * 0.2) / 2) * 2
  const rim = Math.max(6, Math.round((size * 0.1) / 2) * 2)
  return (
    <span className={'relative block ' + (className ?? '')} style={{ width: size, height: size }}>
      {/* 테두리 윗면: 매트 회색, 위쪽이 살짝 밝게 */}
      <span className="absolute inset-0" style={{ borderRadius: r, background: 'linear-gradient(170deg,#A9ACB0 0%,#93979B 100%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(0,0,0,0.12)' }} />
      {/* 안쪽 벽 + 바닥: 벽이 바닥에 드리우는 은은한 그림자 */}
      <span
        className="absolute overflow-hidden"
        style={{
          inset: rim,
          borderRadius: r - rim / 2,
          background: '#B7BABD',
          boxShadow: `inset 0 ${rim * 0.6}px ${rim}px rgba(60,64,70,0.32), inset 0 -${rim * 0.3}px ${rim * 0.6}px rgba(255,255,255,0.22), inset ${rim * 0.3}px 0 ${rim * 0.8}px rgba(60,64,70,0.14), inset -${rim * 0.3}px 0 ${rim * 0.8}px rgba(60,64,70,0.14)`,
        }}
      >
        {/* 바닥 홈 */}
        <span className="absolute inset-[10%] opacity-60" style={{ borderRadius: 4, background: 'repeating-linear-gradient(90deg, transparent 0 14%, rgba(0,0,0,0.07) 14% 15%, transparent 15% 16.6%)' }} />
        {children}
      </span>
      {over}
    </span>
  )
}

/** 흰 헤더 + 투명 비닐 스티커 팩 */
export function PackBag({ pack, w, sealed = true, className, style }: { pack: Pack; w: number; sealed?: boolean; className?: string; style?: React.CSSProperties }) {
  const h = Math.round((w * 1.32) / 2) * 2
  const head = Math.round((w * 0.34) / 2) * 2
  const small = w < 120
  return (
    <span className={'relative block ' + (className ?? '')} style={{ width: w, height: h, ...style }}>
      {/* 비닐 몸통 */}
      <span className="absolute inset-x-0 bottom-0 overflow-hidden rounded-b-[4px]" style={{ top: head - 2, background: 'linear-gradient(160deg,rgba(255,255,255,0.92) 0%,rgba(244,244,246,0.86) 100%)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.08)' }}>
        <span className="absolute inset-0 grid grid-cols-3 content-start gap-[6%] p-[10%]">
          {/* 사진 스티커를 먼저 보여 주고, 글자·라벨만 있는 팩(Packit 기본 팩)은 줄여서 보여 줘요 */}
          {[...pack.items]
            .sort((a, b) => Number(!!b.src) - Number(!!a.src))
            .slice(0, 6)
            .map((it, i) => (
              <span key={it.id} className="relative grid aspect-square place-items-center" style={{ rotate: `${(i % 2 ? 1 : -1) * (4 + (i % 3) * 3)}deg` }}>
                {it.art ? (
                  <span className="absolute top-1/2 left-1/2 grid w-[96px] place-items-center" style={{ transform: `translate(-50%,-50%) scale(${(w * 0.26) / 96})` }}>
                    <StickerFace s={it} />
                  </span>
                ) : (
                  <StickerFace s={it} className="max-h-full w-full" />
                )}
              </span>
            ))}
        </span>
        {/* 비닐 반사 */}
        <span className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.7) 42%, transparent 52%, transparent 70%, rgba(255,255,255,0.45) 76%, transparent 82%)' }} />
        {!sealed && <span className="absolute inset-x-0 top-0 h-px bg-black/10" />}
      </span>
      {/* 흰 헤더 카드 */}
      <span className="absolute inset-x-0 top-0 flex flex-col justify-between bg-white px-[8%] py-[6%]" style={{ height: head, borderRadius: 4, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)' }}>
        <span className="absolute top-[14%] left-1/2 h-[14%] w-[22%] -translate-x-1/2 rounded-full" style={{ background: '#EDEDEF', boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.12)' }} />
        {w < 60 ? (
          /* 아이콘 크기에서는 글자 대신 작은 바코드만 (글자가 잘려 보이지 않게) */
          <span className="mt-auto ml-auto h-[30%] w-[40%]" style={{ background: 'repeating-linear-gradient(90deg,#222 0 1px,transparent 1px 2px,#222 2px 2.6px,transparent 2.6px 4px)' }} />
        ) : (
          <span className="mt-auto truncate leading-none font-bold tracking-tight" style={{ fontSize: small ? 10 : Math.round(w / 9 / 2) * 2, color: '#111' }}>
            {pack.title}
          </span>
        )}
        {!small && (
          <span className="mt-1 truncate leading-none" style={{ fontSize: 10, color: '#737370' }}>
            {pack.items.length} stickers
          </span>
        )}
      </span>
    </span>
  )
}

/** 같은 그림의 스티커는 같은 텍스처를 써요 */
export const faceKey = (s: Pick<PlacedSticker, 'kind' | 'src' | 'art'>) => s.src ?? (s.art ? JSON.stringify(s.art) : `k:${s.kind}`)

/** 3D 캐리어에 붙일 스티커 그림을 캔버스로 떠 와요 (화면 밖에 그린 뒤 html-to-image로 캡처) */
export function StickerTextures({ faces, onReady }: { faces: Pick<PlacedSticker, 'kind' | 'src' | 'art'>[]; onReady: (m: Map<string, HTMLCanvasElement>) => void }) {
  const root = useRef<HTMLDivElement>(null)
  const done = useRef(new Map<string, HTMLCanvasElement>())
  const uniq = [...new Map(faces.map((f) => [faceKey(f), f])).entries()]
  const sig = uniq.map(([k]) => k).join('|')
  useEffect(() => {
    let alive = true
    ;(async () => {
      await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 800))])
      const nodes = root.current ? ([...root.current.children] as HTMLElement[]) : []
      let changed = false
      await Promise.all(
        nodes.map(async (n) => {
          const k = n.dataset.key!
          if (done.current.has(k)) return
          try {
            let c: HTMLCanvasElement
            const src = n.dataset.src
            if (src) {
              // 사진 스티커: 흰 테두리가 구워진 PNG를 그대로 캔버스에
              const im = new Image()
              im.src = src
              await im.decode()
              c = document.createElement('canvas')
              c.width = im.naturalWidth
              c.height = im.naturalHeight
              c.getContext('2d')!.drawImage(im, 0, 0)
            } else if (n.dataset.art) {
              c = drawArt(JSON.parse(n.dataset.art) as ArtSticker)
            } else {
              c = await Promise.race([toCanvas(n, { pixelRatio: 4, skipFonts: true }), new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 6000))])
            }
            done.current.set(k, c)
            changed = true
          } catch (err) {
            void err // 캡처 실패한 스티커는 건너뛰어요
          }
        }),
      )
      if (alive && changed) onReady(new Map(done.current))
    })()
    return () => {
      alive = false
    }
  }, [sig])
  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed top-0 -left-[2000px] flex flex-col gap-4 [&_*]:![filter:none] [&_.sticker-gloss]:hidden">
      {uniq.map(([k, f]) => (
        <div key={k} data-key={k} data-src={f.src} data-art={f.art ? JSON.stringify(f.art) : undefined} className="inline-block w-fit p-1">
          <StickerFace s={f} className="w-[120px]" />
        </div>
      ))}
    </div>
  )
}

/* ── 3D용 스티커 그림: 캔버스에 직접 그려요 (글꼴이 깨지지 않게) ── */
const PX = 4
function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}
function sheet(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w * PX
  c.height = h * PX
  const g = c.getContext('2d')!
  g.scale(PX, PX)
  return { c, g }
}
const SANS = '"Noto Sans KR", system-ui, sans-serif'
const SERIF = 'Georgia, "Times New Roman", serif'
function gloss(g: CanvasRenderingContext2D, w: number, h: number) {
  const lg = g.createLinearGradient(0, 0, w, h)
  lg.addColorStop(0, 'rgba(255,255,255,0.5)')
  lg.addColorStop(0.3, 'rgba(255,255,255,0.08)')
  lg.addColorStop(0.45, 'rgba(255,255,255,0)')
  g.fillStyle = lg
  g.fill()
}
export function drawArt(a: ArtSticker): HTMLCanvasElement {
  if (a.t === 'text') {
    const t = TONE[a.tone]
    const font = `${a.tone === 'sage' ? 'italic ' : ''}${a.tone === 'red' ? 800 : 500} 15px ${a.tone === 'red' ? SANS : SERIF}`
    const m = document.createElement('canvas').getContext('2d')!
    m.font = font
    const lines = a.text.length > 14 && a.text.includes(' ') ? [a.text.slice(0, a.text.lastIndexOf(' ', 14)), a.text.slice(a.text.lastIndexOf(' ', 14) + 1)] : [a.text]
    const tw = Math.max(...lines.map((l) => m.measureText(l).width))
    const w = Math.ceil(tw + 22)
    const h = 14 + lines.length * 18
    const { c, g } = sheet(w + 4, h + 4)
    g.translate(2, 2)
    rr(g, 0, 0, w, h, 10)
    g.fillStyle = t.bg
    g.fill()
    const sh = g.createLinearGradient(0, h - 8, 0, h)
    sh.addColorStop(0, 'rgba(0,0,0,0)')
    sh.addColorStop(1, 'rgba(0,0,0,0.14)')
    g.fillStyle = sh
    g.fill()
    g.fillStyle = t.fg
    g.font = font
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    lines.forEach((l, i) => g.fillText(l, w / 2, 7 + 9 + i * 18))
    rr(g, 0, 0, w, h, 10)
    gloss(g, w, h)
    g.strokeStyle = 'rgba(0,0,0,0.08)'
    g.stroke()
    return c
  }
  if (a.t === 'price') {
    const { c, g } = sheet(84, 84)
    g.translate(42, 42)
    g.beginPath()
    for (let i = 0; i < 28; i++) {
      const r = i % 2 ? 32 : 40
      const q = (i / 28) * Math.PI * 2
      g[i ? 'lineTo' : 'moveTo'](r * Math.cos(q), r * Math.sin(q))
    }
    g.closePath()
    g.lineJoin = 'round'
    g.lineWidth = 5
    g.strokeStyle = '#fff'
    g.stroke()
    g.fillStyle = '#FFE14D'
    g.fill()
    g.save()
    g.rotate(-0.2)
    g.fillStyle = '#111'
    g.font = `900 19px ${SANS}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(a.text, 0, 1)
    g.restore()
    const rg = g.createRadialGradient(-12, -14, 2, -6, -6, 34)
    rg.addColorStop(0, 'rgba(255,255,255,0.5)')
    rg.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = rg
    g.beginPath()
    g.arc(0, 0, 30, 0, Math.PI * 2)
    g.fill()
    return c
  }
  if (a.t === 'label') {
    const w = 96
    const h = 64
    const { c, g } = sheet(w + 4, h + 4)
    g.translate(2, 2)
    rr(g, 0, 0, w, h, 8)
    g.fillStyle = '#fff'
    g.fill()
    g.save()
    g.clip()
    g.fillStyle = '#D7261E'
    g.fillRect(0, 0, w, 24)
    g.fillRect(0, h - 7, w, 7)
    g.restore()
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = `900 13px ${SANS}`
    g.fillText('HELLO', w / 2, 14)
    g.font = `400 6px ${SANS}`
    g.fillText('my trip is', w / 2, 21)
    g.fillStyle = '#1B3FA0'
    g.font = `700 15px ${SANS}`
    g.textBaseline = 'middle'
    g.fillText(a.text, w / 2, 41)
    rr(g, 0, 0, w, h, 8)
    gloss(g, w, h)
    g.strokeStyle = 'rgba(0,0,0,0.08)'
    g.stroke()
    return c
  }
  const w = 124
  const h = 52
  const { c, g } = sheet(w + 4, h + 4)
  g.translate(2, 2)
  rr(g, 0, 0, w, h, 6)
  g.fillStyle = '#F6F1E4'
  g.fill()
  g.save()
  g.clip()
  g.fillStyle = '#2E8B57'
  g.fillRect(0, 0, 8, h)
  g.restore()
  g.fillStyle = '#6B6B60'
  g.font = `400 6px ${SANS}`
  g.fillText('TICKET · 乗車券', 16, 13)
  g.fillStyle = '#222'
  g.font = `700 13px ${SANS}`
  g.fillText(a.from, 16, 29)
  g.fillStyle = '#6B6B60'
  g.font = `400 9px ${SANS}`
  g.fillText(`→ ${a.to}`, 16, 42)
  g.setLineDash([3, 3])
  g.strokeStyle = 'rgba(0,0,0,0.2)'
  g.beginPath()
  g.moveTo(w - 24, 4)
  g.lineTo(w - 24, h - 4)
  g.stroke()
  g.setLineDash([])
  g.save()
  g.translate(w - 12, h / 2)
  g.rotate(Math.PI / 2)
  g.fillStyle = '#2E8B57'
  g.font = `700 10px ${SANS}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText('¥190', 0, 0)
  g.restore()
  rr(g, 0, 0, w, h, 6)
  gloss(g, w, h)
  g.strokeStyle = 'rgba(0,0,0,0.08)'
  g.stroke()
  return c
}
