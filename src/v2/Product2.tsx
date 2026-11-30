import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Heart, ChevronRight, Luggage, MessageSquareText, Pencil, Share2, ThumbsDown, ThumbsUp, X, Check } from 'lucide-react'
import { useState } from 'react'
import tokyoHero from '@/assets/products/tokyobanana-hero.png'
import { PHRASES } from '@/lib/data'
import { useApp } from '@/lib/store'
import type { Priority, Product, Review } from '@/lib/types'
import { cn } from '@/lib/utils'
import { celebrateCarry } from './celebrate'
import { BackButton, C, IconBtn, ProductImg, wonStr, yenStr, MOTION } from './ui'
import { TalkCard } from './TalkCard'

const PRI_LABEL: Record<Priority, string> = { must: '꼭 살래', maybe: '고민', skip: '안 살래' }

/** 감도 비교용: ?look=v2 — 10장 감도 기준(물건이 주인공 · 큰 숫자 · 검은 알약 하나)을 적용한 안 */
const LOOK2 = typeof location !== 'undefined' && new URLSearchParams(location.search).get('look') === 'v2'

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
  const { products, close, update, rate, notify, setPriority } = useApp()
  const p = products.find((x) => x.id === id)
  const [more, setMore] = useState(false)
  const [lang, setLang] = useState(false)
  const [priOpen, setPriOpen] = useState(false)
  if (!p) return null
  const hero = HERO[p.id.replace(/^o-/, '').split('-')[0]]
  return (
    <motion.div className="pk fixed inset-0 overflow-y-auto" style={{ zIndex: z, background: '#fff' }} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={MOTION.page}>
      <div className="relative mx-auto w-full max-w-[480px] pt-[env(safe-area-inset-top)]">
        {/* 상단 사진 364 — v2: 연한 회색 위에 물건이 크게, 살짝 기울어 아래 판으로 걸쳐 나옴 */}
        <div className={cn('relative h-[364px]', LOOK2 ? 'z-[1]' : 'bg-white')} style={LOOK2 ? { background: C.bg } : undefined}>
          <header className="absolute inset-x-0 top-0 z-10 flex h-[60px] items-center justify-between px-5">
            <BackButton onClick={close} />
            <IconBtn label="공유" onClick={() => notify('링크를 복사했어요')} className="-mr-2">
              <Share2 className="size-6" strokeWidth={1.6} />
            </IconBtn>
          </header>
          {LOOK2 ? (
            <div className="pointer-events-none absolute inset-x-0 top-[56px] flex h-[300px] justify-center">
              <motion.div initial={{ y: 24, rotate: 0, opacity: 0 }} animate={{ y: 0, rotate: -4, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.12 }} className="relative flex h-full items-end">
                {hero ? <img src={hero} alt="" className="h-[280px] w-auto object-contain drop-shadow-[0_24px_24px_rgba(0,0,0,0.12)]" /> : <ProductImg p={p} className="max-h-[272px] max-w-[260px] drop-shadow-[0_24px_24px_rgba(0,0,0,0.12)]" />}
              </motion.div>
            </div>
          ) : (
            <div className="grid h-full place-items-center pt-10">{hero ? <img src={hero} alt="" className="h-[300px] w-auto object-contain" /> : <ProductImg p={p} className="max-h-[240px] max-w-[260px]" />}</div>
          )}
        </div>

        <div className={cn('relative rounded-t-[32px] px-5 pb-[calc(108px+env(safe-area-inset-bottom))]', LOOK2 ? '-mt-8 pt-12' : '-mt-4 pt-8')} style={{ background: LOOK2 ? '#fff' : C.bg }}>
          <div className="flex min-h-9 items-center justify-between gap-3">
            <span className="t-label" style={{ color: C.ter }}>
              {p.brand}
            </span>
            {/* 우선순위: 홈 정렬과 같은 드롭다운 (11/30 확정) */}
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
          </div>
          <h1 className={cn('mt-1', LOOK2 ? 't-h2' : 't-h3')} style={{ fontWeight: 700 }}>
            {p.name}
          </h1>
          <p className="t-label mt-2 flex items-center gap-1" style={{ color: C.sub, fontWeight: 400 }}>
            <ThumbsUp className="size-4" strokeWidth={1.6} />
            여행자 {p.pickRate}%가 골랐어요
          </p>
          {/* 일본어 상품명 — 진열대 포장 글자와 맞춰 보기 */}
          <p lang="ja" className="t-label mt-1" style={{ color: C.ter, fontWeight: 400 }}>
            {p.ja}
          </p>

          {LOOK2 ? (
            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-[40px] leading-[48px] font-bold tracking-[-0.04em] tabular">{yenStr(p.price)}</span>
              <span className="t-body-m tabular" style={{ color: C.sub }}>
                {wonStr(p.price, rate)}
              </span>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4">
              <PriceBox label="현지 가격" value={yenStr(p.price)} />
              <PriceBox label="원화로" value={wonStr(p.price, rate)} />
            </div>
          )}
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

          <textarea value={p.memo} onChange={(e) => update(p.id, { memo: e.target.value })} placeholder="메모를 남겨보세요." rows={1} className="t-body-m field-sizing-content mt-6 min-h-[52px] w-full resize-none rounded-2xl px-5 py-4 outline-none placeholder:text-[#737370]" style={{ fontWeight: 400, background: LOOK2 ? C.bg : '#fff' }} />

          {/* 후기 제목은 글자만, 전체 보기는 아래 버튼 하나로 */}
          <h2 className="t-body-m mt-8 font-semibold">
            구매 후기 <span style={{ color: C.ter }}>{p.reviews.length}</span>
          </h2>
          {p.reviews.length ? (
            <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
              {p.reviews.map((r, i) => (
                <div key={i} className="w-[226px] shrink-0 rounded-2xl p-4" style={{ background: LOOK2 ? C.bg : '#fff' }}>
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
          {!!p.reviews.length && (
            <button onClick={() => notify('후기 전체 화면은 곧 열려요')} className="t-label mt-4 h-11 w-full rounded-lg font-semibold" style={{ background: C.line }}>
              후기 모두보기
            </button>
          )}
        </div>

        {/* 하단 바 */}
        <div className={cn('fixed inset-x-0 bottom-0 z-10', LOOK2 ? '' : 'bg-white shadow-[inset_0_1px_0_#EDEDED]')} style={LOOK2 ? { background: 'linear-gradient(to top, #fff 72%, rgba(255,255,255,0))' } : undefined}>
          <div className="mx-auto flex max-w-[480px] items-center gap-2 px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))]">
            <button onClick={() => setLang(true)} className={cn('t-body-l flex h-12 flex-1 items-center justify-center gap-2 font-semibold', LOOK2 ? 'rounded-full bg-white' : 'rounded-lg')} style={LOOK2 ? { color: C.ink, boxShadow: `inset 0 0 0 1px ${C.g4}` } : { background: C.line, color: C.ink }}>
              <MessageSquareText className="size-5" strokeWidth={1.6} /> 현지어 카드
            </button>
            <button
              onClick={() => {
                update(p.id, { purchased: !p.purchased })
                if (!p.purchased) celebrateCarry()
                notify(p.purchased ? '구매를 취소했어요' : '캐리어에 담았어요')
              }}
              aria-pressed={p.purchased}
              aria-label={p.purchased ? '구매 완료 · 누르면 구매 취소' : '샀어요'}
              className={cn('t-body-l flex h-12 flex-1 items-center justify-center gap-2 transition', LOOK2 ? 'rounded-full' : 'rounded-lg')}
              style={p.purchased ? { background: C.soft, color: C.ink } : { background: C.btn, color: '#fff' }}
            >
              {p.purchased ? <Check className="size-5" strokeWidth={2} /> : <Luggage className="size-5" strokeWidth={1.6} />}
              {p.purchased ? '구매 완료' : '샀어요'}
            </button>
          </div>
        </div>
      </div>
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
