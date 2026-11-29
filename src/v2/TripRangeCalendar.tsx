/**
 * 여행 일정 고르기 — 기간을 한 덩어리 알약으로 칠하는 달력.
 *
 * 범위 알약(주가 바뀌어도 이어지는 clip-path), 끌어서 고르기, 방향키 이동은
 * Layro의 kokonut-labs/stay-picker(@dorianbaffier, MIT, https://kokonutui.com)를 바탕으로 했다.
 * 숙박 가격·매진·최소 숙박·예약 버튼은 빼고, 한국어 표기와 Packit 토큰(색·타입 스케일·짝수 값)으로 바꿨다.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react'
import { TODAY } from '@/lib/utils'
import { C } from './ui'

const DAY_MS = 86_400_000
const WEEK = ['월', '화', '수', '목', '금', '토', '일']
/** 한 주 줄 높이(px). 날짜 원은 44, 알약 높이도 44 */
const ROW = 48
const PILL = 44

export type Range = { start?: string; end?: string }

const dayOf = (y: number, m: number, d: number) => Date.UTC(y, m, d) / DAY_MS
const isoOf = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10)
const toDay = (iso?: string) => {
  if (!iso) return null
  const [y, m, d] = iso.split('-').map(Number)
  return dayOf(y, m - 1, d)
}
const md = (day: number) => {
  const d = new Date(day * DAY_MS)
  return `${d.getUTCMonth() + 1}.${d.getUTCDate()}`
}

/** "12.3 – 12.7 · 4박 5일" */
export function rangeLabel(r: Range) {
  const s = toDay(r.start)
  const e = toDay(r.end)
  if (s === null) return null
  if (e === null) return `${md(s)} 출발 · 돌아오는 날을 골라 주세요`
  const n = e - s
  return n === 0 ? `${md(s)} · 당일` : `${md(s)} – ${md(e)} · ${n}박 ${n + 1}일`
}

interface Segment {
  row: number
  from: number
  to: number
  roundLeft: boolean
  roundRight: boolean
}

/** 기간을 주 줄마다 한 조각씩 자른다 */
function segmentsFor(start: number | null, end: number | null, first: number, daysIn: number, lead: number) {
  const out: Segment[] = []
  if (start === null || end === null) return out
  const a = Math.max(start, first)
  const b = Math.min(end, first + daysIn - 1)
  const ia = a - first + lead
  const ib = b - first + lead
  for (let row = Math.floor(ia / 7); a <= b && row <= Math.floor(ib / 7); row++) {
    const from = Math.max(ia, row * 7)
    const to = Math.min(ib, row * 7 + 6)
    out.push({ row, from: from % 7, to: to % 7, roundLeft: from === ia && a === start, roundRight: to === ib && b === end })
  }
  return out
}

/** 한 조각을 전체 폭 막대 위의 clip으로 — GPU로 늘고 줄어든다 */
function clipFor(s: Segment) {
  const left = (s.from / 7) * 100
  const right = 100 - ((s.to + 1) / 7) * 100
  const l = s.roundLeft ? '22px' : '0px'
  const r = s.roundRight ? '22px' : '0px'
  return `inset(0% ${right}% 0% ${left}% round ${l} ${r} ${r} ${l})`
}

const STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

export function TripRangeCalendar({ value, onChange }: { value: Range; onChange: (v: Range) => void }) {
  const reduce = Boolean(useReducedMotion())
  const today = dayOf(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate())
  const [view, setView] = useState(() => {
    const s = value.start ? new Date(value.start) : TODAY
    return { year: s.getFullYear(), month: s.getMonth() }
  })
  const [dir, setDir] = useState(1)
  const [hover, setHover] = useState<number | null>(null)
  const dragging = useRef(false)
  /** 방금 누른 손가락이 출발일을 새로 찍었는지 (같은 클릭이 바로 당일 여행으로 확정되지 않게) */
  const justBegan = useRef(false)
  const root = useRef<HTMLDivElement>(null)

  const start = toDay(value.start)
  const end = toDay(value.end)
  const first = dayOf(view.year, view.month, 1)
  const daysIn = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate()
  const lead = (new Date(first * DAY_MS).getUTCDay() + 6) % 7
  const rows = Math.ceil((lead + daysIn) / 7)
  const days = Array.from({ length: daysIn }, (_, i) => first + i)

  const picking = start !== null && end === null
  const shownEnd = picking && hover !== null && hover >= start ? hover : end

  const begin = (day: number) => onChange({ start: isoOf(day) })
  const choose = (day: number) => {
    if (day < today) return
    if (start === null || end !== null || day < start) return begin(day)
    onChange({ start: isoOf(start), end: isoOf(day) })
    setHover(null)
  }

  const dayAt = (e: PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-day]')
    return el ? Number(el.dataset.day) : null
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const day = dayAt(e)
    if (day === null || day < today) return
    dragging.current = true
    justBegan.current = start === null || end !== null || day < start
    if (justBegan.current) begin(day)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const day = dayAt(e)
    if (day !== null && picking) setHover(day)
  }
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    dragging.current = false
    const day = dayAt(e)
    const s = toDay(value.start)
    // 누른 날과 다른 날에서 손을 떼면 그 날까지 / 같은 날이면 출발일만 고른 상태로 둔다
    if (day !== null && s !== null && day > s && toDay(value.end) === null) choose(day)
  }

  const go = (d: number) => {
    setDir(d)
    setView(({ year, month }) => {
      const m = month + d
      return { year: year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 }
    })
  }
  const canPrev = first > dayOf(TODAY.getFullYear(), TODAY.getMonth(), 1)

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, day: number) => {
    if (e.key in STEP) {
      e.preventDefault()
      const next = Math.max(today, day + STEP[e.key])
      const focus = () => root.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus()
      if (next < first || next >= first + daysIn) {
        go(next < first ? -1 : 1)
        requestAnimationFrame(focus)
      } else focus()
      if (picking) setHover(next)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      // 출발일을 다시 누르면 당일 여행
      if (picking && day === start) onChange({ start: isoOf(day), end: isoOf(day) })
      else choose(day)
    }
  }

  const segments = segmentsFor(start, shownEnd, first, daysIn, lead)
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, duration: 0.35, bounce: 0 }
  const fade = { duration: reduce ? 0 : 0.18 }
  const tabDay = start !== null && start >= first && start < first + daysIn ? start : Math.max(first, today)

  return (
    <div ref={root} className="rounded-2xl bg-white px-3 pt-2 pb-3 select-none">
      <div className="flex h-11 items-center justify-between">
        <button aria-label="이전 달" disabled={!canPrev} onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full disabled:opacity-30">
          <ChevronLeft className="size-6" strokeWidth={1.6} />
        </button>
        <div className="relative h-6 flex-1 overflow-hidden text-center">
          <AnimatePresence custom={dir} initial={false} mode="popLayout">
            <motion.p key={`${view.year}-${view.month}`} className="t-body-l" initial={{ opacity: 0, x: 12 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 * dir }} transition={fade}>
              {view.year}년 {view.month + 1}월
            </motion.p>
          </AnimatePresence>
        </div>
        <button aria-label="다음 달" onClick={() => go(1)} className="grid size-11 place-items-center rounded-full">
          <ChevronRight className="size-6" strokeWidth={1.6} />
        </button>
      </div>

      <div className="t-cap mt-2 grid grid-cols-7 text-center" style={{ color: C.ter }}>
        {WEEK.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>

      <AnimatePresence custom={dir} initial={false} mode="popLayout">
        <motion.div key={`${view.year}-${view.month}`} className="mt-2" initial={{ opacity: 0, x: 16 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 * dir }} transition={fade}>
          <div
            className="relative touch-none"
            style={{ height: rows * ROW }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={() => setHover(null)}
            onPointerCancel={() => (dragging.current = false)}
          >
            {/* 기간 알약: 줄마다 한 조각, 진짜 시작·끝에서만 둥글게 */}
            {segments.map((s) => (
              <motion.div
                key={s.row}
                aria-hidden
                className="pointer-events-none absolute inset-x-0"
                style={{ top: s.row * ROW + (ROW - PILL) / 2, height: PILL, background: picking ? '#F4F4F6' : C.line }}
                initial={{ clipPath: clipFor({ ...s, to: s.from, roundLeft: true, roundRight: true }), opacity: 0 }}
                animate={{ clipPath: clipFor(s), opacity: 1 }}
                transition={{ ...spring, opacity: fade }}
              />
            ))}
            {days.map((day, i) => {
              const cell = i + lead
              const past = day < today
              const edge = day === start || day === end || (!picking && day === shownEnd)
              const hoverEnd = picking && day === shownEnd && day !== start
              return (
                <button
                  key={day}
                  type="button"
                  data-day={past ? undefined : day}
                  disabled={past}
                  aria-label={`${md(day)}${past ? ', 지난 날' : ''}`}
                  aria-pressed={edge}
                  tabIndex={day === tabDay ? 0 : -1}
                  onKeyDown={(e) => onKey(e, day)}
                  onClick={() => {
                    // 출발일을 한 번 더 누르면 당일 여행
                    if (justBegan.current) return void (justBegan.current = false)
                    if (picking && day === start) onChange({ start: isoOf(day), end: isoOf(day) })
                  }}
                  className="group absolute grid place-items-center outline-none"
                  style={{ left: `${((cell % 7) / 7) * 100}%`, top: Math.floor(cell / 7) * ROW, width: `${100 / 7}%`, height: ROW }}
                >
                  <span
                    className="t-body-m grid size-11 place-items-center rounded-full tabular transition-colors group-focus-visible:ring-2"
                    style={{
                      background: edge ? C.btn : undefined,
                      color: edge ? '#fff' : past ? C.g3 : C.ink,
                      fontWeight: edge ? 600 : 500,
                      boxShadow: hoverEnd ? `inset 0 0 0 2px ${C.btn}` : undefined,
                    }}
                  >
                    {i + 1}
                  </span>
                </button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
