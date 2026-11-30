/*
 * 후기 모두보기 (11/30 확정) — 요약 막대: 위에 '○%가 추천했어요' 크게 + 평가별 막대(누르면 그 평가만 보기)
 * 21st Rating With Review Summary · Review Filter Bars 벤치마킹
 */
import { motion } from 'motion/react'
import { useState } from 'react'
import { useApp } from '@/lib/store'
import type { Review } from '@/lib/types'
import { MOOD, MoodIcon } from './Product2'
import { BackButton, C, MOTION } from './ui'

const MOODS: Review['mood'][] = ['good', 'soso', 'bad']

export function Reviews2({ id, z }: { id: string; z: number }) {
  const { products, close } = useApp()
  const p = products.find((x) => x.id === id)
  const [f, setF] = useState<Review['mood'] | 'all'>('all')
  if (!p) return null
  const rs = p.reviews
  const count = (m: Review['mood']) => rs.filter((r) => r.mood === m).length
  const up = rs.filter((r) => MOOD[r.mood].up).length
  const pct = rs.length ? Math.round((up / rs.length) * 100) : 0
  const list = f === 'all' ? rs : rs.filter((r) => r.mood === f)
  return (
    <motion.div className="pk fixed inset-0 overflow-y-auto" style={{ zIndex: z, background: C.bg }} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={MOTION.page}>
      <div className="mx-auto w-full max-w-[480px] px-5 pt-[env(safe-area-inset-top)] pb-[calc(48px+env(safe-area-inset-bottom))]">
        <header className="-mx-5 flex h-[60px] items-center px-5">
          <BackButton onClick={close} circle />
        </header>
        <p className="t-label mt-2 truncate" style={{ color: C.ter }}>
          {p.name}
        </p>
        <h1 className="t-h2 mt-1">
          구매 후기 <span style={{ color: C.ter }}>{rs.length}</span>
        </h1>

        <section className="mt-6 rounded-2xl bg-white p-5">
          <div className="flex items-baseline gap-0.5">
            <span className="text-[32px] leading-10 font-bold tracking-[-0.03em] tabular">{pct}%</span>
            <span className="t-body-m" style={{ color: C.sub, fontWeight: 500 }}>
              가 추천했어요
            </span>
          </div>
          <ul className="mt-4 flex flex-col gap-1">
            {MOODS.map((m) => {
              const n = count(m)
              const on = f === m
              return (
                <li key={m}>
                  <button onClick={() => setF(on ? 'all' : m)} aria-pressed={on} className="flex h-11 w-full items-center gap-3 rounded-xl px-2 transition-colors" style={{ background: on ? C.bg : 'transparent' }}>
                    <span className="t-label flex w-[88px] shrink-0 items-center gap-1" style={{ color: C.ink, fontWeight: on ? 700 : 500 }}>
                      <MoodIcon mood={m} className="size-4" />
                      {MOOD[m].label}
                    </span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: C.line }}>
                      <motion.span className="block h-full rounded-full" initial={{ width: 0 }} animate={{ width: rs.length ? `${(n / rs.length) * 100}%` : 0 }} transition={MOTION.page} style={{ background: C.ink }} />
                    </span>
                    <span className="t-label w-6 shrink-0 text-right tabular" style={{ color: C.sub }}>
                      {n}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          {f !== 'all' && (
            <button onClick={() => setF('all')} className="hit t-cap mt-2 underline underline-offset-4" style={{ color: C.sub }}>
              전체 후기 보기
            </button>
          )}
        </section>

        <ul className="mt-4 flex flex-col gap-2">
          {list.map((r, i) => (
            <motion.li key={`${f}-${i}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...MOTION.standard, delay: Math.min(i, 6) * 0.04 }} className="rounded-2xl bg-white p-4">
              <div className="t-cap flex items-center gap-2" style={{ color: C.ter }}>
                <span className="flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5" style={{ background: C.bg, color: C.sub }}>
                  <MoodIcon mood={r.mood} className="size-3.5" />
                  {MOOD[r.mood].label}
                </span>
                <span className="truncate">
                  {r.trip} | {r.user}
                </span>
              </div>
              <p className="t-body-m mt-3" style={{ fontWeight: 500, lineHeight: '24px' }}>
                {r.text}
              </p>
            </motion.li>
          ))}
        </ul>
        {!list.length && (
          <p className="t-label mt-6 text-center" style={{ color: C.ter }}>
            이 평가의 후기는 아직 없어요
          </p>
        )}
      </div>
    </motion.div>
  )
}
