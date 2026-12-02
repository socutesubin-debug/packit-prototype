import { motion } from 'motion/react'
import { Bookmark, Check, ChevronRight, Grid2x2, Heart, Image as ImageIcon, MapPin, MessageCircle, Share2, Tag, X } from 'lucide-react'
import { useRef, useState } from 'react'
import cups1 from '@/assets/photos/cups1.jpg'
import cups2 from '@/assets/photos/cups2.jpg'
import { ProductArt } from '@/components/art/ProductArt'
import { AUTHORS, STORIES, storyCover } from '@/lib/data'
import { useApp } from '@/lib/store'
import type { Category, Find } from '@/lib/types'
import { cn } from '@/lib/utils'
import { FormatPanel, PlaceSheet, RichEditor, useFormatState } from '@/screens/Finds'
import { htmlToText, sanitize } from '@/lib/rich'
import { celebrateReward } from './celebrate'
import { Avatar, BackButton, C, IconBtn, ME_NAME, PointBadge, Price, Screen, SectionHead, Sheet2, wonStr, yenStr, MOTION } from './ui'
import { MiniMap } from './Map2'
import { Collage } from './Editorial2'

const TABS = [
  { id: 'all', label: '전체' },
  { id: 'find', label: '발견' },
  { id: 'tip', label: '팁' },
  { id: 'course', label: '코스' },
] as const

const kindOf = (f: Find) => f.kind ?? 'find'

/** 사진(있으면) 또는 일러스트 */
export function FindImage({ f, className }: { f: Find; className?: string }) {
  if (f.photo) return <img src={f.photo} alt="" className={cn('object-cover', className)} />
  return <ProductArt art={f.art} tone="neutral" className={className} />
}

/* ───────── 매거진 홈 ───────── */
export function Magazine2() {
  const { finds, open } = useApp()
  const city = '도쿄'
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('all')
  const cityCount = finds.filter((f) => f.city === city).length
  const list = finds.filter((f) => f.city === city && (tab === 'all' ? !!f.photo || f.mine : kindOf(f) === tab))
  return (
    <Screen>
      {/* 위쪽(12/2 수빈 확정: 홈 탭과 같은 방식) — 제목 + 한 줄 정보 · 오른쪽 MY, 아래 회색 채움 칩 */}
      <header className="flex h-[78px] items-center justify-between px-5 pt-3">
        <div className="min-w-0">
          <h1 className="t-title truncate">{city}의 발견</h1>
          <span className="t-label mt-0.5 block tabular" style={{ color: C.ter }}>
            여행자 글 {cityCount}개
          </span>
        </div>
        <PointBadge />
      </header>
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className="hit t-label h-9 shrink-0 rounded-full px-3 transition" style={tab === t.id ? { background: C.btn, color: '#fff' } : { background: '#EDEDEB', color: C.ink }}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="h-4" />

      {/* 큐레이션 커버(12/2 수빈 확정 A + 넘김): 여백 카드 · 모서리 12 · 높이 400 · 제목·부제 = 글 표지와 같음 · 오른쪽에 다음 커버가 보임(넘김 점 없음) */}
      {tab === 'all' && <CoverCarousel onOpen={(id) => open({ type: 'story', id })} />}
      <section className="mt-12 px-5">
        <SectionHead>{tab === 'tip' ? '여행자들의 팁' : tab === 'course' ? '여행자들의 코스' : '여행자들의 발견'}</SectionHead>
        <ul className="mt-4 grid grid-cols-2 gap-x-3.5 gap-y-6">
          {list.map((f) => (
            <FindCard key={f.id} f={f} />
          ))}
        </ul>
        {!list.length && (
          <p className="t-label py-12 text-center" style={{ color: C.ter }}>
            아직 올라온 글이 없어요
          </p>
        )}
      </section>
    </Screen>
  )
}

/** 발견 카드(12/2 수빈 확정 C): 사진 → 제목 → 가격 → 아바타·작성자·역 + 작성자 줄 끝 북마크 (Lemon8 · RedNote) */
export function FindCard({ f, hideMeta }: { f: Find; hideMeta?: boolean }) {
  const { open, savedFind, toggleSaveFind, notify } = useApp()
  const avatarRow = !hideMeta
  const saved = savedFind(f.id)
  return (
    <li className="relative">
      <button onClick={() => open({ type: 'find', id: f.id })} className="block w-full text-left">
        <FindImage f={f} className="h-[200px] w-full overflow-hidden rounded-xl" />
        {!avatarRow && (
          <span className="t-cap mt-2 block truncate" style={{ color: C.ter }}>
            {f.station ?? f.area}
          </span>
        )}
        <span className={cn('t-label line-clamp-2 block', avatarRow ? 'mt-2' : 'mt-1')} style={{ fontWeight: 500 }}>
          {f.title}
        </span>
        {f.price != null && <Price yen={f.price} size="s" className="mt-1" />}
        {avatarRow && (
          <span className="t-cap mt-2 flex items-center gap-1.5 pr-6" style={{ color: C.ter }}>
            <Avatar name={f.author} size={20} />
            <span className="truncate">
              {f.author} · {f.station ?? f.area}
            </span>
          </span>
        )}
      </button>
      <button
        aria-label={saved ? '내 여행에서 빼기' : '내 여행에 저장'}
        aria-pressed={saved}
        onClick={() => {
          toggleSaveFind(f)
          notify(saved ? '내 여행에서 뺐어요' : '내 여행에 저장했어요')
        }}
        className="absolute -right-3.5 -bottom-3 grid size-11 place-items-center"
      >
        {/* 북마크(12/2 수빈 확정 B): 작성자 줄 끝 회색 16 — 읽는 순서 끝, 사진 위는 비움 (RedNote 자리 · 마이리얼트립 저장 = 북마크) */}
        <Bookmark size={16} strokeWidth={2} fill={saved ? C.ink : 'none'} color={saved ? C.ink : C.ter} />
      </button>
    </li>
  )
}

/* ───────── 작성글 (발견 상세) ───────── */
export function FindDetail2({ id, z }: { id: string; z: number }) {
  const { finds, close, open, savedFind, toggleSaveFind, thanked, toggleThank, following, toggleFollow, comments, addComment, notify, rate, setMapFocus, setTab, closeAll } = useApp()
  const f = finds.find((x) => x.id === id)
  const [text, setText] = useState('')
  const [slide, setSlide] = useState(0)
  if (!f) return null
  const photos = f.photos ?? (f.photo ? [f.photo] : [])
  const cs = comments[f.id] ?? []
  const saved = savedFind(f.id)
  const liked = thanked.has(f.id)
  const fol = following.has(f.author)
  const lines = f.story.split('\n')
  const tags = lines.filter((l) => l.trim().startsWith('#')).join(' ')
  const body = lines
    .filter((l) => !l.trim().startsWith('#'))
    .join('\n')
    .trim()
  const kindLabel = { find: '발견', tip: '팁', course: '코스', ask: '질문' }[kindOf(f)]
  return (
    <motion.div className="pk fixed inset-0 overflow-y-auto" style={{ zIndex: z, background: C.bg }} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={MOTION.page}>
      <div className="mx-auto w-full max-w-[480px] pt-[env(safe-area-inset-top)] pb-[calc(120px+env(safe-area-inset-bottom))]">
        {/* 머리 = 뒤로 + 작성자 줄 (12/2 탐색 확정, Lemon8식) · 항상 고정 (12/2 밤 수빈 확정 A, AllTrails) */}
        <header className="sticky top-0 z-10 flex h-[60px] items-center gap-2 pr-6 pl-5" style={{ background: C.bg }} aria-label={`${kindLabel} 글`}>
          <BackButton onClick={close} />
          <button onClick={() => open({ type: 'author', name: f.author })} className="flex min-w-0 flex-1 items-center gap-2 text-left">
            <Avatar name={f.author} />
            <span>
              <span className="t-label block font-semibold">{AUTHORS[f.author]?.name ?? f.author}</span>
              <span className="t-cap" style={{ color: C.ter }}>
                {f.authorTrip} · {f.daysAgo ? `${f.daysAgo}일 전` : '3시간 전'}
              </span>
            </span>
          </button>
          {!f.mine && (
            <button onClick={() => toggleFollow(f.author)} aria-pressed={fol} className="hit t-label h-9 rounded-full px-4 font-semibold" style={fol ? { background: C.soft, color: C.sub } : { background: C.btn, color: '#fff' }}>
              {fol ? '팔로잉' : '팔로우'}
            </button>
          )}
        </header>

        {/* 사진: 화면 폭 꽉 차게 넘김 + 'n/전체' 표시만 (12/2 탐색 확정 · 12/2 밤 아래 점 삭제) */}
        <div className="mt-2">
          {photos.length ? (
            <div className="relative">
              <div
                className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
                onScroll={(e) => {
                  const el = e.currentTarget
                  setSlide(Math.round(el.scrollLeft / el.clientWidth))
                }}
              >
                {photos.map((src, i) => (
                  <img key={i} src={src} alt="" className="h-[400px] w-full shrink-0 snap-start object-cover" />
                ))}
              </div>
              {photos.length > 1 && (
                <>
                  <span className="t-cap absolute top-4 right-4 flex h-6 items-center rounded-full bg-black/60 px-2 text-white tabular">
                    {slide + 1}/{photos.length}
                  </span>
                </>
              )}
            </div>
          ) : (
            <ProductArt art={f.art} tone="neutral" className="mx-5 h-[260px]" />
          )}
        </div>

        <article className="px-5 pt-8">
          <h1 className="t-title">{f.title}</h1>
          {f.html ? (
            <div className="rich rich-read mt-3" dangerouslySetInnerHTML={{ __html: sanitize(f.html) }} />
          ) : (
            <p className="t-label mt-3 whitespace-pre-line" style={{ fontWeight: 400, lineHeight: '24px' }}>
              {body}
            </p>
          )}
          {tags && (
            <p className="t-label mt-4" style={{ color: C.ter, fontWeight: 400 }}>
              {tags}
            </p>
          )}
        </article>

        {/* 발견 정보 카드 — 시안 rc=a|b|c (지금: 영수증 + 그림자, 값 16) */}
        {RC === 'c' ? (
          <div className="mx-5 mt-8">
            <button
              onClick={() => {
                setMapFocus(`post:${f.id}`)
                closeAll()
                setTab('map')
              }}
              className="relative isolate block h-[130px] w-full overflow-hidden rounded-xl"
              style={{ background: '#F4F4F4' }}
            >
              <MiniMap f={f} className="absolute inset-0" />
              <span className="t-label absolute right-2 bottom-2 z-[500] flex h-9 items-center gap-1 rounded-full bg-white px-4">
                지도보기 <ChevronRight className="size-5" strokeWidth={1.6} />
              </span>
            </button>
            <dl className="mt-2 flex flex-col">
              <RowLine label="위치" value={f.place} />
              <RowLine label="카테고리" value={f.category === '잡화' ? '캐릭터 · 굿즈' : f.category} />
              {f.price != null && <RowLine label="가격" value={yenStr(f.price)} sub={`약 ${wonStr(f.price, rate).replace(/^약\s*/, '')}`} strong />}
            </dl>
          </div>
        ) : RC === 'b' ? (
          <div className="mx-5 mt-8 drop-shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <div className="receipt-edge2 bg-white px-2 pt-4 pb-6">
              <button
                onClick={() => {
                  setMapFocus(`post:${f.id}`)
                  closeAll()
                  setTab('map')
                }}
                className="relative isolate block h-[130px] w-full overflow-hidden rounded-xl"
                style={{ background: '#F4F4F4' }}
              >
                <MiniMap f={f} className="absolute inset-0" />
                <span className="t-label absolute right-2 bottom-2 z-[500] flex h-9 items-center gap-1 rounded-full bg-white px-4">
                  지도보기 <ChevronRight className="size-5" strokeWidth={1.6} />
                </span>
              </button>
              <dl className="t-label mt-4 flex flex-col gap-3 px-3">
                <RowR label="위치" value={f.place} />
                <RowR label="카테고리" value={f.category === '잡화' ? '캐릭터 · 굿즈' : f.category} />
                <div className="border-t border-dashed" style={{ borderColor: C.g3 }} />
                {f.price != null && (
                  <div className="flex items-baseline justify-between">
                    <dt style={{ color: C.sub, fontWeight: 400 }}>가격</dt>
                    <dd className="text-right">
                      <span className="t-body-l font-bold">{yenStr(f.price)}</span>
                      <span className="t-cap block" style={{ color: C.sub }}>
                        {wonStr(f.price, rate)}
                      </span>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        ) : (
          <div className={(RC === 'a' ? 'mx-5' : 'mx-6') + ' mt-8 drop-shadow-[0_2px_8px_rgba(0,0,0,0.08)]'}>
            <div className="receipt-edge bg-white px-2 pt-2 pb-5">
              <button
                onClick={() => {
                  setMapFocus(`post:${f.id}`)
                  closeAll()
                  setTab('map')
                }}
                className="relative isolate block h-[130px] w-full overflow-hidden rounded-xl"
                style={{ background: '#F4F4F4' }}
              >
                <MiniMap f={f} className="absolute inset-0" />
                <span className="t-label absolute right-2 bottom-2 z-[500] flex h-9 items-center gap-1 rounded-full bg-white px-4">
                  지도보기 <ChevronRight className="size-5" strokeWidth={1.6} />
                </span>
              </button>
              <dl className="t-label mt-3 flex flex-col gap-3 px-3">
                <Row label="위치" value={f.place} small={RC === 'a'} />
                <Row label="카테고리" value={f.category === '잡화' ? '캐릭터 · 굿즈' : f.category} small={RC === 'a'} />
                <div className="border-t border-dashed" style={{ borderColor: C.g3 }} />
                {f.price != null && <Row label="가격" value={`${yenStr(f.price)}`} sub={`(${wonStr(f.price, rate)})`} small={RC === 'a'} />}
              </dl>
            </div>
          </div>
        )}

        <p className="t-cap mt-4 px-6" style={{ color: C.ter }}>
          {f.date ?? '26.11.26'} · 좋아요 {f.thanks} · 내 여행 저장 {f.saves} · 조회 58
        </p>

        {/* 댓글 */}
        <section className="mt-8 px-6">
          <h2 className="t-label font-semibold">댓글 {cs.length}</h2>
          <ul className="mt-4 flex flex-col gap-4">
            {cs.map((c) => (
              <li key={c.id} className="flex gap-2">
                <Avatar name={c.user} size={32} />
                <div>
                  <p className="t-cap2">
                    <b className="font-semibold">{c.user}</b> <span style={{ color: C.ter, fontWeight: 400 }}>{c.ago}</span>
                  </p>
                  <p className="t-cap mt-1" style={{ fontSize: 14, lineHeight: '20px' }}>
                    {c.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!text.trim()) return
              addComment(f.id, text.trim())
              setText('')
            }}
            className="mt-5"
          >
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="댓글을 남겨 주세요" aria-label="댓글" className="t-label h-11 w-full rounded-xl border bg-white px-5 outline-none" style={{ borderColor: C.line }} />
          </form>
        </section>
      </div>

      {/* 하단: 좋아요 · 댓글 · 공유 · 내 여행에 저장 */}
      <div className="fixed inset-x-0 bottom-0 z-10 rounded-t-[32px] bg-white shadow-[inset_0_1px_0_#EDEDED]">
        <div className="mx-auto flex h-[74px] max-w-[480px] items-center gap-4 px-10 pb-[env(safe-area-inset-bottom)]">
          <button onClick={() => toggleThank(f.id)} aria-pressed={liked} className="hit t-label flex items-center gap-1" style={{ color: C.sub }}>
            <Heart className="size-5" strokeWidth={1.6} style={liked ? { fill: C.pink, color: C.pinkLine } : undefined} />
            {f.thanks}
          </button>
          <span className="t-label flex items-center gap-1" style={{ color: C.sub }}>
            <MessageCircle className="size-5" strokeWidth={1.6} />
            {cs.length}
          </span>
          <button aria-label="공유" onClick={() => notify('링크를 복사했어요')} className="hit" style={{ color: C.sub }}>
            <Share2 className="size-5" strokeWidth={1.6} />
          </button>
          <button
            onClick={() => {
              toggleSaveFind(f)
              notify(saved ? '내 여행에서 뺐어요' : '내 여행에 저장했어요')
            }}
            className="t-body-l ml-auto flex h-12 items-center gap-1 rounded-full px-5 text-white"
            style={{ background: C.ink }}
          >
            {saved && <Check className="size-5" />}
            {saved ? '저장했어요' : '내 여행에 저장'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}

const RC = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('rc') : null

function RowR({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-6">
      <dt className="shrink-0" style={{ color: C.sub, fontWeight: 400 }}>
        {label}
      </dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  )
}

function RowLine({ label, value, sub, strong }: { label: string; value: string; sub?: string; strong?: boolean }) {
  return (
    <div className="t-label flex min-h-[48px] items-center gap-6 border-b py-3" style={{ borderColor: C.g3 }}>
      <dt className="w-14 shrink-0" style={{ color: C.sub, fontWeight: 400 }}>
        {label}
      </dt>
      <dd className={strong ? 'font-bold' : 'font-semibold'}>
        {value} {sub && <span style={{ color: C.sub, fontWeight: 400 }}>({sub})</span>}
      </dd>
    </div>
  )
}

function Row({ label, value, sub, small }: { label: string; value: string; sub?: string; small?: boolean }) {
  return (
    <div className="flex gap-6">
      <dt className="w-14 shrink-0" style={{ color: C.sub, fontWeight: 400 }}>
        {label}
      </dt>
      <dd className={(small ? 't-label' : 't-body-m') + ' font-semibold'}>
        {value}{' '}
        {sub && (
          <span className="t-label" style={{ color: C.sub, fontWeight: 400 }}>
            {sub}
          </span>
        )}
      </dd>
    </div>
  )
}

export function FlagIcon({ className, color = C.flag }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M5 2v20" stroke="#3A3A40" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M5.8 3h14l-3.6 5 3.6 5h-14z" fill={color} />
    </svg>
  )
}

/* ───────── 사용자(여행자) 프로필 ───────── */
export function Profile2({ name, z }: { name: string; z: number }) {
  const { finds, close, following, toggleFollow, open, points } = useApp()
  const me = name === ME_NAME
  const a = AUTHORS[name] ?? { name, bio: '', subs: 0, cities: [] }
  const posts = finds.filter((f) => f.author === name && (f.photo || f.mine))
  const sub = following.has(name)
  return (
    <motion.div className="pk fixed inset-0 overflow-y-auto" style={{ zIndex: z, background: C.bg }} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={MOTION.page}>
      <div className="mx-auto w-full max-w-[480px] pt-[env(safe-area-inset-top)] pb-[calc(120px+env(safe-area-inset-bottom))]">
        <header className="flex h-[60px] items-center px-5">
          <BackButton onClick={close} />
        </header>
        {/* 프로필 정보: 왼쪽 정렬, 숫자 줄 오른쪽에 팔로우 (12/2 탐색 확정, AllTrails식) */}
        <div className="mt-4 px-5">
          <Avatar name={name} size={60} />
          <h1 className="t-title mt-4">{a.name}</h1>
          <p className="t-label mt-1" style={{ color: C.ter, fontWeight: 400 }}>
            {a.bio}
          </p>
          <div className="mt-6 flex items-center justify-between gap-4">
            <dl className="flex gap-6">
              {[
                [a.subs + (sub ? 1 : 0), '팔로워'],
                [posts.length, '포스트'],
                [24, '여행'],
              ].map(([n, l]) => (
                <div key={l} className="flex flex-col-reverse gap-1">
                  <dt className="t-cap" style={{ color: C.ter }}>
                    {l}
                  </dt>
                  <dd className="t-title tabular">{n}</dd>
                </div>
              ))}
            </dl>
            {!me && (
              <button onClick={() => toggleFollow(name)} aria-pressed={sub} className="t-body-m h-11 shrink-0 rounded-full px-5 font-semibold" style={sub ? { background: C.soft, color: C.sub } : { background: C.btn, color: '#fff' }}>
                {sub ? '팔로잉' : '팔로우'}
              </button>
            )}
          </div>
          {me && (
            <button onClick={() => open({ type: 'benefits' })} className="t-body-m mt-6 flex h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold">
              내 포인트 <span className="tabular">{points.toLocaleString()}P</span>
              <ChevronRight className="size-5" strokeWidth={1.6} />
            </button>
          )}
        </div>
        <section className="mt-9 px-5">
          <SectionHead>포스트 내역</SectionHead>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-6">
            {posts.map((f) => (
              <FindCard key={f.id} f={f} hideMeta />
            ))}
          </ul>
        </section>
      </div>
    </motion.div>
  )
}

/* ───────── 글쓰기 ───────── */
type Place = { name: string; area: string; x: number; y: number; auto?: boolean }
const CATS: Category[] = ['뷰티', '식품', '의약품', '의류', '잡화']
let DRAFT_COUNT = 0

export function Write2() {
  const { close, addFind, notify, setJustPosted, setTab, tab } = useApp()
  const bodyRef = useRef<HTMLDivElement>(null)
  const fs = useFormatState(bodyRef)
  const [fmt, setFmt] = useState(false)
  const [, setFocused] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [place, setPlace] = useState<Place | null>(null)
  const [cat, setCat] = useState<Category | null>(null)
  const [price, setPrice] = useState('')
  const [sheet, setSheet] = useState<null | 'place' | 'cat' | 'price'>(null)
  const [photos, setPhotos] = useState<string[]>([cups1, cups2])
  const file = useRef<HTMLInputElement>(null)
  const valid = !!title.trim() && !!place
  const submit = () => {
    if (!valid || !place) {
      notify(!title.trim() ? '제목을 적어 주세요' : '위치를 추가해 주세요')
      return
    }
    const f = addFind({
      kind: 'find',
      title: title.trim(),
      story: htmlToText(body) || title.trim(),
      html: htmlToText(body) ? sanitize(body) : undefined,
      place: place.name,
      area: place.area,
      x: place.x,
      y: place.y,
      price: price ? Number(price) : undefined,
      category: cat ?? '잡화',
      art: { shape: 'jar', color: '#E7E1D6', accent: '#8B7E6A', bg: '#F2EEE7' },
      photo: photos[0],
      photos,
      date: '26.11.26',
    })
    setJustPosted(f.id)
    close()
    if (tab !== 'magazine') setTab('magazine')
    window.setTimeout(() => celebrateReward(50), 250)
  }
  return (
    <motion.div className="pk fixed inset-0 z-[58] flex flex-col" style={{ background: C.bg }} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}>
      <div className="mx-auto flex min-h-0 w-full max-w-[480px] flex-1 flex-col pt-[env(safe-area-inset-top)]">
        <header className="flex h-[60px] shrink-0 items-center justify-between px-5 pt-4">
          {/* 아래에서 올라온 화면이라 '닫기(×)' (12/2 탐색 확정) */}
          <IconBtn label="닫기" onClick={close} className="-ml-2">
            <X className="size-6" strokeWidth={1.6} />
          </IconBtn>
          {/* '올리기' · 제목과 위치가 없으면 회색 (12/2 탐색 확정) */}
          <button onClick={submit} aria-disabled={!valid} className="t-body-m h-12 rounded-full px-5 font-semibold transition-colors" style={valid ? { background: C.ink, color: '#fff' } : { background: C.soft, color: C.ter }}>
            올리기
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto pb-6">
          {/* 사진 288×268 */}
          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto px-5">
            {photos.map((src, i) => (
              <img key={i} src={src} alt="" className="h-[268px] w-[288px] shrink-0 object-cover" />
            ))}
            <button onClick={() => file.current?.click()} className="grid h-[268px] w-[120px] shrink-0 place-items-center border border-dashed" style={{ borderColor: C.g3, color: C.ter }}>
              <ImageIcon className="size-6" strokeWidth={1.6} />
            </button>
          </div>
          <div className="px-5">
            <textarea
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, 40))}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              rows={1}
              placeholder="제목"
              aria-label="제목"
              className="t-h2 field-sizing-content mt-6 w-full resize-none bg-transparent px-2 outline-none placeholder:font-medium placeholder:text-[#737370]"
              style={{ fontWeight: 600 }}
            />
            <div className="h-px" style={{ background: C.g3 }} />
            <ul className="mt-2">
              <WriteRow icon={<MapPin className="size-5" strokeWidth={1.6} />} label={place ? place.name : '위치 추가'} on={!!place} required onClick={() => setSheet('place')} />
              <WriteRow icon={<Grid2x2 className="size-5" strokeWidth={1.6} />} label={cat ?? '카테고리'} on={!!cat} onClick={() => setSheet('cat')} />
              <WriteRow icon={<Tag className="size-5" strokeWidth={1.6} />} label={price ? `¥${Number(price).toLocaleString()}` : '가격 추가'} on={!!price} onClick={() => setSheet('price')} />
            </ul>
            <RichEditor
              ref={bodyRef}
              initial=""
              onChange={setBody}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                setFocused(false)
                window.setTimeout(() => {
                  if (document.activeElement !== bodyRef.current) setFmt(false)
                }, 0)
              }}
              placeholder={'어디서 무엇을 발견하셨나요? 마음껏 작성해주세요.\n다양한 #태그도 달 수 있어요'}
            />
          </div>
        </div>

        {/* 하단 툴바 (Apple 메모식) */}
        <div className="shrink-0 px-4 pb-[max(34px,env(safe-area-inset-bottom))]">
          {fmt ? (
            <FormatPanel fs={fs} onClose={() => setFmt(false)} />
          ) : (
            <div className={cn('flex h-12 items-center gap-2 rounded-full bg-white px-3 shadow-[0_2px_12px_rgba(0,0,0,0.08)]')}>
              <IconBtn label="사진" onClick={() => file.current?.click()} className="size-11">
                <ImageIcon className="size-6" strokeWidth={1.6} />
              </IconBtn>
              <IconBtn
                label="서식"
                onClick={() => {
                  const el = bodyRef.current
                  if (el && document.activeElement !== el) {
                    el.focus()
                    const r = document.createRange()
                    r.selectNodeContents(el)
                    r.collapse(false)
                    window.getSelection()?.removeAllRanges()
                    window.getSelection()?.addRange(r)
                  }
                  setFmt(true)
                }}
                className="size-11"
              >
                <span className="text-[20px] leading-none" style={{ fontFamily: 'ui-serif, Georgia, serif' }}>
                  Aa
                </span>
              </IconBtn>
              <button
                onClick={() => {
                  DRAFT_COUNT = 1
                  notify('임시저장했어요')
                }}
                className="t-label ml-auto flex h-11 items-center gap-2 px-2"
                style={{ color: C.gray }}
              >
                임시저장 <span className="tabular">{DRAFT_COUNT}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <PlaceSheet open={sheet === 'place'} onClose={() => setSheet(null)} value={place} onDone={(p) => setPlace(p)} />
      <Sheet2 open={sheet === 'cat'} onClose={() => setSheet(null)} title="카테고리">
        <div className="flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => {
                setCat(c)
                setSheet(null)
              }}
              className="t-label h-11 rounded-full px-4"
              style={cat === c ? { background: C.btn, color: '#fff' } : { background: C.line }}
            >
              {c}
            </button>
          ))}
        </div>
      </Sheet2>
      <Sheet2 open={sheet === 'price'} onClose={() => setSheet(null)} title="발견 당시 가격">
        <label className="flex h-14 items-center rounded-xl border px-4" style={{ borderColor: C.g4 }}>
          <span className="t-title mr-2">¥</span>
          <input autoFocus inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, '').slice(0, 7))} placeholder="0" className="t-title min-w-0 flex-1 bg-transparent outline-none" />
        </label>
        <button onClick={() => setSheet(null)} className="t-body-l mt-4 h-12 w-full rounded-full text-white" style={{ background: C.btn }}>
          완료
        </button>
      </Sheet2>
      <input
        ref={file}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          Array.from(e.target.files ?? []).forEach((f) => {
            const r = new FileReader()
            r.onload = () => setPhotos((ps) => [...ps, String(r.result)])
            r.readAsDataURL(f)
          })
        }}
      />
    </motion.div>
  )
}

function WriteRow({ icon, label, on, required, onClick }: { icon: React.ReactNode; label: string; on: boolean; required?: boolean; onClick: () => void }) {
  return (
    <li>
      <button onClick={onClick} className="flex h-11 w-full items-center gap-2 px-2 text-left">
        <span style={{ color: C.sub }}>{icon}</span>
        <span className="t-label flex-1 truncate font-semibold" style={{ color: on ? C.ink : C.ink }}>
          {label}
        </span>
        {required && !on && (
          <span className="t-cap" style={{ color: C.ter }}>
            필수
          </span>
        )}
        <ChevronRight className="size-5" strokeWidth={1.6} />
      </button>
    </li>
  )
}

/** 큐레이션 커버 넘김: 카드 폭 = 화면 - 왼쪽 20 - 다음 커버 보임 44 - 사이 8 */
function CoverCarousel({ onOpen }: { onOpen: (id: string) => void }) {
  const { finds } = useApp()
  return (
    <div>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-pl-5 px-5">
        {STORIES.map((s) => (
          <button key={s.id} onClick={() => onOpen(s.id)} className="relative block h-[400px] w-[calc(100%-52px)] shrink-0 snap-start overflow-hidden rounded-xl text-left" style={{ background: C.btn }}>
            {storyCover(s) ? <img src={storyCover(s)} alt="" className="absolute inset-0 size-full object-cover" /> : <Collage finds={s.findIds.map((id) => finds.find((f) => f.id === id)).filter((f): f is Find => !!f)} />}
            <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/0" />
            <span className="absolute right-5 bottom-6 left-5 text-white">
              <span className="t-h2 block text-balance">{s.title}</span>
              <span className="t-label mt-2 block text-white/85">{s.sub}</span>
            </span>
          </button>
        ))}
        <span className="w-3 shrink-0" aria-hidden />
      </div>
    </div>
  )
}
