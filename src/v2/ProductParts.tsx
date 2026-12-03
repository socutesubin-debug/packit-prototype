/*
 * 제품 상세 부분들 (11/30 확정) — 가격 · 환율 · 메모 · 후기
 */
import { motion } from 'motion/react'
import { Check, ChevronLeft, ChevronRight, Pencil, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useApp } from '@/lib/store'
import type { Product, Review } from '@/lib/types'
import { NumberFlow } from './kit/NumberFlow'
import { MOOD, MoodIcon } from './Product2'
import { C, MOTION } from './ui'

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

/** 메모 — 포스트잇(11/30 확정, 12/3 수빈: 기울임 없이 정면으로): 흰 종이 + 테이프. 누르면 쓰기 */
export function MemoSticky({ p }: { p: Product }) {
  const { update } = useApp()
  return (
    <div className="relative mt-8">
      <label className="relative block rounded-sm bg-white px-5 pt-6 pb-5 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
        <span aria-hidden className="absolute -top-2 left-1/2 h-5 w-20 -translate-x-1/2 rounded-[2px]" style={{ background: 'rgba(160,160,155,0.28)' }} />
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
      </label>
    </div>
  )
}

/** 후기 — 가로로 넘기는 카드(12/3 수빈: 겹치지 말고 가로 슬라이드). 다음 카드가 오른쪽에 살짝 보이고, 손가락으로 넘긴다. 아래 점은 지금 위치만 보여 준다 */
export function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const [i, setI] = useState(0)
  const row = useRef<HTMLDivElement>(null)
  if (!reviews.length) return null
  const onScroll = () => {
    const el = row.current
    if (!el) return
    const first = el.children[0] as HTMLElement | undefined
    const step = first ? first.offsetWidth + 12 : 1
    setI(Math.min(reviews.length - 1, Math.max(0, Math.round(el.scrollLeft / step))))
  }
  return (
    <div className="mt-4">
      <div ref={row} onScroll={onScroll} role="list" tabIndex={0} aria-label="구매 후기 · 옆으로 넘겨 보세요" className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {reviews.map((r, idx) => (
          <figure key={idx} role="listitem" className="relative h-[148px] w-[296px] shrink-0 snap-start rounded-2xl bg-white p-4">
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
          </figure>
        ))}
      </div>
      {reviews.length > 1 && (
        <div aria-hidden className="mt-4 flex h-2 items-center justify-center gap-1.5">
          {reviews.map((_, idx) => (
            <motion.span key={idx} animate={{ width: idx === i ? 24 : 8 }} transition={MOTION.standard} className="block h-2 rounded-full" style={{ background: idx === i ? C.ink : C.line }} />
          ))}
        </div>
      )}
    </div>
  )
}
