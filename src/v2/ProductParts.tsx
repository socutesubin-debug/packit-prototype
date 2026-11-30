/*
 * 제품 상세 부분 비교안 (11/30) — 가격 · 환율 · 메모 · 후기
 * 지금 화면은 그대로 두고, ?price= ?memo= ?rev= 로 부분만 바꿔 비교한다.
 */
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react'
import { Check, ChevronLeft, ChevronRight, Pencil, X } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import type { Product, Review } from '@/lib/types'
import { NumberFlow } from './kit/NumberFlow'
import { MOOD, MoodIcon } from './Product2'
import { C, MOTION } from './ui'

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams()
export const REV_V = Q.get('rev') || ''

const toWon = (yen: number, rate: number) => Math.round((yen * rate) / 100)

/** 환율 — 그 자리에서 고치기(환율①②): 누르면 숫자 입력, Enter 저장 · Esc 취소 */
export function RateEdit({ className }: { className?: string }) {
  const { rate, setRate, notify } = useApp()
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState(String(rate))
  const save = () => {
    const n = Number(draft.replace(/[^0-9]/g, ''))
    if (n >= 100 && n <= 2000) {
      setRate(n)
      notify(`환율을 100엔 = ${n}원으로 바꿨어요`)
    }
    setEdit(false)
  }
  if (edit)
    return (
      <span className={`flex h-9 items-center gap-1 ${className ?? ''}`}>
        100엔 =
        <input
          autoFocus
          inputMode="numeric"
          aria-label="환율(100엔당 원)"
          value={draft}
          onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save()
            if (e.key === 'Escape') setEdit(false)
          }}
          className="h-8 w-16 rounded-lg bg-white px-2 text-right font-semibold tabular outline-none"
          style={{ boxShadow: `inset 0 0 0 2px ${C.ink}`, color: C.ink }}
        />
        원
        <button aria-label="저장" onClick={save} className="hit grid size-8 place-items-center rounded-full text-white" style={{ background: C.btn }}>
          <Check className="size-4" strokeWidth={2} />
        </button>
        <button aria-label="취소" onClick={() => setEdit(false)} className="hit grid size-8 place-items-center rounded-full" style={{ background: C.line }}>
          <X className="size-4" strokeWidth={2} />
        </button>
      </span>
    )
  return (
    <button
      onClick={() => {
        setDraft(String(rate))
        setEdit(true)
      }}
      className={`hit flex h-9 items-center gap-1 tabular ${className ?? ''}`}
      aria-label={`환율 100엔 = ${rate}원, 눌러서 고치기`}
    >
      100엔 = {rate.toLocaleString('ko-KR')}원
      <Pencil className="size-4" strokeWidth={1.6} style={{ color: C.sub }} />
    </button>
  )
}

/** 가격 — 한 카드(11/30 확정): ¥ 크게, 옆에 원화 작게 한 줄 + 환율 한 줄 */
export function PriceCard({ p }: { p: Product }) {
  const { rate } = useApp()
  return (
    <section className="mt-6 rounded-2xl bg-white p-5">
      <p className="t-label" style={{ color: C.ter }}>
        현지 가격
      </p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular">
        <span className="text-[32px] leading-10 font-bold tracking-[-0.03em]">
          <NumberFlow value={p.price} prefix="¥" locales="ko-KR" />
        </span>
        <span className="t-body-m" style={{ color: C.sub, fontWeight: 500 }}>
          약 <NumberFlow value={toWon(p.price, rate)} locales="ko-KR" />원
        </span>
      </p>
      <div className="t-label mt-4 flex items-center justify-between rounded-xl px-3" style={{ background: C.bg, color: C.sub }}>
        <span>환율</span>
        <RateEdit />
      </div>
    </section>
  )
}

/** 메모 — 포스트잇(11/30 확정): 흰 종이 + 테이프, 살짝 기울임. 누르면 쓰기 */
export function MemoSticky({ p }: { p: Product }) {
  const { update } = useApp()
  return (
    <div className="relative mt-8 px-2">
      <motion.label whileTap={{ rotate: 0 }} className="relative block -rotate-[1.5deg] rounded-sm bg-white px-5 pt-6 pb-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
        <span aria-hidden className="absolute -top-2 left-1/2 h-5 w-20 -translate-x-1/2 rotate-[2deg] rounded-[2px]" style={{ background: 'rgba(160,160,155,0.28)' }} />
        <span className="t-cap2 block" style={{ color: C.ter }}>
          나만의 메모
        </span>
        <textarea
          value={p.memo}
          onChange={(e) => update(p.id, { memo: e.target.value })}
          placeholder="예: 엄마 선물 2개, 면세 받기"
          rows={2}
          className="t-body-m field-sizing-content mt-1 min-h-12 w-full resize-none bg-transparent outline-none placeholder:text-[#737370]"
          style={{ fontWeight: 500, lineHeight: '24px', backgroundImage: `repeating-linear-gradient(transparent 0 23px, ${C.line} 23px 24px)` }}
        />
      </motion.label>
    </div>
  )
}

/** 후기 — 겹쳐 쌓인 카드(11/30 확정): 옆으로 밀면 다음 후기 (튕기는 움직임은 스와이프에만) */
export function ReviewStack({ reviews }: { reviews: Review[] }) {
  const [i, setI] = useState(0)
  if (!reviews.length) return null
  const order = reviews.map((_, k) => reviews[(i + k) % reviews.length]).slice(0, 3)
  const onEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 60) setI((v) => (v + 1) % reviews.length)
  }
  return (
    <div className="relative mt-4 h-[168px]">
      <AnimatePresence initial={false}>
        {order
          .map((r, k) => (
            <motion.div
              key={`${(i + k) % reviews.length}`}
              drag={k === 0 && reviews.length > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={onEnd}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: k * 10, scale: 1 - k * 0.05, rotate: k === 0 ? 0 : k % 2 ? 3 : -3, zIndex: 3 - k }}
              exit={{ opacity: 0, x: 120, rotate: 8, transition: MOTION.exit }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="absolute inset-x-0 top-0 h-[148px] cursor-grab rounded-2xl bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.06)] active:cursor-grabbing"
            >
              <div className="t-cap flex items-center gap-2" style={{ color: C.ter }}>
                <span className="flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5" style={{ background: C.bg, color: C.sub }}>
                  <MoodIcon mood={r.mood} className="size-3.5" />
                  {MOOD[r.mood].label}
                </span>
                <span className="truncate">
                  {r.trip} | {r.user}
                </span>
              </div>
              <p className="t-body-m mt-3 line-clamp-3" style={{ fontWeight: 500 }}>
                {r.text}
              </p>
            </motion.div>
          ))
          .reverse()}
      </AnimatePresence>
      {reviews.length > 1 && (
        <p className="t-cap2 absolute right-1 -bottom-1 tabular" style={{ color: C.ter }}>
          {i + 1} / {reviews.length} · 옆으로 밀어 넘기기
        </p>
      )}
    </div>
  )
}

/** 후기 비교안(?rev=carousel) — Layro Reviews Carousel 벤치마킹: 다음 후기가 위로 살짝 비치게 쌓이고, 아래 점·화살표로 넘김 */
export function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  if (!reviews.length) return null
  const max = reviews.length - 1
  const go = (n: number) => setI(Math.min(Math.max(n, 0), max))
  const onEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(i + 1)
    else if (info.offset.x > 60) go(i - 1)
  }
  return (
    <div className="mt-4">
      <div className="relative h-[176px]" onKeyDown={(e) => (e.key === 'ArrowRight' ? go(i + 1) : e.key === 'ArrowLeft' ? go(i - 1) : null)}>
        {reviews.map((r, idx) => {
          const k = idx - i
          if (k > 2) return null
          const past = k < 0
          return (
            <motion.figure
              key={idx}
              aria-hidden={k !== 0}
              drag={k === 0 && reviews.length > 1 ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.5}
              onDragEnd={onEnd}
              initial={false}
              animate={{ y: reduce ? 0 : past ? 24 : k * -12, scale: reduce ? 1 : past ? 1 : 1 - k * 0.06, opacity: past ? 0 : 1 }}
              transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 250, damping: 24, mass: 0.6 }}
              className="absolute inset-x-0 bottom-0 h-[148px] cursor-grab rounded-2xl bg-white p-4 active:cursor-grabbing"
              style={{ zIndex: reviews.length - idx, pointerEvents: k === 0 ? 'auto' : 'none', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}
            >
              <span aria-hidden className="absolute top-2 right-4 text-[40px] leading-10 font-bold" style={{ color: C.line }}>
                “
              </span>
              <blockquote className="t-body-m line-clamp-3 pr-6" style={{ fontWeight: 500 }}>
                {r.text}
              </blockquote>
              <figcaption className="t-cap absolute inset-x-4 bottom-4 flex items-center gap-2 border-t pt-3" style={{ color: C.ter, borderColor: C.line }}>
                <span className="flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5" style={{ background: C.bg, color: C.sub }}>
                  <MoodIcon mood={r.mood} className="size-3.5" />
                  {MOOD[r.mood].label}
                </span>
                <span className="truncate">
                  {r.trip} | {r.user}
                </span>
              </figcaption>
            </motion.figure>
          )
        })}
      </div>
      {reviews.length > 1 && (
        <div className="mt-2 flex items-center justify-center gap-2">
          <button aria-label="이전 후기" disabled={i === 0} onClick={() => go(i - 1)} className="hit grid size-8 place-items-center rounded-full disabled:opacity-30" style={{ background: C.line }}>
            <ChevronLeft className="size-4" strokeWidth={1.8} />
          </button>
          <div className="flex items-center gap-1.5 px-2">
            {reviews.map((_, idx) => (
              <button key={idx} aria-label={`후기 ${idx + 1}`} aria-current={idx === i} onClick={() => go(idx)} className="hit grid h-8 place-items-center">
                <motion.span animate={{ width: idx === i ? 24 : 8 }} transition={MOTION.standard} className="block h-2 rounded-full" style={{ background: idx === i ? C.ink : C.line }} />
              </button>
            ))}
          </div>
          <button aria-label="다음 후기" disabled={i === max} onClick={() => go(i + 1)} className="hit grid size-8 place-items-center rounded-full disabled:opacity-30" style={{ background: C.line }}>
            <ChevronRight className="size-4" strokeWidth={1.8} />
          </button>
        </div>
      )}
    </div>
  )
}
