/*
 * 지도 검색 (11/30 새 화면) — 지도 위에서 펼치기
 * 벤치마킹: 21st Search-Expand Nav(돋보기가 검색창으로 커지고 최근 검색 카드가 펼쳐짐) ·
 *          Autocomplete(종류별로 묶은 결과) · Search Empty State(결과 없을 때 추천 칩 + 지우기)
 * 찾는 것: 내 살 것(상품 → 파는 가게) · 가게 이름 · 동네·역 · 여행자 발견(매거진 깃발)
 */
import { AnimatePresence, motion } from 'motion/react'
import { Clock, Flag, MapPin, Search, Store as StoreIcon, X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { STORES } from '@/lib/data'
import { useApp } from '@/lib/store'
import type { Find, Product, Store } from '@/lib/types'
import { C, MOTION, ProductImg } from './ui'

/** 동네·역 — 지도 타일이 있는 범위 안의 자리만 */
export const AREAS: { name: string; ja: string; at: [number, number] }[] = [
  { name: '시부야역', ja: '渋谷駅', at: [35.658, 139.7016] },
  { name: '우다가와초', ja: '宇田川町', at: [35.6605, 139.6975] },
  { name: '오쿠시부야', ja: '奥渋谷', at: [35.664, 139.693] },
  { name: '하라주쿠역', ja: '原宿駅', at: [35.6702, 139.7027] },
  { name: '진구마에', ja: '神宮前', at: [35.6695, 139.7065] },
  { name: '에비스', ja: '恵比寿', at: [35.6467, 139.71] },
  { name: '도쿄역', ja: '東京駅', at: [35.6812, 139.7671] },
  { name: '긴자', ja: '銀座', at: [35.6717, 139.765] },
  { name: '긴시초역', ja: '錦糸町駅', at: [35.6965, 139.8145] },
]

const SUGGEST = ['도쿄바나나', '로프트', '하라주쿠', '미피']
let RECENT: string[] = ['선크림', '시부야역'] // 세션 동안만 기억

const has = (q: string, ...xs: (string | undefined)[]) => xs.some((x) => x && x.toLowerCase().includes(q.toLowerCase()))

export function MapSearch({ onClose, onStore, onArea, onFind }: { onClose: () => void; onStore: (id: string, note?: string) => void; onArea: (at: [number, number]) => void; onFind: (f: Find) => void }) {
  const { tripProducts, finds } = useApp()
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const t = window.setTimeout(() => input.current?.focus(), 120)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', k)
    }
  }, [onClose])

  const t = q.trim()
  const products = t ? tripProducts.filter((p) => has(t, p.name, p.ja, p.brand)).slice(0, 4) : []
  const stores = t ? STORES.filter((s) => has(t, s.name, s.ja, s.kind, s.area)).slice(0, 4) : []
  const areas = t ? AREAS.filter((a) => has(t, a.name, a.ja)).slice(0, 3) : []
  const flags = t ? finds.filter((f) => f.city === '도쿄' && (f.photo || f.mine) && has(t, f.title, f.place, f.area, f.station)).slice(0, 4) : []
  const none = !!t && !products.length && !stores.length && !areas.length && !flags.length

  const remember = () => {
    if (t) RECENT = [t, ...RECENT.filter((x) => x !== t)].slice(0, 5)
  }
  const pickProduct = (p: Product) => {
    remember()
    const sold = STORES.filter((s) => p.storeIds.includes(s.id)).sort((a, b) => a.distance - b.distance)
    if (sold[0]) onStore(sold[0].id, `${p.name.split(' ')[0]} — ${sold.length}곳에서 팔아요, 가장 가까운 곳이에요`)
  }

  return (
    <div className="absolute inset-x-0 top-0 z-[20] px-4 pt-[env(safe-area-inset-top)]">
      {/* 돋보기가 커진 검색창 */}
      <div className="flex h-[60px] items-center">
        <motion.div layoutId="map-search" transition={MOTION.standard} className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-white pr-1 pl-4 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
          <Search className="size-5 shrink-0" strokeWidth={1.6} style={{ color: C.sub }} />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && remember()}
            placeholder="상품, 가게, 동네, 여행자 발견"
            aria-label="지도 검색"
            className="t-body-m h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#737370]"
            style={{ fontWeight: 500 }}
          />
          <button onClick={onClose} aria-label="검색 닫기" className="grid size-9 shrink-0 place-items-center rounded-full" style={{ background: C.line }}>
            <X className="size-4" strokeWidth={2} />
          </button>
        </motion.div>
      </div>

      {/* 펼쳐지는 결과 카드 */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={MOTION.standard} className="no-scrollbar mt-2 max-h-[min(440px,calc(100dvh-280px))] overflow-y-auto rounded-2xl bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
        <AnimatePresence mode="wait" initial={false}>
          {!t ? (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.fast}>
              {!!RECENT.length && (
                <Group label="최근 검색">
                  {RECENT.map((r) => (
                    <Row key={r} onClick={() => setQ(r)} icon={<Clock className="size-5" strokeWidth={1.6} style={{ color: C.ter }} />} title={r} />
                  ))}
                </Group>
              )}
              <p className="t-cap2 px-3 pt-3 pb-2" style={{ color: C.ter }}>
                이렇게 찾아보세요
              </p>
              <div className="flex flex-wrap gap-2 px-3 pb-3">
                {SUGGEST.map((s) => (
                  <button key={s} onClick={() => setQ(s)} className="t-label h-9 rounded-full px-3" style={{ background: C.bg }}>
                    {s}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : none ? (
            <motion.div key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.fast} className="px-3 py-6 text-center">
              <p className="t-body-m font-semibold">‘{t}’에 맞는 곳이 없어요</p>
              <p className="t-label mt-1" style={{ color: C.sub, fontWeight: 400 }}>
                이 말로 찾아보세요
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {SUGGEST.map((s) => (
                  <button key={s} onClick={() => setQ(s)} className="t-label h-9 rounded-full px-3" style={{ background: C.bg }}>
                    {s}
                  </button>
                ))}
              </div>
              <button onClick={() => setQ('')} className="hit t-cap mt-3 underline underline-offset-4" style={{ color: C.sub }}>
                검색 지우기
              </button>
            </motion.div>
          ) : (
            <motion.div key="res" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.fast}>
              {!!products.length && (
                <Group label="내 살 것">
                  {products.map((p) => {
                    const n = p.storeIds.length
                    return <Row key={p.id} onClick={() => pickProduct(p)} icon={<ProductImg p={p} className="max-h-8 max-w-8" />} title={<Hi text={p.name} q={t} />} sub={`${n}곳에서 팔아요`} />
                  })}
                </Group>
              )}
              {!!stores.length && (
                <Group label="가게">
                  {stores.map((s: Store) => (
                    <Row
                      key={s.id}
                      onClick={() => {
                        remember()
                        onStore(s.id)
                      }}
                      icon={<StoreIcon className="size-5" strokeWidth={1.6} />}
                      title={<Hi text={s.name} q={t} />}
                      sub={`${s.kind} · 도보 ${Math.max(1, Math.round(s.distance / 80))}분`}
                    />
                  ))}
                </Group>
              )}
              {!!areas.length && (
                <Group label="동네 · 역">
                  {areas.map((a) => (
                    <Row
                      key={a.name}
                      onClick={() => {
                        remember()
                        onArea(a.at)
                      }}
                      icon={<MapPin className="size-5" strokeWidth={1.6} />}
                      title={<Hi text={a.name} q={t} />}
                      sub={a.ja}
                    />
                  ))}
                </Group>
              )}
              {!!flags.length && (
                <Group label="여행자 발견">
                  {flags.map((f) => (
                    <Row
                      key={f.id}
                      onClick={() => {
                        remember()
                        onFind(f)
                      }}
                      icon={<Flag className="size-5" strokeWidth={1.6} />}
                      title={<Hi text={f.title} q={t} />}
                      sub={f.place}
                    />
                  ))}
                </Group>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="pb-1">
      <p className="t-cap2 px-3 pt-3 pb-1" style={{ color: C.ter }}>
        {label}
      </p>
      <ul>{children}</ul>
    </section>
  )
}

function Row({ icon, title, sub, onClick }: { icon: ReactNode; title: ReactNode; sub?: string; onClick: () => void }) {
  return (
    <li>
      <button onClick={onClick} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2 text-left active:bg-[#F4F4F2]">
        <span className="grid size-8 shrink-0 place-items-center" style={{ color: C.sub }}>
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="t-body-m block truncate" style={{ fontWeight: 400 }}>
            {title}
          </span>
          {sub && (
            <span className="t-cap block truncate" style={{ color: C.ter }}>
              {sub}
            </span>
          )}
        </span>
      </button>
    </li>
  )
}

/** 입력한 말과 맞는 부분만 굵게 */
function Hi({ text, q }: { text: string; q: string }) {
  const i = text.toLowerCase().indexOf(q.toLowerCase())
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <b className="font-bold">{text.slice(i, i + q.length)}</b>
      {text.slice(i + q.length)}
    </>
  )
}
