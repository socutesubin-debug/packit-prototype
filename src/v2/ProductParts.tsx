/*
 * 제품 상세 부분 비교안 (11/30) — 가격 · 환율 · 메모 · 후기
 * 지금 화면은 그대로 두고, ?price= ?memo= ?rev= 로 부분만 바꿔 비교한다.
 */
import { AnimatePresence, motion, type PanInfo } from 'motion/react'
import { ArrowLeftRight, Check, Pencil, X } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import type { Product, Review } from '@/lib/types'
import { NumberFlow } from './kit/NumberFlow'
import { MOOD, MoodIcon } from './Product2'
import { C, MOTION } from './ui'

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams()
export const PRICE_V = Q.get('price') || ''
export const MEMO_V = Q.get('memo') || ''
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

/** 가격① 한 카드: ¥ 크게 + 원화 작게 + 환율 한 줄 / 가격⇄: 누르면 원화가 크게 */
export function PriceCard({ p, swap }: { p: Product; swap?: boolean }) {
  const { rate } = useApp()
  const [won, setWon] = useState(false)
  const big = won ? toWon(p.price, rate) : p.price
  const small = won ? `¥${p.price.toLocaleString('ko-KR')}` : `약 ${toWon(p.price, rate).toLocaleString('ko-KR')}원`
  return (
    <section className="mt-6 rounded-2xl bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="t-label" style={{ color: C.ter }}>
            {won ? '원화로' : '현지 가격'}
          </p>
          <p className="mt-1 text-[32px] leading-10 font-bold tracking-[-0.03em] tabular">
            <NumberFlow value={big} prefix={won ? '' : '¥'} suffix={won ? '원' : ''} locales="ko-KR" />
          </p>
          <p className="t-body-m tabular" style={{ color: C.sub }}>
            {small}
          </p>
        </div>
        {swap && (
          <button onClick={() => setWon((v) => !v)} aria-label={won ? '엔화로 크게 보기' : '원화로 크게 보기'} className="grid size-11 shrink-0 place-items-center rounded-full" style={{ background: C.line }}>
            <motion.span animate={{ rotate: won ? 180 : 0 }} transition={MOTION.standard} className="grid place-items-center">
              <ArrowLeftRight className="size-5" strokeWidth={1.6} />
            </motion.span>
          </button>
        )}
      </div>
      <div className="t-label mt-4 flex items-center justify-between rounded-xl px-3" style={{ background: C.bg, color: C.sub }}>
        <span>환율</span>
        <RateEdit />
      </div>
    </section>
  )
}

/** 메모② 포스트잇: 흰 종이 + 테이프, 살짝 기울임. 누르면 쓰기 */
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

/** 메모③ 왼쪽 선 메모 상자 */
export function MemoCallout({ p }: { p: Product }) {
  const { update } = useApp()
  return (
    <label className="mt-6 block rounded-2xl bg-white py-4 pr-5 pl-4" style={{ boxShadow: `inset 4px 0 0 ${C.ink}` }}>
      <span className="t-cap2 block pl-2" style={{ color: C.ter }}>
        나만의 메모
      </span>
      <textarea value={p.memo} onChange={(e) => update(p.id, { memo: e.target.value })} placeholder="예: 엄마 선물 2개, 면세 받기" rows={1} className="t-body-m field-sizing-content mt-1 min-h-6 w-full resize-none bg-transparent pl-2 outline-none placeholder:text-[#737370]" style={{ fontWeight: 400 }} />
    </label>
  )
}

/** 후기② ③ 기분 비율 요약 */
export function ReviewSummary({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null
  const order: Review['mood'][] = ['good', 'soso', 'bad']
  const n = (m: Review['mood']) => reviews.filter((r) => r.mood === m).length
  const top = order.reduce((a, b) => (n(b) > n(a) ? b : a))
  return (
    <div className="mt-3 rounded-2xl bg-white p-4">
      <p className="t-body-m flex items-center gap-1 font-semibold">
        <MoodIcon mood={top} className="size-5" />
        {MOOD[top].label} {Math.round((n(top) / reviews.length) * 100)}%
        <span className="t-label ml-1" style={{ color: C.ter, fontWeight: 400 }}>
          · 후기 {reviews.length}개
        </span>
      </p>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full" style={{ background: C.line }}>
        {order.map((m) => (n(m) ? <span key={m} style={{ width: `${(n(m) / reviews.length) * 100}%`, background: MOOD[m].color }} /> : null))}
      </div>
      <div className="t-cap2 mt-2 flex gap-3" style={{ color: C.sub }}>
        {order.map((m) => (
          <span key={m} className="flex items-center gap-1">
            <span className="size-2 rounded-full" style={{ background: MOOD[m].color }} />
            {MOOD[m].label} {n(m)}
          </span>
        ))}
      </div>
    </div>
  )
}

/** 후기① 겹쳐 쌓인 카드: 옆으로 밀면 다음 후기 (튕기는 움직임은 스와이프에만) */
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
