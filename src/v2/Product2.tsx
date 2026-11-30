import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Heart, ChevronRight, Luggage, MapPin, MessageSquareText, Pencil, Share2, ThumbsDown, ThumbsUp, X, Check } from 'lucide-react'
import { useState } from 'react'
import tokyoHero from '@/assets/products/tokyobanana-hero.png'
import { PHRASES } from '@/lib/data'
import { useApp } from '@/lib/store'
import type { Priority, Product, Review } from '@/lib/types'
import { cn } from '@/lib/utils'
import { celebrateCarry } from './celebrate'
import { BackButton, C, IconBtn, ProductImg, wonStr, yenStr, MOTION, SegTabs, Sheet2 } from './ui'
import { TalkCard } from './TalkCard'

/** 제품 상세 비교용: ?pri=a(이름 아래 세 칸 탭) | b(오른쪽 위 우선순위 칩 → 시트) */
const PRI = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('pri')) || ''
const PRI_LABEL: Record<Priority, string> = { must: '꼭 살래', maybe: '고민', skip: '안 살래' }

const HERO: Record<string, string> = { p1: tokyoHero }

export const MOOD: Record<Review['mood'], { label: string; color: string; up: boolean }> = {
  good: { label: '최고에요', color: C.best, up: true },
  soso: { label: '좋아요', color: C.good, up: true },
  bad: { label: '별로에요', color: C.bad, up: false },
}

export function MoodIcon({ mood, className }: { mood: Review['mood']; className?: string }) {
  const m = MOOD[mood]
  const I = m.up ? ThumbsUp : ThumbsDown
  return <I className={cn('size-4', className)} style={{ color: m.color, fill: m.color }} strokeWidth={1.4} />
}

export function Product2({ id, z }: { id: string; z: number }) {
  const { products, close, update, rate, notify, setTab, setMapFocus, closeAll, setPriority } = useApp()
  const p = products.find((x) => x.id === id)
  const [more, setMore] = useState(false)
  const [lang, setLang] = useState(false)
  const [priOpen, setPriOpen] = useState(false)
  if (!p) return null
  const hero = HERO[p.id.replace(/^o-/, '').split('-')[0]]
  return (
    <motion.div className="pk fixed inset-0 overflow-y-auto" style={{ zIndex: z, background: '#fff' }} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={MOTION.page}>
      <div className="relative mx-auto w-full max-w-[480px] pt-[env(safe-area-inset-top)]">
        {/* 상단 사진 364 */}
        <div className="relative h-[364px] bg-white">
          <header className="absolute inset-x-0 top-0 z-10 flex h-[60px] items-center justify-between px-5">
            <BackButton onClick={close} />
            <IconBtn label="공유" onClick={() => notify('링크를 복사했어요')} className="-mr-2">
              <Share2 className="size-6" strokeWidth={1.6} />
            </IconBtn>
          </header>
          <div className="grid h-full place-items-center pt-10">{hero ? <img src={hero} alt="" className="h-[300px] w-auto object-contain" /> : <ProductImg p={p} className="max-h-[240px] max-w-[260px]" />}</div>
        </div>

        <div className="relative -mt-4 rounded-t-[32px] px-5 pt-8 pb-[calc(108px+env(safe-area-inset-bottom))]" style={{ background: C.bg }}>
          {PRI ? (
            <>
              <div className="flex min-h-9 items-center justify-between gap-3">
                <span className="t-label" style={{ color: C.ter }}>
                  {p.brand}
                </span>
                {PRI === 'b' && (
                  <button onClick={() => setPriOpen(true)} className="hit t-label flex h-9 shrink-0 items-center gap-1 rounded-full px-3 font-semibold" style={{ background: C.line, color: C.ink }}>
                    {p.priority === 'must' && <Heart className="size-4" style={{ color: C.pinkLine, fill: C.pink }} />}
                    {p.priority ? PRI_LABEL[p.priority] : '우선순위 정하기'}
                    <ChevronDown className="size-4" strokeWidth={1.6} />
                  </button>
                )}
                {/* D: 홈 정렬과 같은 드롭다운 — 누르면 아래로 목록이 내려옴 */}
                {PRI === 'd' && (
                  <div className="relative shrink-0">
                    <button onClick={() => setPriOpen((v) => !v)} aria-expanded={priOpen} aria-haspopup="listbox" className="hit t-label flex h-9 items-center gap-1 rounded-full px-3 font-semibold" style={{ background: C.line, color: C.ink }}>
                      {p.priority === 'must' && <Heart className="size-4" style={{ color: C.pinkLine, fill: C.pink }} />}
                      {p.priority ? PRI_LABEL[p.priority] : '우선순위 정하기'}
                      <ChevronDown className={cn('size-4 transition', priOpen && 'rotate-180')} strokeWidth={1.6} />
                    </button>
                    <AnimatePresence>
                      {priOpen && (
                        <>
                          <motion.button aria-label="닫기" className="fixed inset-0 z-30 bg-black/15" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.fast} onClick={() => setPriOpen(false)} />
                          <motion.ul role="listbox" aria-label="우선순위" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={MOTION.fast} className="absolute top-11 right-0 z-40 w-[134px] rounded-2xl bg-white py-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
                            {(['must', 'maybe', 'skip'] as const).map((v) => (
                              <li key={v}>
                                <button
                                  role="option"
                                  aria-selected={p.priority === v}
                                  onClick={() => {
                                    if (v !== p.priority) {
                                      setPriority(p.id, v)
                                      notify(`${PRI_LABEL[v]}로 옮겼어요`)
                                    }
                                    setPriOpen(false)
                                  }}
                                  className="t-label flex h-11 w-full items-center gap-1 px-3 text-left"
                                  style={{ color: p.priority === v ? C.ink : C.gray, fontWeight: p.priority === v ? 600 : 500 }}
                                >
                                  {v === 'must' && <Heart className="size-4" style={{ color: C.pinkLine, fill: p.priority === 'must' ? C.pink : 'none' }} />}
                                  {PRI_LABEL[v]}
                                  {p.priority === v && <Check className="ml-auto size-4" strokeWidth={2} />}
                                </button>
                              </li>
                            ))}
                          </motion.ul>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                )}
                {/* B-1: 칩을 누르면 그 자리에서 세 칩으로 펼쳐짐 */}
                {PRI === 'b1' && (
                  <motion.div layout transition={MOTION.standard} className="flex shrink-0 gap-1 rounded-full p-0" role="radiogroup" aria-label="우선순위">
                    {(priOpen ? (['must', 'maybe', 'skip'] as const) : p.priority ? [p.priority] : []).map((v) => (
                      <motion.button
                        layout
                        key={v}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={MOTION.standard}
                        role="radio"
                        aria-checked={p.priority === v}
                        onClick={() => {
                          if (!priOpen) return setPriOpen(true)
                          if (v !== p.priority) {
                            setPriority(p.id, v)
                            notify(`${PRI_LABEL[v]}로 옮겼어요`)
                          }
                          setPriOpen(false)
                        }}
                        className="hit t-label flex h-9 items-center gap-1 rounded-full px-3 font-semibold"
                        style={p.priority === v && priOpen ? { background: C.ink, color: '#fff' } : { background: C.line, color: C.ink }}
                      >
                        {v === 'must' && <Heart className="size-4" style={{ color: C.pinkLine, fill: C.pink }} />}
                        {PRI_LABEL[v]}
                        {!priOpen && <ChevronDown className="size-4" strokeWidth={1.6} />}
                      </motion.button>
                    ))}
                    {!priOpen && !p.priority && (
                      <button onClick={() => setPriOpen(true)} className="hit t-label flex h-9 items-center gap-1 rounded-full px-3 font-semibold" style={{ background: C.line }}>
                        우선순위 정하기 <ChevronDown className="size-4" strokeWidth={1.6} />
                      </button>
                    )}
                  </motion.div>
                )}
              </div>
              <h1 className="t-h3 mt-1" style={{ fontWeight: 700 }}>
                {p.name}
              </h1>
              <p className="t-label mt-2 flex items-center gap-1" style={{ color: C.sub, fontWeight: 400 }}>
                <ThumbsUp className="size-4" strokeWidth={1.6} />
                여행자 {p.pickRate}%가 골랐어요
              </p>
              {PRI === 'c' && (
                <div className="mt-4 flex gap-2" role="radiogroup" aria-label="우선순위">
                  {(['must', 'maybe', 'skip'] as const).map((v) => (
                    <button
                      key={v}
                      role="radio"
                      aria-checked={p.priority === v}
                      onClick={() => {
                        setPriority(p.id, v)
                        notify(`${PRI_LABEL[v]}로 옮겼어요`)
                      }}
                      className="hit t-label flex h-9 items-center gap-1 rounded-full px-3 font-semibold"
                      style={p.priority === v ? { background: C.ink, color: '#fff' } : { background: '#fff', color: C.ink, boxShadow: `inset 0 0 0 1px ${C.g4}` }}
                    >
                      {v === 'must' && <Heart className="size-4" style={{ color: C.pinkLine, fill: p.priority === 'must' ? C.pink : 'none' }} />}
                      {PRI_LABEL[v]}
                    </button>
                  ))}
                </div>
              )}
              {PRI === 'a' && (
                <SegTabs
                  fill
                  className="mt-6"
                  label="우선순위"
                  items={(['must', 'maybe', 'skip'] as const).map((v) => ({
                    v,
                    label:
                      v === 'must' ? (
                        <span className="flex items-center gap-1">
                          <Heart className="size-4" style={{ color: C.pinkLine, fill: p.priority === 'must' ? C.pink : 'none' }} />꼭 살래
                        </span>
                      ) : (
                        PRI_LABEL[v]
                      ),
                  }))}
                  value={(p.priority ?? '') as Priority}
                  onChange={(v) => {
                    setPriority(p.id, v)
                    notify(`${PRI_LABEL[v]}로 옮겼어요`)
                  }}
                />
              )}
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="t-label" style={{ color: C.ter }}>
                  {p.brand}
                </span>
                <span className="t-label flex h-7 items-center gap-1 rounded-full px-3 text-white" style={{ background: C.ink }} title="여행자 추천률">
                  <ThumbsUp className="size-4 fill-white" strokeWidth={1.4} />
                  {p.pickRate}%
                </span>
              </div>
              <h1 className="t-h3 mt-2" style={{ fontWeight: 700 }}>
                {p.name}
              </h1>
            </>
          )}

          <div className="mt-6 grid grid-cols-2 gap-4">
            <PriceBox label="현지 가격" value={yenStr(p.price)} />
            <PriceBox label="구매 예상 가격" value={wonStr(p.price, rate)} />
          </div>
          <div className="t-cap mt-3 flex items-center justify-between" style={{ color: C.ter }}>
            <span>환율 기준 100엔 = {rate}원</span>
            <button onClick={() => notify('환율은 매일 아침 자동으로 바뀌어요')} className="hit flex items-center gap-1" style={{ color: C.sub }}>
              <Pencil className="size-4" strokeWidth={1.6} /> 환율 수정
            </button>
          </div>

          <p className={cn('t-body-m mt-6', !more && 'line-clamp-3')} style={{ color: C.ter, fontWeight: 400, lineHeight: '26px' }}>
            {p.desc}
          </p>
          {!more && (
            <button onClick={() => setMore(true)} className="hit t-label mt-1 underline underline-offset-4">
              더보기
            </button>
          )}

          <textarea value={p.memo} onChange={(e) => update(p.id, { memo: e.target.value })} placeholder="메모를 남겨보세요." rows={1} className="t-body-m field-sizing-content mt-6 min-h-[52px] w-full resize-none rounded-xl bg-white px-5 py-4 outline-none placeholder:text-[#737370]" style={{ fontWeight: 400 }} />

          <button className="hit t-body-m mt-8 flex items-center gap-1 font-semibold">
            구매 후기 <ChevronRight className="size-5" strokeWidth={1.6} />
          </button>
          {p.reviews.length ? (
            <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
              {p.reviews.map((r, i) => (
                <div key={i} className="w-[226px] shrink-0 rounded-xl bg-white p-4">
                  <div className="t-cap flex items-center gap-2" style={{ color: C.ter }}>
                    <span className="flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 whitespace-nowrap" style={{ borderColor: C.line, color: C.sub }}>
                      <MoodIcon mood={r.mood} className="size-3.5" />
                      {MOOD[r.mood].label}
                    </span>
                    <span className="truncate">
                      {r.trip} | {r.user}
                    </span>
                  </div>
                  <p className="t-label mt-3 line-clamp-3" style={{ fontWeight: 500 }}>
                    {r.text}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="t-label mt-3" style={{ color: C.ter }}>
              아직 후기가 없어요
            </p>
          )}
          <button className="t-label mt-4 h-11 w-full rounded-lg font-semibold" style={{ background: C.line }}>
            후기 모두보기
          </button>
        </div>

        {/* 하단 바 */}
        <div className="fixed inset-x-0 bottom-0 z-10 bg-white shadow-[inset_0_1px_0_#EDEDED]">
          <div className="mx-auto flex max-w-[480px] items-center gap-2 px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))]">
            <IconBtn label="현지어 카드" onClick={() => setLang(true)} className="rounded-lg border bg-white" style={{ borderColor: C.g4 }}>
              <MessageSquareText className="size-5" strokeWidth={1.6} />
            </IconBtn>
            <IconBtn
              label="지도에서 보기"
              onClick={() => {
                setMapFocus(p.storeIds[0] ?? null)
                closeAll()
                setTab('map')
              }}
              className="rounded-lg border bg-white"
              style={{ borderColor: C.g4 }}
            >
              <MapPin className="size-5" strokeWidth={1.6} />
            </IconBtn>
            <button
              onClick={() => {
                update(p.id, { purchased: !p.purchased })
                if (!p.purchased) celebrateCarry()
                notify(p.purchased ? '구매를 취소했어요' : '캐리어에 담았어요')
              }}
              aria-pressed={p.purchased}
              aria-label={p.purchased ? '구매 완료 · 누르면 구매 취소' : '샀어요'}
              className="t-body-l flex h-12 flex-1 items-center justify-center gap-2 rounded-lg transition"
              style={p.purchased ? { background: C.soft, color: C.ink } : { background: C.btn, color: '#fff' }}
            >
              {p.purchased ? <Check className="size-5" strokeWidth={2} /> : <Luggage className="size-5" strokeWidth={1.6} />}
              {p.purchased ? '구매 완료' : '샀어요'}
            </button>
          </div>
        </div>
      </div>
      {PRI === 'b' && (
        <Sheet2 open={priOpen} onClose={() => setPriOpen(false)} title="우선순위">
          <div className="flex flex-col gap-2">
            {(['must', 'maybe', 'skip'] as const).map((v) => (
              <button
                key={v}
                onClick={() => {
                  setPriority(p.id, v)
                  setPriOpen(false)
                  notify(`${PRI_LABEL[v]}로 옮겼어요`)
                }}
                className="t-body-m flex h-14 items-center gap-2 rounded-2xl px-4 text-left font-semibold"
                style={{ background: p.priority === v ? C.line : '#fff', boxShadow: `inset 0 0 0 1px ${C.line}` }}
              >
                {v === 'must' && <Heart className="size-5" style={{ color: C.pinkLine, fill: C.pink }} />}
                {PRI_LABEL[v]}
                {p.priority === v && <Check className="ml-auto size-5" strokeWidth={2} />}
              </button>
            ))}
          </div>
        </Sheet2>
      )}
      {lang && (
        <TalkCard label="점원에게 이 화면을 보여주세요" lines={PHRASES} context={`상품: ${p.brand} ${p.ja}`} onClose={() => setLang(false)}>
          <div className="mt-6 flex items-center gap-4 rounded-2xl bg-white p-3">
            <span className="grid size-16 shrink-0 place-items-center">
              <ProductImg p={p} className="max-h-16 max-w-16" />
            </span>
            <span className="min-w-0">
              <span className="t-cap2 block" style={{ color: C.ter }}>
                {p.brand}
              </span>
              <span lang="ja" className="t-body-m mt-1 block font-bold">
                {p.ja}
              </span>
            </span>
          </div>
        </TalkCard>
      )}
    </motion.div>
  )
}

function PriceBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white px-4 py-4">
      <p className="t-label" style={{ color: C.ter }}>
        {label}
      </p>
      <p className="t-h3 mt-2 tabular" style={{ fontWeight: 700 }}>
        {value}
      </p>
    </div>
  )
}
