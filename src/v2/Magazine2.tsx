import { motion } from 'motion/react'
import { Bookmark, Check, ChevronRight, Heart, Image as ImageIcon, MessageCircle, Plus, Share2, X } from 'lucide-react'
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
  const cmRef = useRef<HTMLInputElement>(null)
  if (!f) return null
  const photos = f.photos ?? (f.photo ? [f.photo] : [])
  const cs = comments[f.id] ?? []
  const saved = savedFind(f.id)
  const liked = thanked.has(f.id)
  const fol = following.has(f.author)
  const send = () => {
    if (!text.trim()) return
    addComment(f.id, text.trim())
    setText('')
  }
  const form = (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        send()
      }}
      className="relative"
    >
      <input ref={cmRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="댓글을 남겨 주세요" aria-label="댓글" className="t-label h-11 w-full rounded-full border bg-white px-5 pr-14 outline-none" style={{ borderColor: C.line }} />
      <button type="submit" aria-label="댓글 올리기" disabled={!text.trim()} className="t-label absolute top-0 right-0 grid h-11 place-items-center px-4 font-semibold" style={{ color: text.trim() ? C.ink : C.ter }}>
        올리기
      </button>
    </form>
  )
  const saveIt = () => {
    toggleSaveFind(f)
    notify(saved ? '내 여행에서 뺐어요' : '내 여행에 저장했어요')
  }
  const openComment = () => {
    document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => cmRef.current?.focus({ preventScroll: true }), 400)
  }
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

        {/* 발견 정보 카드(12/2 수빈 확정 C) — 카드 없이 지도 + 구분선 줄(당근식) */}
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

        <p className="t-cap mt-4 px-5" style={{ color: C.ter }}>
          {f.date ?? '26.11.26'} · 좋아요 {f.thanks} · 내 여행 저장 {f.saves} · 조회 58
        </p>

        {/* 댓글(12/2 수빈 확정 A): 목록 끝 알약 입력창 + 올리기, 하단 댓글 아이콘 → 여기로 내려와 입력 */}
        <section className="mt-8 px-5" id="comments">
          <h2 className="t-label font-semibold">댓글 {cs.length}</h2>
          {cs.length === 0 && (
            <p className="t-label py-8 text-center" style={{ color: C.ter, fontWeight: 400 }}>
              아직 댓글이 없어요.
              <br />
              가장 먼저 댓글을 남겨 보세요.
            </p>
          )}
          <ul className="mt-4 flex flex-col gap-5">
            {cs.map((c) => (
              <li key={c.id} className="flex gap-2">
                <Avatar name={AUTHORS[c.user]?.name ?? c.user} size={32} />
                <div>
                  <p className="t-cap2 flex items-center gap-1">
                    <b className="font-medium" style={{ color: C.sub }}>
                      {AUTHORS[c.user]?.name ?? c.user}
                    </b>
                    {(c.user === f.author || c.mine) && (
                      <span className="t-cap rounded px-1.5" style={{ background: '#EDEDEB', color: C.sub }}>
                        {c.mine ? '나' : '작성자'}
                      </span>
                    )}
                    <span style={{ color: C.ter, fontWeight: 400 }}>· {c.ago}</span>
                  </p>
                  <p className="t-cap mt-1" style={{ fontSize: 14, lineHeight: '20px', color: C.ink }}>
                    {c.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5">{form}</div>
        </section>
      </div>

      {/* 하단: 좋아요 · 댓글 · 공유 · 내 여행에 저장 */}
      {/* 아래 고정 바(12/3 수빈 확정 A) — 아이콘 3 + 저장 알약, 상품 상세 바와 같은 틀 */}
      <div className="fixed inset-x-0 bottom-0 z-10 bg-white shadow-[inset_0_1px_0_#EDEDED]">
        <div className="mx-auto flex max-w-[480px] items-center gap-2 px-5 pt-3 pb-[max(24px,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-4">
            <button onClick={() => toggleThank(f.id)} aria-pressed={liked} aria-label="좋아요" className="hit t-label flex min-w-11 items-center justify-center gap-1" style={{ color: C.sub }}>
              <Heart className="size-6" strokeWidth={1.6} style={liked ? { fill: C.pink, color: C.pinkLine } : undefined} />
              {f.thanks}
            </button>
            <button aria-label="댓글 쓰기" onClick={openComment} className="hit t-label flex min-w-11 items-center justify-center gap-1" style={{ color: C.sub }}>
              <MessageCircle className="size-6" strokeWidth={1.6} />
              {cs.length}
            </button>
            <button aria-label="공유" onClick={() => notify('링크를 복사했어요')} className="hit grid min-w-11 place-items-center" style={{ color: C.sub }}>
              <Share2 className="size-6" strokeWidth={1.6} />
            </button>
          </div>
          {/* 저장 알약 — 44 높이, 저장 전후 같은 폭(12/3 수빈) */}
          <button id="save-pill" onClick={saveIt} aria-pressed={saved} className="t-label ml-auto flex h-11 w-[136px] items-center justify-center gap-1.5 rounded-full font-semibold transition-colors" style={saved ? { background: C.soft, color: C.ink } : { background: C.btn, color: '#fff' }}>
            {saved ? <Check className="size-4" strokeWidth={2.2} /> : <Bookmark className="size-4" strokeWidth={1.8} />}
            {saved ? '저장했어요' : '내 여행에 저장'}
          </button>
        </div>
      </div>
    </motion.div>
  )
}

/** 글 작성 사진 칸 — 모서리 12, 오른쪽 위 지우기, 첫 장은 '대표' 배지 (SEED Attachment Input) */
function PhotoThumb({ src, first, onRemove, className }: { src: string; first: boolean; onRemove: () => void; className: string }) {
  return (
    <div className={cn('relative shrink-0', className)}>
      <img src={src} alt="" className="size-full rounded-xl object-cover" />
      {first && (
        <span className="t-cap absolute inset-x-0 bottom-0 grid h-6 place-items-center rounded-b-xl text-white" style={{ background: 'rgba(0,0,0,0.48)' }}>
          대표
        </span>
      )}
      <button onClick={onRemove} aria-label="사진 빼기" className="absolute -top-2.5 -right-2.5 grid size-11 place-items-center">
        <span className="grid size-6 place-items-center rounded-full bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.08)]">
          <X className="size-3.5" strokeWidth={2.2} />
        </span>
      </button>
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
  const [scrolled, setScrolled] = useState(false)
  // 머리 시안 ?ph=now|a|b|c (12/3)
  const headTitle = PH === 'a' ? a.name : PH === 'b' ? '프로필' : PH === 'c' ? a.name : null
  const showTitle = PH === 'c' ? scrolled : true
  return (
    <motion.div className="pk fixed inset-0 overflow-y-auto" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 120)} style={{ zIndex: z, background: C.bg }} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={MOTION.page}>
      <div className="mx-auto w-full max-w-[480px] pt-[env(safe-area-inset-top)] pb-[calc(120px+env(safe-area-inset-bottom))]">
        <header className={cn('relative flex h-[60px] items-center px-5', PH !== 'now' && 'sticky top-0 z-10 transition-shadow')} style={PH !== 'now' ? { background: C.bg, boxShadow: scrolled ? 'inset 0 -1px 0 #EDEDED' : undefined } : undefined}>
          <BackButton onClick={close} />
          {headTitle && (
            <p className="t-title pointer-events-none absolute inset-0 grid place-items-center transition-opacity" style={{ fontWeight: 600, opacity: showTitle ? 1 : 0 }}>
              {headTitle}
            </p>
          )}
        </header>
        {/* 프로필 정보 시안 ?pi=now|a|b|c (12/3) — 지금: 왼쪽 정렬, 숫자 줄 오른쪽에 팔로우 */}
        {(() => {
          const stats = [
            [a.subs + (sub ? 1 : 0), '팔로워'],
            [posts.length, '포스트'],
            [24, '여행'],
          ] as const
          const follow = (cls: string) =>
            !me && (
              <button onClick={() => toggleFollow(name)} aria-pressed={sub} className={cn('t-body-m h-11 shrink-0 rounded-full px-5 font-semibold', cls)} style={sub ? { background: C.soft, color: C.sub } : { background: C.btn, color: '#fff' }}>
                {sub ? '팔로잉' : '팔로우'}
              </button>
            )
          const Stat = ({ n, l, center }: { n: number; l: string; center?: boolean }) => (
            <div className={cn('flex flex-col-reverse gap-1', center && 'items-center')}>
              <dt className="t-cap" style={{ color: C.ter }}>
                {l}
              </dt>
              <dd className="t-title tabular">{n}</dd>
            </div>
          )
          if (PI === 'a')
            return (
              <div className="mt-4 flex flex-col items-center px-5 text-center">
                <Avatar name={name} size={80} />
                <h1 className="t-title mt-4">{a.name}</h1>
                <p className="t-label mt-1" style={{ color: C.ter, fontWeight: 400 }}>
                  {a.bio}
                </p>
                <dl className="mt-6 flex gap-10">
                  {stats.map(([n, l]) => (
                    <Stat key={l} n={n} l={l} center />
                  ))}
                </dl>
                {follow('mt-6 w-[136px]')}
              </div>
            )
          if (PI === 'c')
            return (
              <div className="mt-4 px-5">
                <div className="flex items-center gap-6">
                  <Avatar name={name} size={80} />
                  <dl className="flex flex-1 justify-around">
                    {stats.map(([n, l]) => (
                      <Stat key={l} n={n} l={l} center />
                    ))}
                  </dl>
                </div>
                <h1 className="t-title mt-4">{a.name}</h1>
                <p className="t-label mt-1" style={{ color: C.ter, fontWeight: 400 }}>
                  {a.bio}
                </p>
                {follow('mt-4 w-full')}
              </div>
            )
          return (
            <div className="mt-4 px-5">
              <Avatar name={name} size={PI === 'b' ? 64 : 60} />
              <h1 className="t-title mt-4">{a.name}</h1>
              <p className="t-label mt-1" style={{ color: C.ter, fontWeight: 400 }}>
                {a.bio}
              </p>
              <div className="mt-6 flex items-center justify-between gap-4">
                <dl className="flex gap-6">
                  {stats.map(([n, l]) => (
                    <Stat key={l} n={n} l={l} />
                  ))}
                </dl>
                {follow(PI === 'b' ? 'w-[112px]' : '')}
              </div>
            </div>
          )
        })()}
        <div className="px-5">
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
        {/* 머리(12/3 수빈 확정 B) — × + 가운데 제목 + 올리기 알약(상세 팔로우와 같은 36 · 14) */}
        <header className="relative flex h-[60px] shrink-0 items-center justify-between px-5 pt-4">
          {/* 아래에서 올라온 화면이라 '닫기(×)' (12/2 탐색 확정) */}
          <IconBtn label="닫기" onClick={close} className="-ml-2">
            <X className="size-6" strokeWidth={1.6} />
          </IconBtn>
          <h1 className="t-title pointer-events-none absolute inset-x-0 bottom-0 grid h-11 place-items-center" style={{ fontWeight: 600 }}>
            글쓰기
          </h1>
          <button onClick={submit} aria-disabled={!valid} className="hit t-label h-9 rounded-full px-4 font-semibold transition-colors" style={valid ? { background: C.btn, color: '#fff' } : { background: C.soft, color: C.ter }}>
            올리기
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto pb-6">
          {/* 사진(12/3 수빈 확정 D · 인스타 느낌) — 4:5 큰 사진 296×370 옆으로 넘김, 모서리 12 · × · 첫 장 '대표', 끝에 + n/10 */}
          <div className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-px-5 px-5 pt-2">
            {photos.map((src, i) => (
              <PhotoThumb key={i} src={src} first={i === 0} onRemove={() => setPhotos((ps) => ps.filter((_, j) => j !== i))} className="h-[370px] w-[296px] snap-start" />
            ))}
            <button onClick={() => file.current?.click()} aria-label="사진 추가" className="grid h-[370px] w-[96px] shrink-0 snap-start place-items-center rounded-xl" style={{ background: C.soft, color: C.sub }}>
              <span className="grid place-items-center gap-1">
                <Plus className="size-6" strokeWidth={1.6} />
                <span className="t-cap tabular">{photos.length}/10</span>
              </span>
            </button>
          </div>
          <div className="px-5">
            {/* 제목(12/3 수빈 확정 B) — 상세 제목과 같은 18, 0/40, 옅은 밑줄 */}
            <div className="relative mt-6">
              <textarea
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, 40))}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                rows={1}
                placeholder="제목"
                aria-label="제목"
                className="t-title field-sizing-content w-full resize-none bg-transparent py-3 pr-14 outline-none placeholder:font-medium placeholder:text-[#737370]"
                style={{ fontWeight: 600 }}
              />
              <span className="t-cap tabular pointer-events-none absolute right-0 bottom-3" style={{ color: C.ter }}>
                {title.length}/40
              </span>
            </div>
            <div className="h-px" style={{ background: C.line }} />
            {/* 위치 · 카테고리 · 가격 줄 = 상세 정보 줄과 같은 '이름 | 값 + 구분선' (12/3 확정 B) */}
            <ul className="mt-2">
              <WriteRow name="위치" value={place?.name} hint="위치 추가" required onClick={() => setSheet('place')} />
              <WriteRow name="카테고리" value={cat ?? undefined} hint="카테고리 고르기" onClick={() => setSheet('cat')} />
              <WriteRow name="가격" value={price ? `¥${Number(price).toLocaleString()}` : undefined} hint="가격 추가" onClick={() => setSheet('price')} />
            </ul>
            {/* 본문 글씨 = 상세 본문과 같은 14/24 (12/3 확정) */}
            <div className="[&_.rich-edit]:text-[14px]! [&_.rich-edit]:leading-6!">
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
        </div>

        {/* 하단 도구 막대 = 화면 끝에 붙은 흰 막대 + 위 구분선 (상세 아래 바와 같은 규칙, 12/3 확정 B) */}
        <div className={cn('shrink-0', fmt ? 'px-5 pb-[max(34px,env(safe-area-inset-bottom))]' : 'bg-white pt-1 pb-[max(24px,env(safe-area-inset-bottom))] shadow-[inset_0_1px_0_#EDEDED]')}>
          {fmt ? (
            <FormatPanel fs={fs} onClose={() => setFmt(false)} />
          ) : (
            <div className="flex h-12 items-center gap-2 px-3">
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
              <button onClick={() => notify('임시저장했어요')} className="t-label ml-auto flex h-11 items-center px-2" style={{ color: C.gray }}>
                임시저장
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

const PH = typeof location !== 'undefined' ? (new URLSearchParams(location.search).get('ph') ?? 'now') : 'now'

const PI = typeof location !== 'undefined' ? (new URLSearchParams(location.search).get('pi') ?? 'now') : 'now'

function WriteRow({ name, value, hint, required, onClick }: { name: string; value?: string; hint: string; required?: boolean; onClick: () => void }) {
  return (
    <li className="border-b" style={{ borderColor: C.line }}>
      <button onClick={onClick} className="t-label flex min-h-[48px] w-full items-center gap-6 py-3 text-left">
        <span className="w-14 shrink-0" style={{ color: C.sub }}>
          {name}
        </span>
        <span className={cn('flex-1 truncate', value && 'font-semibold')} style={{ color: value ? C.ink : C.ter }}>
          {value ?? hint}
        </span>
        {required && !value && (
          <span className="t-cap" style={{ color: C.ter }}>
            필수
          </span>
        )}
        <ChevronRight className="size-5 shrink-0" strokeWidth={1.6} style={{ color: C.ter }} />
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
