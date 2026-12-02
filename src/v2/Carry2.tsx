import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { ArrowDownUp, Camera, List, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Sticker } from '@/components/art/Stickers'
import { SUITCASE_COLORS } from '@/lib/data'
import { useApp } from '@/lib/store'
import type { Product, Review, StickerKind, Trip } from '@/lib/types'
import { cn, shortRange, uid } from '@/lib/utils'
import { MOOD, MoodIcon } from './Product2'
import type { Suitcase3DHandle } from './Suitcase3D'
import { FreeInside, InsideHint, RateChips, RateQueue, type CardVer, type FloatVer } from './CarryInside'
import { packsOf, PackBag, SecurityBin, StickerFace, StickerTextures, faceKey, TactileSticker, type Pack, type PackSticker } from './StickerPack'
import { BackButton, C, IconBtn, PointBadge, Price, ProductImg, Screen, wonStr, yenStr, MOTION, CenterCard, SegTabs } from './ui'

const tintOf = (hex: string) => SUITCASE_COLORS.find((c) => c.value.toLowerCase() === hex.toLowerCase())?.tint ?? null

/* ───────── 나의 캐리어 ───────── */
export function Carry2() {
  const { trips, products, open } = useApp()
  // 위아래 전환 아이콘 하나: 기본은 최신(출발일 늦은) 순, 누르면 오래된 순
  const [newest, setNewest] = useState(true)
  const [shots, setShots] = useState<Record<string, string>>({})
  const list = [...trips].sort((a, b) => (newest ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)))
  return (
    <Screen>
      <header className="flex h-[78px] items-center justify-between px-5 pt-3">
        <h1 className="t-title" style={{ fontWeight: 500 }}>
          여행 마다 쌓이는
          <br />
          <b className="font-bold">나의 캐리어</b>
        </h1>
        <PointBadge />
      </header>
      {/* 개수 + 순서 바꾸기 아이콘 */}
      <div className="mt-4 flex h-10 items-center justify-between px-5">
        <span className="t-label tabular" style={{ color: C.ter }}>
          여행 {trips.length}개
        </span>
        <IconBtn label={newest ? '오래된 순으로 보기' : '최신 순으로 보기'} onClick={() => setNewest((v) => !v)} className="-mr-3">
          <ArrowDownUp className="size-5" strokeWidth={1.6} style={{ color: C.sub, transform: newest ? 'none' : 'scaleY(-1)', transition: 'transform 250ms' }} />
        </IconBtn>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-4 px-5">
        {list.map((t) => {
          const bought = products.filter((p) => p.tripId === t.id && p.purchased).length
          return (
            <li key={t.id}>
              <button onClick={() => open({ type: 'carry', tripId: t.id })} className="flex h-[316px] w-full flex-col items-center rounded-xl bg-white px-2 pt-4 pb-4 text-center">
                <span className="t-body-m w-full truncate font-semibold">{t.name}</span>
                <span className="t-label mt-1 tabular" style={{ color: C.ter }}>
                  {shortRange(t.start, t.end)}
                </span>
                {/* 꾸미기 화면의 3D 캐리어를 같은 각도로 찍은 사진 (다가오는 여행은 스티커 없이) */}
                <span className="relative mt-2 grid h-[216px] w-full place-items-center">
                  <AnimatePresence initial={false}>
                    {shots[t.id] ? (
                      <motion.img key={shots[t.id]} src={shots[t.id]} alt={`${t.name} 캐리어`} className="absolute inset-0 size-full object-contain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.enter} />
                    ) : (
                      <motion.span key="ph" className="h-[184px] w-[112px] rounded-[18px]" style={{ background: C.bg }} exit={{ opacity: 0 }} />
                    )}
                  </AnimatePresence>
                </span>
                <span className="t-cap mt-auto" style={{ color: C.ter }}>
                  구매 {bought}개
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <CarrierShots trips={trips} onShots={setShots} />
    </Screen>
  )
}

/** 목록 카드 사진 만들기: 화면 밖의 3D 캐리어 하나로 여행마다 차례로 찍어요. 스티커가 바뀌면 그 여행만 다시 찍어요 */
const isUpcoming = (t: Trip) => t.end >= new Date().toISOString().slice(0, 10)
export function CarrierShots({ trips, onShots, withStickers }: { trips: Trip[]; onShots: (m: Record<string, string>) => void; /** 다가오는 여행도 스티커를 붙인 채로 찍기 (내부 문 열기용) */ withStickers?: boolean }) {
  const cam = useRef<Suitcase3DHandle>(null)
  const [tex, setTex] = useState<Map<string, HTMLCanvasElement>>(new Map())
  const done = useRef<Record<string, string>>({})
  const sigs = useRef<Record<string, string>>({})
  const faces = trips.filter((t) => !(!withStickers && isUpcoming(t))).flatMap((t) => t.stickers)
  const key = trips.map((t) => t.id + t.suitcase.color + (!withStickers && isUpcoming(t) ? '' : JSON.stringify(t.stickers))).join('|') + tex.size
  useEffect(() => {
    let stop = false
    const run = async () => {
      for (let i = 0; i < 40 && !cam.current; i++) await new Promise((r) => setTimeout(r, 100))
      let changed = false
      for (const t of trips) {
        if (stop || !cam.current) return
        const st = !withStickers && isUpcoming(t) ? [] : t.stickers
        if (st.some((s) => !tex.has(faceKey(s)))) continue // 스티커 그림이 준비되면 다시 찍어요
        const sig = t.suitcase.color + JSON.stringify(st)
        if (sigs.current[t.id] === sig) continue
        const url = cam.current.shot(t.suitcase.color, st, tex)
        if (url) {
          done.current = { ...done.current, [t.id]: url }
          sigs.current[t.id] = sig
          changed = true
        }
        await new Promise((r) => setTimeout(r, 0))
      }
      if (changed && !stop) onShots(done.current)
    }
    run()
    return () => {
      stop = true
    }
  }, [key])
  return (
    <>
      <StickerTextures faces={faces} onReady={setTex} />
      <div aria-hidden className="pointer-events-none fixed top-0 -left-[3000px] h-[432px] w-[300px]">
        <Suspense fallback={null}>
          <Suitcase3D ref={cam} mode="shot" color="#ffffff" stickers={[]} textures={tex} faceKey={faceKey} className="size-full" />
        </Suspense>
      </div>
    </>
  )
}

const Suitcase3D = lazy(() => import('./Suitcase3D').then((m) => ({ default: m.Suitcase3D })))

/* ───────── 캐리어 꾸미기 (겉면 · 내부) ───────── */
const SHEET_STICKERS: StickerKind[] = ['tokyo', 'tower', 'osaka', 'fuji', 'onigiri', 'sakura', 'packit', 'ticket', 'cat']

export function CarryDetail2({ tripId, packId, z }: { tripId: string; packId?: string; z: number }) {
  const { trips, close, notify } = useApp()
  const t = trips.find((x) => x.id === tripId)
  const [side, setSide] = useState<'out' | 'in'>('out')
  if (!t) return null
  return (
    <motion.div className="pk fixed inset-0 overflow-hidden" style={{ zIndex: z, background: C.bg }} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={MOTION.page}>
      <div className="relative mx-auto flex h-dvh w-full max-w-[480px] flex-col pt-[env(safe-area-inset-top)]">
        <header className="flex h-[60px] shrink-0 items-center justify-between px-5 pt-2">
          <BackButton onClick={close} />
          <div className="text-center">
            <p className="t-title" style={{ fontWeight: 600 }}>
              캐리어 꾸미기
            </p>
            <p className="t-cap" style={{ color: C.ter }}>
              {t.name} | {shortRange(t.start, t.end)}
            </p>
          </div>
          <IconBtn label="사진으로 저장" onClick={() => notify('캐리어 사진을 앨범에 저장했어요')} className="-mr-2">
            <Camera className="size-6" strokeWidth={1.6} />
          </IconBtn>
        </header>
        <div className="mt-4 flex justify-center">
          <SegTabs
            label="캐리어 면"
            items={[
              { v: 'out', label: '겉면' },
              { v: 'in', label: '내부' },
            ]}
            value={side}
            onChange={setSide}
          />
        </div>
        {side === 'out' ? <Outside tripId={t.id} packId={packId} /> : <Inside tripId={t.id} />}
      </div>
    </motion.div>
  )
}

/** 스티커가 들릴 때(Peel Elevation): 1.08배 · 4도 기울기 · 아래로 깊게 퍼지는 그림자 */
const PEEL = { scale: 1.08, rotate: 4, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.08)) drop-shadow(0 18px 24px rgba(0,0,0,0.08))' }

function Outside({ tripId, packId }: { tripId: string; packId?: string }) {
  const { trips, products, updateTrip } = useApp()
  const t = trips.find((x) => x.id === tripId)!
  /* 보관함에서 다른 팩의 스티커를 붙이러 왔으면 그 팩을 열어 둬요 */
  const all = packsOf(trips, products)
  const mine = all.find((p) => p.id === (packId ?? t.id)) ?? all.find((p) => p.id === t.id)!
  const suit = useRef<Suitcase3DHandle>(null)
  const [tex, setTex] = useState<Map<string, HTMLCanvasElement>>(new Map())
  const place = (it: PackSticker, h: { p3?: number[]; x: number; y: number }) => updateTrip(t.id, { stickers: [...t.stickers, { id: uid(), kind: it.kind, src: it.src, art: it.art, from: it.id, p3: h.p3, x: h.x, y: h.y, rot: Math.round(Math.random() * 16 - 8) }] })
  /** 손가락을 뗀 곳이 캐리어 표면이면, 그 자리 굴곡을 따라 붙여요 */
  const dropAt = (cx: number, cy: number, it: PackSticker) => {
    const h = suit.current?.hit(cx, cy)
    if (!h) return false
    place(it, h)
    return true
  }
  const used = new Set(t.stickers.map((s) => s.from).filter(Boolean) as string[])
  return (
    <>
      <div className="relative flex-1">
        <Suspense fallback={null}>
          <Suitcase3D
            ref={suit}
            color={t.suitcase.color}
            stickers={t.stickers}
            textures={tex}
            faceKey={faceKey}
            onRemove={(id: string) => updateTrip(t.id, { stickers: t.stickers.filter((x) => x.id !== id) })}
            onMoveSticker={(id: string, h: { p3: number[]; x: number; y: number }) => updateTrip(t.id, { stickers: t.stickers.map((x) => (x.id === id ? { ...x, p3: h.p3, x: h.x, y: h.y } : x)) })}
            className="absolute inset-x-0 top-0 h-[640px]"
          />
        </Suspense>
      </div>
      <StickerTextures faces={[...t.stickers, ...mine.items]} onReady={setTex} />
      <PackDrawer pack={mine} startHalf={!!packId} used={used} dropAt={dropAt} onTapPlace={(it) => place(it, { x: 50, y: 46 })} />
    </>
  )
}

/** 스티커 바텀시트 = 스티커 팩(대지). 상태: peek(헤더만) ↔ half(대지 전체) ↔ hidden(스티커를 들고 캔버스로 갈 때 아래로 비켜남)
 *  - 처음 한 번은 맨 위 걸이 띠를 뜯어서 열어요
 *  - 스티커를 끌어 캐리어 위에 놓으면 그 자리에 붙고, 대지의 원래 자리에는 연한 칼선만 남아요 */
const SHEET_H = 520
const PEEK = 112
type SheetState = 'peek' | 'half' | 'hidden'
const PACK_SPOTS = [
  { x: 8, y: 4, r: -6 },
  { x: 38, y: 2, r: 4 },
  { x: 68, y: 6, r: -3 },
  { x: 6, y: 36, r: 8 },
  { x: 37, y: 34, r: -10 },
  { x: 68, y: 38, r: 6 },
  { x: 10, y: 66, r: -4 },
  { x: 40, y: 68, r: 10 },
  { x: 70, y: 68, r: -8 },
]
type Ghost = { it: PackSticker; x: number; y: number; ox: number; oy: number; w: number; h: number; rot: number; back?: boolean; home: { x: number; y: number } }

function PackDrawer({ pack, startHalf, used, dropAt, onTapPlace }: { pack: Pack; startHalf?: boolean; used: Set<string>; dropAt: (cx: number, cy: number, it: PackSticker) => boolean; onTapPlace: (it: PackSticker) => void }) {
  const [state, setState] = useState<SheetState>(startHalf ? 'half' : 'peek')
  const [ghost, setGhost] = useState<Ghost | null>(null)
  const layer = useRef<HTMLDivElement>(null)
  const drag = useDragControls()
  const onHead = () => setState(state !== 'half' ? 'half' : 'peek')

  /** 대지에서 스티커 집기 → 일정 거리 이상 움직이면 '떼어 들기' 시작 */
  const pick = (e: React.PointerEvent, it: PackSticker, rot: number) => {
    if (state !== 'half') return setState('half')
    const el = e.currentTarget as HTMLElement
    const r = el.getBoundingClientRect()
    const L = layer.current!.getBoundingClientRect()
    const sx = e.clientX
    const sy = e.clientY
    let started = false
    const toLayer = (cx: number, cy: number) => ({ x: cx - L.left, y: cy - L.top })
    const onMove = (ev: PointerEvent) => {
      if (!started && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return
      if (!started) {
        started = true
        setState('hidden')
      }
      const p = toLayer(ev.clientX, ev.clientY)
      setGhost({ it, x: p.x, y: p.y, ox: sx - r.left - r.width / 2, oy: sy - r.top - r.height / 2, w: r.width, h: r.height, rot, home: toLayer(r.left + r.width / 2, r.top + r.height / 2) })
    }
    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      if (!started) return onTapPlace(it) // 그냥 누르면 캐리어 가운데에 붙어요
      const ok = dropAt(ev.clientX - 0, ev.clientY - 0, it)
      if (ok) {
        setGhost(null)
        setState('half')
      } else {
        setState('half')
        setGhost((g) => (g ? { ...g, back: true } : g))
        setTimeout(() => setGhost(null), 320)
      }
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const y = state === 'half' ? 0 : state === 'peek' ? SHEET_H - PEEK : SHEET_H - 56
  return (
    <>
      <AnimatePresence>{state === 'half' && !ghost && <motion.button aria-label="스티커 팩 내리기" className="absolute inset-0 z-10" onClick={() => setState('peek')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ background: 'rgba(0,0,0,0.06)' }} />}</AnimatePresence>
      <motion.div
        className="absolute inset-x-0 bottom-0 z-20"
        style={{ height: SHEET_H }}
        initial={false}
        animate={{ y, opacity: state === 'hidden' ? 0.55 : 1 }}
        transition={MOTION.enter}
        drag="y"
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragEnd={(_, i) => setState(i.offset.y < -30 ? 'half' : i.offset.y > 30 ? 'peek' : state)}
      >
        {/* 안내 한 줄 (헤더 밖, 필요할 때만) */}
        <AnimatePresence>
          {state === 'half' && (
            <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="t-cap pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 font-semibold whitespace-nowrap text-white" style={{ background: C.btn }}>
              끌어서 캐리어에 붙여요
            </motion.span>
          )}
        </AnimatePresence>
        {/* 헤더 카드 (레퍼런스: STICKER PACK) — 도시 + 연도 · 걸이 구멍 · 바코드 */}
        <PackHeader pack={pack} left={pack.items.length - pack.items.filter((it) => used.has(it.id)).length} label={state === 'half' ? '스티커 팩 내리기' : `${pack.title} 스티커 팩 열기`} onPointerDown={(e) => drag.start(e)} onClick={onHead} raised />
        {/* 대지(투명 비닐 안의 스티커 시트) */}
        <div className="absolute inset-x-0 top-[112px] bottom-0" style={{ background: 'linear-gradient(160deg,rgba(255,255,255,0.97) 0%,rgba(242,242,244,0.96) 100%)', boxShadow: 'inset 0 1px 0 rgba(0,0,0,0.06)' }}>
          <div className="absolute inset-x-6 top-6 bottom-8">
            {pack.items.slice(0, 9).map((it, i) => {
              const gone = used.has(it.id) || ghost?.it.id === it.id
              return (
                <div key={it.id} className="absolute grid h-[88px] w-[96px] place-items-center" style={{ left: `${PACK_SPOTS[i].x}%`, top: `${PACK_SPOTS[i].y}%` }}>
                  {gone ? (
                    <DieCut it={it} rot={PACK_SPOTS[i].r} />
                  ) : (
                    <motion.div
                      aria-label="스티커 떼어서 붙이기"
                      role="button"
                      tabIndex={0}
                      onPointerDown={(e) => pick(e, it, PACK_SPOTS[i].r)}
                      className="grid cursor-grab touch-none place-items-center select-none"
                      style={{ rotate: PACK_SPOTS[i].r }}
                      whileHover={{ y: -3, scale: 1.03, rotate: [PACK_SPOTS[i].r, PACK_SPOTS[i].r - 3, PACK_SPOTS[i].r + 2, PACK_SPOTS[i].r] }}
                      whileTap={PEEL}
                      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                    >
                      <StickerFace s={it} className="pointer-events-none w-[80px]" />
                    </motion.div>
                  )}
                </div>
              )
            })}
          </div>
          {/* 비닐 필름이 스티커 위를 덮고 있는 느낌: 옅은 뿌연 막 · 구김 하이라이트 · 구김 그늘 · 접착 테두리 */}
          <span className="pointer-events-none absolute inset-0" style={{ background: 'rgba(255,255,255,0.14)' }} />
          <span
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(40% 18% at 22% 30%, rgba(255,255,255,0.55), transparent 70%), radial-gradient(30% 14% at 74% 58%, rgba(255,255,255,0.5), transparent 70%), radial-gradient(50% 10% at 40% 84%, rgba(255,255,255,0.45), transparent 70%), radial-gradient(36% 12% at 60% 22%, rgba(0,0,0,0.035), transparent 70%), radial-gradient(40% 10% at 30% 62%, rgba(0,0,0,0.03), transparent 70%)',
            }}
          />
          <span className="pointer-events-none absolute inset-y-0 left-0 w-2" style={{ background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.7) 0 2px, rgba(0,0,0,0.03) 2px 3px)' }} />
          <span className="pointer-events-none absolute inset-y-0 right-0 w-2" style={{ background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.7) 0 2px, rgba(0,0,0,0.03) 2px 3px)' }} />
          {/* OPP 비닐: 가장자리 반사 · 주름 결 · 스펙큘러 하이라이트 */}
          <span className="pointer-events-none absolute inset-0" style={{ boxShadow: 'inset 6px 0 10px -6px rgba(255,255,255,0.9), inset -6px 0 10px -6px rgba(0,0,0,0.06), inset 0 -8px 12px -8px rgba(0,0,0,0.06)' }} />
          <span className="pointer-events-none absolute inset-0 opacity-70" style={{ background: 'repeating-linear-gradient(100deg, transparent 0 46px, rgba(255,255,255,0.55) 48px, transparent 52px, transparent 110px)', mixBlendMode: 'screen' }} />
          <span className="pointer-events-none absolute top-6 right-8 h-24 w-6 rotate-12 rounded-full" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.95), rgba(255,255,255,0))', filter: 'blur(2px)' }} />
        </div>
      </motion.div>
      {/* 들고 있는 스티커 (시트 밖 레이어에서 손가락을 따라와요) */}
      <div ref={layer} className="pointer-events-none absolute inset-0 z-40">
        {ghost && (
          <motion.div
            className="absolute grid place-items-center"
            style={{ width: ghost.w, height: ghost.h, left: 0, top: 0 }}
            initial={{ x: ghost.home.x - ghost.w / 2, y: ghost.home.y - ghost.h / 2, scale: 1, rotate: ghost.rot }}
            animate={ghost.back ? { x: ghost.home.x - ghost.w / 2, y: ghost.home.y - ghost.h / 2, scale: 1, rotate: ghost.rot, filter: 'drop-shadow(0 0 0 rgba(0,0,0,0))' } : { x: ghost.x - ghost.ox - ghost.w / 2, y: ghost.y - ghost.oy - ghost.h / 2, ...PEEL, rotate: ghost.rot + 4 }}
            transition={ghost.back ? { type: 'spring', stiffness: 380, damping: 28 } : { type: 'spring', stiffness: 900, damping: 50, mass: 0.4 }}
          >
            <StickerFace s={ghost.it} className="w-[80px]" />
          </motion.div>
        )}
      </div>
    </>
  )
}

/** 스티커 팩 헤더: 연회색 종이 카드에 큰 제목, 유로 슬롯(걸이 구멍), 작은 고정폭 글씨, 바코드 */
function PackHeader({ pack, left, label, onPointerDown, onClick, raised }: { pack: Pack; left: number; label: string; onPointerDown: (e: React.PointerEvent) => void; onClick: () => void; raised: boolean }) {
  const [city, year] = pack.title.split(' ')
  const seed = [...pack.id].reduce((a, c) => a + c.charCodeAt(0), 7)
  const bars = Array.from({ length: 34 }, (_, i) => 1 + ((seed * (i + 3) * 7) % 3))
  const digits = `2 ${String(seed * 7919)
    .padStart(5, '0')
    .slice(0, 5)} ${String(seed * 104729)
    .padStart(5, '0')
    .slice(0, 5)} ${seed % 10}`
  const mono = 'ui-monospace, "SF Mono", Menlo, monospace'
  return (
    <button
      aria-label={label}
      onPointerDown={onPointerDown}
      onClick={onClick}
      className="absolute inset-x-0 top-0 h-[112px] touch-none rounded-t-[16px] px-6 text-left"
      style={{ background: 'linear-gradient(180deg,#F8F8F9 0%,#EFEFF1 100%)', boxShadow: `${raised ? '0 -4px 24px rgba(0,0,0,0.06), ' : ''}inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(0,0,0,0.06)` }}
    >
      {/* 제목 */}
      <span className="absolute top-4 left-6 block text-[30px] leading-[32px] tracking-[0.04em]" style={{ color: '#151515', fontFamily: '"Avenir Next", Futura, Montserrat, "Noto Sans KR", sans-serif', fontWeight: 500 }}>
        {city?.toUpperCase()}
        <br />
        {year ?? 'PACK'}
      </span>
      {/* 유로 슬롯 (걸이 구멍) — 손잡이 자리도 겸해요 */}
      <span className="absolute top-6 left-[56%] h-8 w-[112px] -translate-x-1/2" aria-hidden>
        <span className="absolute -top-2 left-1/2 size-6 -translate-x-1/2 rounded-full" style={{ background: C.bg, boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.10)' }} />
        <span className="absolute inset-0 rounded-full" style={{ background: C.bg, boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.10), 0 1px 0 rgba(255,255,255,0.9)' }} />
        <span className="absolute -top-2 left-1/2 h-4 w-5 -translate-x-1/2 rounded-t-full" style={{ background: C.bg }} />
      </span>
      {/* 작은 고정폭 글씨 */}
      <span className="absolute bottom-3 left-6 text-[12px] leading-[16px] tracking-[0.04em]" style={{ color: '#55555A', fontFamily: mono }}>
        @packit · {left}/{pack.items.length}
      </span>
      {/* 바코드 */}
      <span className="absolute right-6 bottom-3 flex flex-col items-end" aria-hidden>
        <span className="flex h-7 items-stretch gap-[1px]">
          {bars.map((w, i) => (
            <span key={i} style={{ width: w, background: i % 2 ? 'transparent' : '#1A1A1A' }} />
          ))}
        </span>
        <span className="mt-0.5 text-[8px] leading-[10px] tracking-[0.08em]" style={{ color: '#333', fontFamily: mono }}>
          {digits}
        </span>
      </span>
    </button>
  )
}

/** 떼어 낸 자리: 연한 회색 칼선(다이컷 라인) + 아주 옅은 실루엣 */
function DieCut({ it, rot }: { it: PackSticker; rot: number }) {
  return (
    <span className="relative grid place-items-center" style={{ rotate: `${rot}deg` }} aria-hidden>
      <span className="grid place-items-center" style={{ filter: 'brightness(0) invert(0.86)', opacity: 0.9 }}>
        <StickerFace s={it} className="w-[80px]" />
      </span>
      <span className="absolute inset-0 grid scale-[0.95] place-items-center" style={{ filter: 'brightness(0) invert(0.97)' }}>
        <StickerFace s={it} className="w-[80px]" />
      </span>
    </span>
  )
}

/* 내부: 산 물건이 흩어져 담겨 있어요 */
const SPOTS = [
  { x: 30, y: 14, r: 0 },
  { x: 70, y: 32, r: 14 },
  { x: 28, y: 52, r: -16 },
  { x: 70, y: 78, r: 12 },
  { x: 50, y: 30, r: -8 },
  { x: 48, y: 66, r: 6 },
]
const OUTLINE: Record<Review['mood'], string> = { good: '#3FCB5A', soso: C.good, bad: C.bad }

function Inside({ tripId }: { tripId: string }) {
  const { products, rate } = useApp()
  const [float, setFloat] = useState<FloatVer>('a')
  const [card, setCard] = useState<CardVer>('b')
  const bought = products.filter((p) => p.tripId === tripId && p.purchased)
  const [list, setList] = useState(false)
  const [ask, setAsk] = useState<Product | null>(null)
  const sum = bought.reduce((s, p) => s + p.price, 0)
  return (
    <>
      <div className="relative flex-1">
        {!bought.length && <EmptyInside />}
        {!list ? (
          bought.length > 0 && (
            <>
              {/* 비교 시안 고르기 */}
              <div className="absolute top-0 inset-x-5 z-20 flex justify-between">
                <span className="flex gap-1">
                  {(['a', 'b'] as const).map((v) => (
                    <button key={v} onClick={() => setFloat(v)} className="t-cap h-7 rounded-full px-3" style={{ background: float === v ? C.ink : '#fff', color: float === v ? '#fff' : C.sub }}>
                      {v === 'a' ? '둥둥' : '놓임'}
                    </button>
                  ))}
                </span>
                <span className="flex gap-1">
                  {(['a', 'b', 'c'] as const).map((v) => (
                    <button key={v} onClick={() => setCard(v)} className="t-cap h-7 rounded-full px-3" style={{ background: card === v ? C.ink : '#fff', color: card === v ? '#fff' : C.sub }}>
                      {v === 'a' ? '평가A 지금' : v === 'b' ? 'B 이유칩' : 'C 차례로'}
                    </button>
                  ))}
                </span>
              </div>
              <FreeInside key={float} items={bought} float={float} onRate={setAsk} />
              <InsideHint />
            </>
          )
        ) : (
          <ul className="mt-6 flex flex-col gap-2 px-5">
            {bought.map((p) => (
              <li key={p.id}>
                <button onClick={() => setAsk(p)} className="flex h-[96px] w-full items-center gap-6 rounded-2xl bg-white pr-5 pl-4 text-left">
                  <span className="grid size-[72px] shrink-0 place-items-center">
                    <ProductImg p={p} className="max-h-[72px] max-w-[72px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="t-label line-clamp-2">{p.name}</span>
                    <Price yen={p.price} size="s" className="mt-1" />
                  </span>
                  {p.myMood && <MoodIcon mood={p.myMood} className="size-6" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex shrink-0 items-end justify-between px-6 pb-[max(34px,env(safe-area-inset-bottom))]">
        <div>
          <p className="t-cap2">구매 {bought.length}개</p>
          <p className="mt-1 flex items-baseline gap-1">
            <span className="t-body-l tabular">{yenStr(sum)}</span>
            <span className="t-cap" style={{ color: C.ter }}>
              {wonStr(sum, rate)}
            </span>
          </p>
        </div>
        <IconBtn label={list ? '캐리어로 보기' : '구매 리스트'} onClick={() => setList((v) => !v)} className="bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
          <List className="size-6" strokeWidth={1.6} />
        </IconBtn>
      </div>
      <AnimatePresence>
        {ask && (list || card === 'a' ? <ReviewPop key="a" p={ask} onClose={() => setAsk(null)} /> : card === 'b' ? <RateChips key="b" p={products.find((x) => x.id === ask.id) ?? ask} onClose={() => setAsk(null)} /> : <RateQueue key="c" first={ask} items={bought} onClose={() => setAsk(null)} />)}
      </AnimatePresence>
    </>
  )
}

export function ReviewPop({ p, onClose }: { p: Product; onClose: () => void }) {
  const { update, notify } = useApp()
  return (
    <CenterCard label="이 상품은 어땠나요?" onClose={onClose}>
      <div className="mt-2 flex items-center gap-4">
        <span className="grid size-[72px] shrink-0 place-items-center rounded-2xl bg-white">
          <ProductImg p={p} className="max-h-[60px] max-w-[52px]" />
        </span>
        <span className="min-w-0">
          <span className="t-body-m line-clamp-2 font-semibold">{p.name}</span>
          <Price yen={p.price} size="s" className="mt-1" />
        </span>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-2">
        {(['good', 'soso', 'bad'] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              update(p.id, { myMood: m })
              notify(`'${MOOD[m].label}'로 남겼어요`)
              onClose()
            }}
            aria-pressed={p.myMood === m}
            className={cn('flex h-[72px] flex-col items-center justify-center gap-1 rounded-2xl bg-white transition', p.myMood === m && 'ring-2 ring-[#24222D]')}
          >
            <MoodIcon mood={m} className="size-6" />
            <span className="t-label font-semibold">{MOOD[m].label}</span>
          </button>
        ))}
      </div>
    </CenterCard>
  )
}

/** 빈 캐리어 내부 (아트 디렉션 §10.2): 한 줄 + 설명 + 다음 행동 버튼 */
function EmptyInside() {
  const { closeAll, setTab } = useApp()
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
      <p className="t-body-l" style={{ fontWeight: 600 }}>
        아직 산 물건이 없어요
      </p>
      <p className="t-label mt-2" style={{ color: C.sub, fontWeight: 400 }}>
        구매 후보에서 ‘샀어요’를 누르면 여기에 담겨요
      </p>
      <button
        onClick={() => {
          closeAll()
          setTab('home')
        }}
        className="t-body-m mt-6 h-11 rounded-full px-6 font-semibold text-white"
        style={{ background: C.btn }}
      >
        구매 후보 보기
      </button>
    </div>
  )
}
