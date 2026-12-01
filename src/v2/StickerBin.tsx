import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import { cn, shortRange } from '@/lib/utils'
import { BackButton, BIN_MOVE, C, MOTION } from './ui'
import { packsOf, PackBag, StickerFace, type Pack, type PackSticker } from './StickerPack'

/** 스티커 보관함 (12/1 2차): 바구니 없이 연한 배경 위에 팩이 2열로 진열되고, 팩 아래에 여행 이름이 붙어요.
 *  열 때는 아이콘 트레이에 겹쳐 있던 팩이 같은 layoutId로 이 자리까지 이어서 커지고, 닫으면 트레이로 돌아가요. */
export function StickerBin2({ z }: { z: number }) {
  const { trips, products, close, open, notify } = useApp()
  const packs = packsOf(trips, products)
  const total = packs.reduce((n, p) => n + p.items.length, 0)
  const [openId, setOpenId] = useState<string | null>(null)
  const [pick, setPick] = useState<PackSticker | null>(null)
  const [choose, setChoose] = useState(false)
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
              <li key={p.id} className="flex flex-col items-center">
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
          <AnimatePresence>{opened && <OpenPack key={opened.id} pack={opened} pick={pick} onPick={(s) => setPick((x) => (x?.id === s.id ? null : s))} onClose={shut} />}</AnimatePresence>
        </div>

        {/* + : 사진으로 스티커 만들기 입구 (다음 작업) — 보관함을 닫을 때 같이 사라져요(propagate) */}
        <AnimatePresence propagate>
          {!pick && !opened && (
            <motion.button
              aria-label="사진으로 스티커 만들기"
              onClick={() => notify('사진으로 스티커 만들기는 다음 단계에서 만들어요')}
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
function OpenPack({ pack, pick, onPick, onClose }: { pack: Pack; pick: PackSticker | null; onPick: (s: PackSticker) => void; onClose: () => void }) {
  return (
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
                aria-label="스티커 고르기"
                aria-pressed={on}
                onClick={() => onPick(it)}
                className={cn('grid size-full place-items-center rounded-[8px]', on && 'bg-black/[0.04]')}
                animate={on ? { scale: 1.08, rotate: 4, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.08))' } : { scale: 1, rotate: 0, filter: 'drop-shadow(0 0 0 rgba(0,0,0,0))' }}
                transition={MOTION.standard}
              >
                <StickerFace s={it} className="w-[80px]" />
              </motion.button>
            </li>
          )
        })}
      </motion.ul>
    </motion.div>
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
