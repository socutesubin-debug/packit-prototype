import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Plus, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { makeSticker } from '@/lib/photoSticker'
import type { Trip } from '@/lib/types'
import { useApp } from '@/lib/store'
import { cn, shortRange, uid } from '@/lib/utils'
import { BackButton, BIN_MOVE, C, MOTION } from './ui'
import { packsOf, PackBag, StickerFace, type Pack, type PackSticker } from './StickerPack'

/** 스티커 보관함 (12/1 2차): 바구니 없이 연한 배경 위에 팩이 2열로 진열되고, 팩 아래에 여행 이름이 붙어요.
 *  열 때는 아이콘 트레이에 겹쳐 있던 팩이 같은 layoutId로 이 자리까지 이어서 커지고, 닫으면 트레이로 돌아가요. */
export function StickerBin2({ z }: { z: number }) {
  const { trips, products, close, open, notify, updateTrip } = useApp()
  const maker = usePhotoStickers((tripId, src) => {
    const t = trips.find((x) => x.id === tripId)
    if (t) updateTrip(t.id, { made: [{ id: uid(), src }, ...(t.made ?? [])] })
  })
  const packs = packsOf(trips, products)
  const total = packs.reduce((n, p) => n + p.items.length, 0)
  const [openId, setOpenId] = useState<string | null>(null)
  const [pick, setPick] = useState<PackSticker | null>(null)
  const [choose, setChoose] = useState(false)
  const [undo, setUndo] = useState<{ tripId: string; made: Trip['made']; stickers: Trip['stickers'] } | null>(null)
  const undoTimer = useRef<number>(0)
  /* 버리기: 팩에서 빼고, 캐리어에 붙어 있던 같은 스티커도 떼요. 4초 동안 되돌릴 수 있어요 */
  const trash = (id: string) => {
    const t = trips.find((x) => (x.made ?? []).some((m) => m.id === id))
    if (!t) return
    setUndo({ tripId: t.id, made: t.made, stickers: t.stickers })
    updateTrip(t.id, { made: (t.made ?? []).filter((m) => m.id !== id), stickers: t.stickers.filter((s) => s.from !== id) })
    setPick((p) => (p?.id === id ? null : p))
    clearTimeout(undoTimer.current)
    undoTimer.current = window.setTimeout(() => setUndo(null), 4000)
  }
  const W = Math.min(typeof window === 'undefined' ? 402 : window.innerWidth, 480) - 40
  const opened = packs.find((p) => p.id === openId) ?? null
  const shut = () => {
    setOpenId(null)
    setPick(null)
  }
  /* 2열 진열 크기 */
  const gap = 16
  const bagW = Math.floor((W - gap) / 2 / 2) * 2
  return (
    <div className="pk fixed inset-0 overflow-y-auto" style={{ zIndex: z }}>
      {/* 배경만 서서히 — 팩은 아이콘 자리에서 이어서 움직여요 */}
      <motion.div className="fixed inset-0" style={{ background: C.bg }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.standard} />
      <div className="relative mx-auto min-h-dvh w-full max-w-[480px] pt-[env(safe-area-inset-top)] pb-[120px]">
        <motion.header className="flex h-[60px] items-center justify-between px-5 pt-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.standard}>
          <BackButton onClick={close} />
          <div className="text-center">
            <p className="t-title" style={{ fontWeight: 600 }}>
              스티커 보관함
            </p>
            <p className="t-cap tabular" style={{ color: C.ter }}>
              팩 {packs.length}개 · 스티커 {total}장
            </p>
          </div>
          <span className="size-10" />
        </motion.header>

        <div className="relative mt-6 px-5">
          <motion.ul className="grid grid-cols-2" style={{ columnGap: gap, rowGap: 24 }} animate={{ opacity: opened ? 0.24 : 1 }} transition={MOTION.standard}>
            {packs.map((p, i) => (
              <li key={p.id} data-pack={p.id} className="flex flex-col items-center">
                {/* 앞의 세 팩은 아이콘 트레이에서 날아오고, 나머지는 살짝 올라오며 나타나요 */}
                <motion.div layoutId={i < 3 ? `binpack-${p.id}` : undefined} layoutCrossfade={false} transition={BIN_MOVE} initial={i < 3 ? undefined : { y: 24, opacity: 0 }} animate={i < 3 ? undefined : { y: 0, opacity: 1 }} style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.08))' }}>
                  <motion.button layoutId={`bag-${p.id}`} aria-label={`${p.title} 팩 열기`} onClick={() => setOpenId(p.id)} whileTap={{ scale: 0.96 }} className="block">
                    <PackBag pack={p} w={bagW} />
                  </motion.button>
                </motion.div>
                <motion.span className="t-label mt-3 w-full truncate text-center" style={{ color: C.sub }} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.3 } }} exit={{ opacity: 0 }}>
                  {p.sub}
                </motion.span>
              </li>
            ))}
          </motion.ul>

          {/* 누른 팩이 그 자리에서 펼쳐져요 */}
          <AnimatePresence>{opened && <OpenPack key={opened.id} pack={opened} pick={pick} onPick={(s) => setPick((x) => (x?.id === s.id ? null : s))} onClose={shut} made={new Set((trips.find((t) => t.id === opened.id)?.made ?? []).map((m) => m.id))} onTrash={trash} />}</AnimatePresence>
        </div>

        {/* + : 사진으로 스티커 만들기 입구 (다음 작업) — 보관함을 닫을 때 같이 사라져요(propagate) */}
        <AnimatePresence propagate>
          {!pick && !opened && !maker.busy && (
            <motion.button
              aria-label="사진으로 스티커 만들기"
              onClick={maker.pick}
              className="fixed right-[max(20px,calc(50vw-220px))] bottom-[calc(34px+env(safe-area-inset-bottom))] z-10 grid size-14 place-items-center rounded-full text-white"
              style={{ background: C.btn, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={MOTION.standard}
              whileTap={{ scale: 0.94 }}
            >
              <Plus className="size-6" strokeWidth={1.6} />
            </motion.button>
          )}
        </AnimatePresence>

        {maker.ui}

        {/* 버린 뒤 4초 동안 되돌리기 */}
        <AnimatePresence>
          {undo && (
            <motion.div className="fixed inset-x-0 bottom-[112px] z-30 mx-auto max-w-[480px] px-5" initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={MOTION.enter}>
              <div className="flex h-14 items-center justify-between rounded-[16px] pr-2 pl-5 text-white" style={{ background: C.btn, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                <span className="t-body-m">스티커를 버렸어요</span>
                <button
                  className="t-body-m h-11 rounded-[12px] px-4 font-semibold"
                  style={{ color: '#fff', background: 'rgba(255,255,255,0.12)' }}
                  onClick={() => {
                    updateTrip(undo.tripId, { made: undo.made, stickers: undo.stickers })
                    setUndo(null)
                  }}
                >
                  되돌리기
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 고른 스티커를 붙이러 가기 */}
        <AnimatePresence>
          {pick && (
            <motion.div className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[480px] px-5 pb-[calc(24px+env(safe-area-inset-bottom))]" initial={{ y: 96, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 96, opacity: 0 }} transition={MOTION.enter}>
              <button onClick={() => setChoose(true)} className="t-body-m h-14 w-full rounded-full font-semibold text-white" style={{ background: C.ink }}>
                이 스티커 붙이러 가기
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {choose && opened && (
            <ChooseCarrier
              onClose={() => setChoose(false)}
              onPick={(tripId) => {
                setChoose(false)
                open({ type: 'carry', tripId, packId: opened.id })
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/** 펼친 팩: 흰 헤더 + 비닐 안에 스티커가 다 보임. 스티커를 누르면 살짝 들려요 */
function OpenPack({ pack, pick, onPick, onClose, made, onTrash }: { pack: Pack; pick: PackSticker | null; onPick: (s: PackSticker) => void; onClose: () => void; made: Set<string>; onTrash: (id: string) => void }) {
  const drag = useTrashDrag(onTrash)
  return (
    <>
      <motion.div
        layoutId={`bag-${pack.id}`}
        className="absolute inset-x-5 top-0 z-[5] overflow-hidden rounded-[8px]"
        style={{ background: 'linear-gradient(160deg,rgba(255,255,255,0.98) 0%,rgba(244,244,246,0.96) 100%)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.08)' }}
        transition={MOTION.page}
      >
        <div className="relative flex items-start justify-between bg-white px-5 pt-6 pb-5" style={{ boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.06)' }}>
          <span className="absolute top-3 left-1/2 h-3 w-12 -translate-x-1/2 rounded-full" style={{ background: '#EDEDEF', boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.12)' }} />
          <div>
            <p className="t-title font-bold">{pack.title}</p>
            <p className="t-cap mt-1" style={{ color: C.ter }}>
              {pack.sub} · {pack.items.length} stickers
            </p>
          </div>
          <button aria-label="팩 닫기" onClick={onClose} className="-mr-2 grid size-10 place-items-center">
            <X className="size-6" strokeWidth={1.6} />
          </button>
        </div>
        <motion.ul className="grid grid-cols-3 gap-4 p-5" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.18 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
          {pack.items.map((it) => {
            const on = pick?.id === it.id
            return (
              <li key={it.id} className="grid aspect-square place-items-center">
                <motion.button
                  aria-label={made.has(it.id) ? '내가 만든 스티커 — 고르기, 끌어서 버리기' : '스티커 고르기'}
                  aria-pressed={on}
                  onClick={() => (drag.justDropped() ? undefined : onPick(it))}
                  {...(made.has(it.id) ? drag.bind(it) : {})}
                  className={cn('relative grid size-full place-items-center rounded-[8px]', on && 'bg-black/[0.04]')}
                  animate={drag.dragging?.id === it.id ? { opacity: 0.25, scale: 0.92 } : drag.pressing === it.id ? { scale: 0.94, rotate: -2 } : on ? { scale: 1.08, rotate: 4, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.08))' } : { scale: 1, rotate: 0, opacity: 1, filter: 'drop-shadow(0 0 0 rgba(0,0,0,0))' }}
                  transition={MOTION.standard}
                >
                  <StickerFace s={it} className="w-[80px]" />
                  {/* 내가 만든 스티커 표시 */}
                  {made.has(it.id) && <span className="absolute top-0 right-0 size-2 rounded-full" style={{ background: C.ink }} />}
                </motion.button>
              </li>
            )
          })}
        </motion.ul>
        {made.size > 0 && (
          <p className="t-cap px-5 pb-5" style={{ color: C.ter }}>
            ● 내가 만든 스티커는 꾹 누른 채 끌어서 쓰레기통에 버릴 수 있어요
          </p>
        )}
      </motion.div>
      {drag.layer}
    </>
  )
}

/** 어느 캐리어에 붙일지 고르는 바텀시트 */
function ChooseCarrier({ onClose, onPick }: { onClose: () => void; onPick: (tripId: string) => void }) {
  const { trips } = useApp()
  const list = [...trips].sort((a, b) => b.start.localeCompare(a.start))
  return (
    <motion.div className="fixed inset-0 z-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.standard}>
      <button aria-label="닫기" className="absolute inset-0 bg-black/20" onClick={onClose} />
      <motion.div className="absolute inset-x-0 bottom-0 mx-auto max-w-[480px] rounded-t-[24px] bg-white px-5 pt-6 pb-[calc(24px+env(safe-area-inset-bottom))]" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={MOTION.page}>
        <p className="t-title font-semibold">어느 캐리어에 붙일까요?</p>
        <ul className="mt-4">
          {list.map((t) => (
            <li key={t.id}>
              <button onClick={() => onPick(t.id)} className="flex h-16 w-full items-center gap-4 text-left">
                <span className="size-10 shrink-0 rounded-[10px]" style={{ background: t.suitcase.color, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)' }} />
                <span className="min-w-0 flex-1">
                  <span className="t-body-m block truncate font-semibold">{t.name}</span>
                  <span className="t-cap tabular" style={{ color: C.ter }}>
                    {shortRange(t.start, t.end)}
                  </span>
                </span>
                <ChevronRight className="size-5" style={{ color: C.ter }} strokeWidth={1.6} />
              </button>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  )
}

/* ── 사진으로 스티커 만들기 ─────────────────────────────── */
type Job = { id: string; file: File; url: string }
type Fly = { id: string; src: string; tripId: string; to: { x: number; y: number } }

/** 사진 찍은 날짜가 여행 기간 안에 있는 여행 */
const tripOf = (trips: Trip[], date: string | null) => (date ? (trips.find((t) => t.start <= date && date <= t.end) ?? null) : null)

/** + → 사진 여러 장 고르기 → 한 장씩 누끼·흰 테두리 → 날짜가 맞는 여행 팩으로 날아가 들어가요.
 *  맞는 여행이 없는 스티커만 다 끝난 뒤 '어느 여행 팩에 넣을까요?'를 물어요. */
function usePhotoStickers(add: (tripId: string, src: string) => void): { pick: () => void; busy: boolean; ui: ReactNode } {
  const { trips, notify } = useApp()
  const input = useRef<HTMLInputElement>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [done, setDone] = useState(0)
  const [load, setLoad] = useState<number | null>(null)
  const [flies, setFlies] = useState<Fly[]>([])
  const [ask, setAsk] = useState<string[]>([])
  const busy = jobs.length > 0
  const flyTo = (src: string, tripId: string) => {
    const el = document.querySelector(`[data-pack="${tripId}"]`)
    const r = el?.getBoundingClientRect()
    const to = r ? { x: r.left + r.width / 2, y: r.top + r.height * 0.4 } : { x: innerWidth / 2, y: 200 }
    setFlies((f) => [...f, { id: uid(), src, tripId, to }])
  }
  const run = async (files: File[]) => {
    const list = files.map((file) => ({ id: uid(), file, url: URL.createObjectURL(file) }))
    setJobs(list)
    setDone(0)
    const left: string[] = []
    for (const [i, j] of list.entries()) {
      try {
        const m = await makeSticker(j.file, (p) => setLoad(p < 1 ? p : null))
        setLoad(null)
        const t = tripOf(trips, m.date)
        if (t) flyTo(m.src, t.id)
        else left.push(m.src)
      } catch {
        setLoad(null)
        notify('사진에서 물건을 찾지 못했어요')
      }
      setDone(i + 1)
    }
    list.forEach((j) => URL.revokeObjectURL(j.url))
    setJobs([])
    setAsk(left)
  }
  const cur = jobs[Math.min(done, jobs.length - 1)]
  const ui = (
    <>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => (e.target.files?.length && run([...e.target.files]), (e.target.value = ''))} />

      {/* 만드는 중 */}
      <AnimatePresence propagate>
        {busy && cur && (
          <motion.div className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[480px] px-5 pb-[calc(24px+env(safe-area-inset-bottom))]" initial={{ y: 96, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 96, opacity: 0 }} transition={MOTION.enter}>
            <div className="flex items-center gap-4 rounded-[20px] bg-white p-4" style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
              <span className="relative size-12 shrink-0 overflow-hidden rounded-[12px]" style={{ background: C.bg }}>
                <img src={cur.url} alt="" className="size-full object-cover" />
                <motion.span className="absolute inset-0" style={{ background: 'linear-gradient(100deg,transparent 30%,rgba(255,255,255,0.7) 50%,transparent 70%)' }} animate={{ x: ['-100%', '100%'] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="t-body-m block font-semibold tabular">
                  스티커 만드는 중 {Math.min(done + 1, jobs.length)}/{jobs.length}
                </span>
                <span className="t-cap block tabular" style={{ color: C.ter }}>
                  {load !== null ? `처음 한 번만 준비해요 ${Math.round(load * 100)}%` : '사진에서 물건만 오려 내고 있어요'}
                </span>
                <span className="mt-2 block h-1 overflow-hidden rounded-full" style={{ background: C.line }}>
                  <motion.span className="block h-full rounded-full" style={{ background: C.ink }} animate={{ width: `${(((load ?? 0) * 0.3 + done) / jobs.length) * 100}%` }} transition={MOTION.standard} />
                </span>
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 완성된 스티커가 가운데 나타났다가 그 여행 팩으로 날아가요 */}
      {flies.map((f) => (
        <motion.img
          key={f.id}
          src={f.src}
          alt=""
          className="pointer-events-none fixed top-0 left-0 z-30 w-[160px]"
          style={{ x: '-50%', y: '-50%', filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.08))' }}
          initial={{ left: innerWidth / 2, top: innerHeight * 0.42, scale: 0.6, opacity: 0, rotate: -6 }}
          animate={{ left: [innerWidth / 2, innerWidth / 2, f.to.x], top: [innerHeight * 0.42, innerHeight * 0.42, f.to.y], scale: [0.6, 1, 0.24], opacity: [0, 1, 0.9], rotate: [-6, 4, 0] }}
          transition={{ duration: 1.2, times: [0, 0.4, 1], ease: [0.22, 1, 0.36, 1] }}
          onAnimationComplete={() => {
            add(f.tripId, f.src)
            setFlies((x) => x.filter((y) => y.id !== f.id))
          }}
        />
      ))}

      {/* 날짜가 맞는 여행이 없을 때만 물어요 */}
      <AnimatePresence>
        {ask.length > 0 && !busy && (
          <AskPack
            key={ask[0]}
            src={ask[0]}
            onPick={(tripId) => {
              flyTo(ask[0], tripId)
              setAsk((a) => a.slice(1))
            }}
            onSkip={() => setAsk((a) => a.slice(1))}
          />
        )}
      </AnimatePresence>
    </>
  )
  /* 누끼 모델은 Vercel 링크(와 개발 화면)에만 올라가 있어요 — claude.ai 링크에서는 안내만 */
  const canCut = /vercel\.app$|^localhost$|^127\./.test(location.hostname)
  return { pick: () => (canCut ? input.current?.click() : notify('사진으로 스티커 만들기는 Vercel 링크(packit-prototype.vercel.app)에서 할 수 있어요')), busy, ui }
}

/** 어느 여행 팩에 넣을지 고르는 바텀시트 (사진 날짜가 어느 여행에도 안 맞을 때) */
function AskPack({ src, onPick, onSkip }: { src: string; onPick: (tripId: string) => void; onSkip: () => void }) {
  const { trips } = useApp()
  const list = [...trips].sort((a, b) => b.start.localeCompare(a.start))
  return (
    <motion.div className="fixed inset-0 z-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.standard}>
      <button aria-label="넣지 않기" className="absolute inset-0 bg-black/20" onClick={onSkip} />
      <motion.div className="absolute inset-x-0 bottom-0 mx-auto max-w-[480px] rounded-t-[24px] bg-white px-5 pt-6 pb-[calc(24px+env(safe-area-inset-bottom))]" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={MOTION.page}>
        <div className="flex items-center gap-4">
          <img src={src} alt="만든 스티커" className="size-16 object-contain" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.08))' }} />
          <span>
            <span className="t-title block font-semibold">어느 여행 팩에 넣을까요?</span>
            <span className="t-cap block" style={{ color: C.ter }}>
              사진 날짜와 맞는 여행이 없어요
            </span>
          </span>
        </div>
        <ul className="mt-4">
          {list.map((t) => (
            <li key={t.id}>
              <button onClick={() => onPick(t.id)} className="flex h-16 w-full items-center gap-4 text-left">
                <span className="size-10 shrink-0 rounded-[10px]" style={{ background: t.suitcase.color, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.06)' }} />
                <span className="min-w-0 flex-1">
                  <span className="t-body-m block truncate font-semibold">{t.name}</span>
                  <span className="t-cap tabular" style={{ color: C.ter }}>
                    {shortRange(t.start, t.end)}
                  </span>
                </span>
                <ChevronRight className="size-5" style={{ color: C.ter }} strokeWidth={1.6} />
              </button>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>
  )
}

/* ── 내가 만든 스티커 버리기 ─────────────────────────────── */
/** 버리는 쓰레기통: 옆에서 본 리브드 금속 통(캐리어와 같은 재질 느낌). 스티커가 위에 오면 뚜껑이 열려요 */
function TrashCan({ open, hot }: { open: boolean; hot: boolean }) {
  return (
    <motion.div className="relative h-[76px] w-[64px]" animate={{ scale: hot ? 1.12 : 1, y: hot ? -4 : 0 }} transition={MOTION.standard} style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.08))' }}>
      {/* 뚜껑 */}
      <motion.span className="absolute top-0 left-[2px] h-[12px] w-[60px] rounded-[6px]" style={{ originX: 0.06, originY: 1, background: 'linear-gradient(180deg,#d9dcdf,#a8acb0)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }} animate={{ rotate: open ? -28 : 0, y: open ? -6 : 0 }} transition={MOTION.standard}>
        <span className="absolute -top-[6px] left-1/2 h-[6px] w-[16px] -translate-x-1/2 rounded-t-[4px]" style={{ background: '#9ea2a6' }} />
      </motion.span>
      {/* 몸통 */}
      <span className="absolute top-[14px] left-[6px] h-[62px] w-[52px] overflow-hidden rounded-b-[10px] rounded-t-[4px]" style={{ background: 'linear-gradient(90deg,#b7bbbf 0%,#e4e7ea 35%,#c9cdd1 60%,#9fa3a7 100%)' }}>
        <span className="absolute inset-0" style={{ background: 'repeating-linear-gradient(90deg, rgba(0,0,0,0.08) 0 2px, transparent 2px 8px)' }} />
      </span>
    </motion.div>
  )
}

/** 꾹 누르면(0.4초) 스티커가 들리고 쓰레기통이 나타나요. 끌어서 통에 넣으면 버려요 (12/2 확정 A — 고르기 탭과 헷갈리지 않게).
 *  팩 카드는 잘림(overflow-hidden)이 있어서, 끄는 동안은 화면 맨 위 층에 떠 있는 복제본을 움직여요. */
function useTrashDrag(onTrash: (id: string) => void) {
  const [pressing, setPressing] = useState<string | null>(null)
  const [dragging, setDragging] = useState<{ id: string; s: PackSticker; x: number; y: number } | null>(null)
  const [hot, setHot] = useState(false)
  const [gone, setGone] = useState<{ s: PackSticker; x: number; y: number } | null>(null)
  const can = useRef<HTMLDivElement>(null)
  const dropped = useRef(false)
  const overCan = (x: number, y: number) => {
    const r = can.current?.getBoundingClientRect()
    return !!r && x > r.left - 24 && x < r.right + 24 && y > r.top - 32 && y < r.bottom + 16
  }
  const bind = (s: PackSticker) => ({
    onPointerDown: (e: React.PointerEvent) => {
      const sx = e.clientX
      const sy = e.clientY
      let started = false
      const start = (x: number, y: number) => {
        started = true
        setPressing(null)
        setDragging({ id: s.id, s, x, y })
        navigator.vibrate?.(10)
      }
      const timer = window.setTimeout(() => start(sx, sy), 400)
      setPressing(s.id)
      const move = (ev: PointerEvent) => {
        if (!started && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) cancel()
        if (started) {
          setDragging((d) => d && { ...d, x: ev.clientX, y: ev.clientY })
          setHot(overCan(ev.clientX, ev.clientY))
        }
      }
      const cancel = () => {
        clearTimeout(timer)
        setPressing(null)
        off()
      }
      const up = (ev: PointerEvent) => {
        clearTimeout(timer)
        setPressing(null)
        off()
        if (!started) return
        dropped.current = true
        setTimeout(() => (dropped.current = false), 60)
        if (overCan(ev.clientX, ev.clientY)) {
          setGone({ s, x: ev.clientX, y: ev.clientY })
          onTrash(s.id)
        }
        setDragging(null)
        setHot(false)
      }
      const off = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', cancel)
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', cancel)
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  })
  const showCan = !!dragging || !!gone
  const layer = (
    <>
      {/* 쓰레기통: 끄는 동안만 오른쪽 아래에 나타나요 */}
      <AnimatePresence>
        {showCan && (
          <motion.div ref={can} className="fixed right-[max(24px,calc(50vw-216px))] bottom-[calc(28px+env(safe-area-inset-bottom))] z-30" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={MOTION.enter}>
            <TrashCan open={hot || !!gone} hot={hot} />
          </motion.div>
        )}
      </AnimatePresence>
      {/* 끌고 있는 스티커 */}
      {dragging && (
        <motion.div className="pointer-events-none fixed top-0 left-0 z-40" style={{ x: dragging.x - 44, y: dragging.y - 44 }} initial={{ scale: 1 }} animate={{ scale: hot ? 0.7 : 1.08, rotate: hot ? -8 : 4, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.08))' }} transition={MOTION.standard}>
          <StickerFace s={dragging.s} className="w-[88px]" />
        </motion.div>
      )}
      {/* 통 안으로 쏙 들어가는 모습 */}
      <AnimatePresence>
        {gone && (
          <motion.div
            key="gone"
            className="pointer-events-none fixed top-0 left-0 z-[35]"
            initial={{ x: gone.x - 44, y: gone.y - 44, scale: 0.7, opacity: 1 }}
            animate={{ x: (can.current?.getBoundingClientRect().left ?? gone.x) - 12, y: (can.current?.getBoundingClientRect().top ?? gone.y) + 4, scale: 0.2, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 1, 1] }}
            onAnimationComplete={() => setGone(null)}
          >
            <StickerFace s={gone.s} className="w-[88px]" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
  return { bind, pressing, dragging, layer, justDropped: () => dropped.current }
}
