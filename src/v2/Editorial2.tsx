import { motion } from 'motion/react'
import { Bell, BellRing, Bookmark, BookmarkCheck, Check, Compass, Flag, Heart, Lightbulb, MapPin, MessageCircle, MessageCircleQuestion, RotateCcw, Route, Trophy } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { COLLECTIONS, POINT_RULES, REWARDS, SERIES, STORIES, POST_KINDS } from '@/lib/data'
import { useApp } from '@/lib/store'
import type { Find, PostKind, Priority, TravelerSeries } from '@/lib/types'
import { cn, toWon, won } from '@/lib/utils'
import { ShibuyaMap } from '@/screens/MapScreen'
import { ListCard } from './Home2'
import { FindImage } from './Magazine2'
import { Avatar, BackButton, C, IconBtn, PillButton, ProductImg, SectionHead, yenStr } from './ui'

/*
 * 예전 디자인으로 남아 있던 화면 6개를 시안2 규칙으로 옮긴 것.
 * 에디터 연재 · 여행자 연재 · 커버 기사 · 테마 모음 · 내 발견과 혜택 · 쇼핑 준비 현황
 * 공통: 꺾쇠 뒤로가기(흰 원) · #FAFAFA 바탕 · 흰 둥근 카드(테두리·그림자 없음) · 타입 스케일 유틸리티 · 짝수 값
 */

/** 오른쪽에서 밀려 들어오는 전체 화면 (Profile2와 같은 틀) */
function Page({ z, children, dark }: { z: number; children: ReactNode; dark?: boolean }) {
  return (
    <motion.div
      className="pk fixed inset-0 overflow-y-auto"
      style={{ zIndex: z, background: dark ? '#fff' : C.bg }}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 32, stiffness: 320 }}
    >
      <div className="mx-auto w-full max-w-[480px] pb-[calc(48px+env(safe-area-inset-bottom))]">{children}</div>
    </motion.div>
  )
}

function TopBar({ onBack, right }: { onBack: () => void; right?: ReactNode }) {
  return (
    <header className="flex h-[60px] items-center justify-between px-5 pt-[env(safe-area-inset-top)]">
      <BackButton onClick={onBack} circle />
      {right}
    </header>
  )
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const when = (d: number) => (d === 0 ? '오늘' : d === 1 ? '어제' : d < 7 ? `${d}일 전` : `${Math.round(d / 7)}주 전`)

/** 표지: 사진 3장을 살짝 겹쳐 놓은 콜라주 (그림자 0.08 이하) */
function Collage({ finds }: { finds: Find[] }) {
  return (
    <div className="absolute inset-y-4 left-1/2 aspect-square max-w-full -translate-x-1/2">
      {finds.slice(0, 3).map((f, i) => (
        <motion.div
          key={f.id}
          className="absolute w-[46%] rounded-2xl bg-white p-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
          style={{ left: ['4%', '50%', '28%'][i], top: ['10%', '4%', '38%'][i], zIndex: i === 2 ? 3 : 1 }}
          initial={{ y: 20, opacity: 0, rotate: 0 }}
          animate={{ y: 0, opacity: 1, rotate: [-6, 6, -2][i] }}
          transition={{ delay: 0.1 + i * 0.08, type: 'spring', damping: 30, stiffness: 320 }}
        >
          <FindImage f={f} className="aspect-square w-full rounded-xl" />
        </motion.div>
      ))}
    </div>
  )
}

/** 영수증 그림 (사진 없는 연재 표지) */
function ReceiptArt({ total }: { total: number }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="w-[54%] -rotate-2 rounded-lg bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
        {[70, 90, 56, 80, 60].map((w, i) => (
          <div key={i} className="mb-2 flex justify-between gap-2">
            <span className="h-2 rounded-full" style={{ width: `${w * 0.6}%`, background: C.soft }} />
            <span className="h-2 w-[18%] rounded-full" style={{ background: C.soft }} />
          </div>
        ))}
        <p className="t-cap mt-2 border-t border-dashed pt-2 text-right font-semibold tabular" style={{ borderColor: C.g4 }}>
          {yenStr(total)}
        </p>
      </div>
    </div>
  )
}

/** 연재 머리: 표지 + 작은 라벨 + 제목 + 메타 */
function SeriesHead({ label, title, meta, cover }: { label: string; title: string; meta: ReactNode; cover: ReactNode }) {
  return (
    <>
      <div className="relative mx-5 aspect-[4/3] overflow-hidden rounded-2xl" style={{ background: C.soft }}>
        {cover}
      </div>
      <div className="px-5 pt-6">
        <p className="t-cap font-medium" style={{ color: C.ter }}>
          {label}
        </p>
        <h1 className="t-h2 mt-1">{title}</h1>
        <div className="t-label mt-2" style={{ color: C.ter, fontWeight: 400 }}>
          {meta}
        </div>
      </div>
    </>
  )
}

/** 회차 한 줄: 흰 카드 */
function EpRow({ n, title, meta, thumb, onClick, dim }: { n: number; title: string; meta: string; thumb?: Find | null; onClick: () => void; dim?: boolean }) {
  return (
    <li>
      <button onClick={onClick} className="flex min-h-[80px] w-full items-center gap-4 rounded-2xl bg-white px-4 py-3 text-left">
        <span className="t-title w-8 shrink-0 tabular" style={{ color: dim ? C.ter : C.ink }}>
          {pad2(n)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="t-body-m block font-semibold" style={{ color: dim ? C.ter : C.ink }}>
            {title}
          </span>
          <span className="t-cap mt-1 block tabular" style={{ color: C.ter }}>
            {meta}
          </span>
        </span>
        {thumb !== undefined && (thumb ? <FindImage f={thumb} className="size-14 shrink-0 rounded-lg" /> : <span className="size-14 shrink-0 rounded-lg" style={{ background: C.soft }} />)}
      </button>
    </li>
  )
}

/* ───────── 에디터 연재 ───────── */
export function Series2({ id, z }: { id: string; z: number }) {
  const { close, open, finds, notify } = useApp()
  const se = SERIES.find((x) => x.id === id)
  if (!se) return null
  const latest = STORIES.find((x) => x.id === se.eps[0].storyId)
  const coverFinds = (latest?.findIds ?? []).map((fid) => finds.find((f) => f.id === fid)).filter(Boolean) as Find[]
  return (
    <Page z={z}>
      <TopBar onBack={close} />
      <SeriesHead label={`Packit 에디터 연재`} title={se.title} meta={`총 ${se.eps.length}화 · 매주 업데이트`} cover={coverFinds.length ? <Collage finds={coverFinds} /> : <ReceiptArt total={42800} />} />
      <p className="t-body-m mt-4 px-5" style={{ color: C.sub, fontWeight: 400 }}>
        {se.desc}
      </p>
      <section className="mt-8 px-5">
        <SectionHead>회차</SectionHead>
        <ol className="mt-4 flex flex-col gap-2">
          {se.eps.map((e) => {
            const st = STORIES.find((x) => x.id === e.storyId)
            const thumb = st ? (finds.find((f) => f.id === st.findIds[0]) ?? null) : null
            return <EpRow key={e.ep} n={e.ep} title={e.title} meta={`${e.date}${st ? '' : ' · 준비 중'}`} thumb={thumb} dim={!st} onClick={() => (st ? open({ type: 'story', id: st.id }) : notify('다음 주에 공개돼요'))} />
          })}
        </ol>
      </section>
    </Page>
  )
}

/* ───────── 여행자 연재 ───────── */
function SeriesCover({ ts }: { ts: TravelerSeries }) {
  const { finds } = useApp()
  const list = ts.eps.map((e) => finds.find((f) => f.id === e.findId)).filter(Boolean) as Find[]
  return list.length ? <Collage finds={list} /> : <ReceiptArt total={ts.eps.reduce((a, e) => a + (e.spent ?? 0), 0)} />
}

export function TravelerSeries2({ id, z }: { id: string; z: number }) {
  const { close, open, finds, notify, tSeries } = useApp()
  const [alarm, setAlarm] = useState(false)
  const ts = tSeries.find((x) => x.id === id)
  if (!ts) return null
  const first = ts.eps.find((e) => e.findId)
  const total = ts.eps.reduce((a, e) => a + (e.spent ?? 0), 0)
  return (
    <Page z={z}>
      <TopBar onBack={close} />
      <SeriesHead
        label="여행자 연재"
        title={ts.title}
        cover={<SeriesCover ts={ts} />}
        meta={
          <button onClick={() => open({ type: 'author', name: ts.author })} className="flex items-center gap-2">
            <Avatar name={ts.author} size={24} /> {ts.author} · {ts.eps.length}화 · 구독자 {ts.subs}
          </button>
        }
      />
      <div className="px-5">
        {ts.desc && (
          <p className="t-body-m mt-4" style={{ color: C.sub, fontWeight: 400 }}>
            {ts.desc}
          </p>
        )}
        {total > 0 && (
          <p className="t-cap mt-2 tabular" style={{ color: C.ter }}>
            지금까지 쓴 돈 {yenStr(total)}
          </p>
        )}
        <div className="mt-6 flex gap-2">
          <PillButton disabled={!first} onClick={() => first?.findId && open({ type: 'find', id: first.findId })} className="flex-1">
            1화부터 읽기
          </PillButton>
          <IconBtn
            label={alarm ? '새 회차 알림 끄기' : '새 회차 알림 받기'}
            onClick={() => {
              setAlarm(!alarm)
              notify(alarm ? '새 회차 알림을 껐어요' : '새 회차가 올라오면 알려 드릴게요')
            }}
            className="size-12 bg-white"
          >
            {alarm ? <BellRing className="size-6" strokeWidth={1.6} /> : <Bell className="size-6" strokeWidth={1.6} />}
          </IconBtn>
        </div>
      </div>
      <section className="mt-8 px-5">
        <SectionHead>회차</SectionHead>
        <ol className="mt-4 flex flex-col gap-2">
          {ts.eps.map((e, i) => (
            <EpRow
              key={i}
              n={i + 1}
              title={e.title}
              meta={[e.spent ? yenStr(e.spent) : null, e.stores ? `${e.stores}곳` : null].filter(Boolean).join(' · ') || '기록'}
              thumb={e.findId ? (finds.find((f) => f.id === e.findId) ?? null) : null}
              onClick={() => (e.findId ? open({ type: 'find', id: e.findId }) : notify('예시 회차예요'))}
            />
          ))}
          {ts.ongoing && <EpRow n={ts.eps.length + 1} title="다음 화 준비 중" meta="곧 올라와요" dim onClick={() => notify('다음 화가 올라오면 알려 드릴게요')} />}
        </ol>
      </section>
    </Page>
  )
}

/* ───────── 커버 기사 ───────── */
export function Story2({ id, z }: { id: string; z: number }) {
  const { close, closeAll, finds, savedFind, toggleSaveFind, notify, setMapFocus, setTab, open } = useApp()
  const scroller = useRef<HTMLDivElement>(null)
  const refs = { story: useRef<HTMLDivElement>(null), items: useRef<HTMLDivElement>(null), map: useRef<HTMLDivElement>(null) }
  const [tab, setTabState] = useState<'story' | 'items' | 'map'>('story')
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const on = () => {
      const y = el.scrollTop + 120
      const at = (r: React.RefObject<HTMLDivElement | null>) => r.current?.offsetTop ?? 0
      setTabState(y >= at(refs.map) - 40 ? 'map' : y >= at(refs.items) ? 'items' : 'story')
    }
    el.addEventListener('scroll', on, { passive: true })
    return () => el.removeEventListener('scroll', on)
  })
  const s = STORIES.find((x) => x.id === id)
  if (!s) return null
  const se = SERIES.find((x) => x.id === s.series)
  const list = s.findIds.map((fid) => finds.find((f) => f.id === fid)).filter(Boolean) as Find[]
  const jump = (k: keyof typeof refs) => {
    const el = scroller.current
    const t = refs[k].current
    if (el && t) el.scrollTo({ top: t.offsetTop - 48, behavior: 'smooth' })
  }
  const toMap = (f: Find) => {
    setMapFocus(`f:${f.id}`)
    closeAll()
    setTab('map')
  }
  return (
    <motion.div
      ref={scroller}
      className="pk fixed inset-0 overflow-y-auto bg-white"
      style={{ zIndex: z }}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 32, stiffness: 320 }}
    >
      <div className="mx-auto w-full max-w-[480px] pb-[calc(48px+env(safe-area-inset-bottom))]">
        {/* 표지: 사진 위 글자는 아래 어두운 그라데이션 위 흰 글자 (§7.2) */}
        <div className="relative aspect-[4/5] w-full overflow-hidden" style={{ background: C.btn }}>
          <Collage finds={list} />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-6 pt-28 pb-8 text-white">
            {se && (
              <button onClick={() => open({ type: 'series', id: se.id })} className="t-cap font-medium text-white/80">
                {se.title} · {s.ep}화
              </button>
            )}
            <h1 className="t-h1 mt-2 text-balance">{s.title}</h1>
          </div>
          <div className="absolute top-0 left-0 px-5 pt-[max(8px,env(safe-area-inset-top))]">
            <BackButton onClick={close} circle />
          </div>
        </div>
        <div className="px-6 pt-6">
          <p className="t-body-m" style={{ color: C.sub, fontWeight: 400 }}>
            {s.sub}
          </p>
          <p className="t-cap mt-2" style={{ color: C.ter }}>
            글 Packit 에디터 · 사진 여행자 {list.length}명
          </p>
        </div>

        <nav className="sticky top-0 z-10 mt-6 bg-white">
          <div className="flex h-12 items-end gap-6 px-6" role="tablist">
            {(
              [
                ['story', '이야기'],
                ['items', `발견템 ${list.length}`],
                ['map', '지도'],
              ] as const
            ).map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => jump(k)} className="t-body-m relative h-10" style={{ color: tab === k ? C.ink : C.ter, fontWeight: tab === k ? 600 : 500 }}>
                {l}
                {tab === k && <motion.span layoutId="storytab" className="absolute inset-x-0 -bottom-px h-0.5" style={{ background: C.ink }} />}
              </button>
            ))}
          </div>
          <div className="h-px" style={{ background: C.line }} />
        </nav>

        <article className="px-6">
          <div ref={refs.story} className="pt-8">
            <p className="t-body-m" style={{ color: C.sub, fontWeight: 400, lineHeight: '28px' }}>
              {s.intro}
            </p>
          </div>
          <div ref={refs.items}>
            {list.map((f, i) => {
              const saved = savedFind(f.id)
              return (
                <section key={f.id} className="mt-14">
                  <p className="t-h2 tabular">{pad2(i + 1)}</p>
                  <div className="mt-2 h-0.5" style={{ background: C.ink }} />
                  <h2 className="t-h3 mt-4" style={{ fontWeight: 700 }}>
                    {f.title}
                  </h2>
                  <button onClick={() => open({ type: 'find', id: f.id })} className="mt-4 block w-full">
                    <FindImage f={f} className="aspect-[4/5] w-full rounded-2xl" />
                  </button>
                  <p className="t-cap mt-2" style={{ color: C.ter }}>
                    {f.place} · {f.area} · 사진{' '}
                    <button onClick={() => open({ type: 'author', name: f.author })} className="underline underline-offset-2">
                      {f.author}
                    </button>
                  </p>
                  <p className="t-body-m mt-4" style={{ color: C.sub, fontWeight: 400, lineHeight: '28px' }}>
                    {f.story}
                  </p>
                  <div className="mt-6 flex items-center gap-3 rounded-2xl p-3" style={{ background: C.bg }}>
                    <FindImage f={f} className="size-14 shrink-0 rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="t-label block truncate font-semibold">{f.title}</span>
                      <span className="t-cap mt-1 block tabular" style={{ color: C.ter }}>
                        {f.price != null ? `${yenStr(f.price)} · 발견 당시` : '가격 정보 없음'}
                      </span>
                    </span>
                    <IconBtn label="지도에서 보기" onClick={() => toMap(f)} className="bg-white">
                      <MapPin className="size-5" strokeWidth={1.6} />
                    </IconBtn>
                    <button
                      onClick={() => notify(toggleSaveFind(f) ? '내 여행에 저장했어요' : '저장을 취소했어요')}
                      aria-pressed={saved}
                      className="t-label flex h-11 items-center gap-1 rounded-full px-4 font-semibold"
                      style={saved ? { background: C.btn, color: '#fff' } : { background: '#fff', color: C.ink }}
                    >
                      {saved ? <BookmarkCheck className="size-5" strokeWidth={1.6} /> : <Bookmark className="size-5" strokeWidth={1.6} />} {saved ? '저장됨' : '저장'}
                    </button>
                  </div>
                </section>
              )
            })}
          </div>

          <div ref={refs.map} className="mt-16">
            <SectionHead>한 번에 돌아보기</SectionHead>
            <p className="t-label mt-2" style={{ color: C.ter, fontWeight: 400 }}>
              번호를 누르면 지도 탭에서 위치를 보여 줘요
            </p>
            <div className="relative mt-4 overflow-hidden rounded-2xl" style={{ background: C.line }}>
              <div className="relative aspect-[6/5] w-full">
                <ShibuyaMap />
                {list.map((f, i) => (
                  <button key={f.id} onClick={() => toMap(f)} aria-label={f.title} className="t-cap absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-semibold text-white ring-2 ring-white tabular" style={{ left: `${f.x}%`, top: `${f.y}%`, background: C.btn }}>
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
            <ol className="mt-4 flex flex-col gap-2">
              {list.map((f, i) => (
                <li key={f.id}>
                  <button onClick={() => toMap(f)} className="flex h-16 w-full items-center gap-3 rounded-2xl px-4 text-left" style={{ background: C.bg }}>
                    <span className="t-cap grid size-6 shrink-0 place-items-center rounded-full font-semibold text-white tabular" style={{ background: C.btn }}>
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="t-label block truncate font-semibold">{f.place}</span>
                      <span className="t-cap block truncate" style={{ color: C.ter }}>
                        {f.area}
                      </span>
                    </span>
                    <MapPin className="size-5 shrink-0" strokeWidth={1.6} style={{ color: C.sub }} />
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <p className="t-cap mt-12 text-center" style={{ color: C.ter }}>
            예시 기사예요. 실제 운영 시 여행자 발견을 에디터가 골라 엮어요.
          </p>
        </article>
      </div>
    </motion.div>
  )
}

/* ───────── 테마 모음 ───────── */
const KIND_ICON: Record<PostKind, typeof Compass> = { find: Compass, tip: Lightbulb, course: Route, ask: MessageCircleQuestion }
const kindLabel = (k?: PostKind) => POST_KINDS.find((x) => x.kind === (k ?? 'find'))!.label

function PostCard2({ f }: { f: Find }) {
  const { open, thanked, toggleThank, savedFind, toggleSaveFind, notify, comments, following, toggleFollow } = useApp()
  const k = f.kind ?? 'find'
  const I = KIND_ICON[k]
  const saved = savedFind(f.id)
  const liked = thanked.has(f.id)
  const n = comments[f.id]?.length ?? 0
  const go = () => open({ type: 'find', id: f.id })
  const sub = following.has(f.author)
  return (
    <article className="rounded-2xl bg-white p-4">
      <div className="flex items-center gap-2">
        <button onClick={() => open({ type: 'author', name: f.author })} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <Avatar name={f.author} size={28} />
          <span className="t-label truncate font-semibold">{f.author}</span>
          <span className="t-cap shrink-0" style={{ color: C.ter }}>
            {when(f.daysAgo)}
          </span>
        </button>
        {!f.mine && (
          <button onClick={() => toggleFollow(f.author)} aria-pressed={sub} className="t-label h-11 shrink-0 px-2 font-semibold" style={{ color: sub ? C.ter : C.brandStrong }}>
            {sub ? '구독 중' : '구독'}
          </button>
        )}
      </div>
      <button onClick={go} className="mt-2 block w-full text-left">
        <span className="t-cap inline-flex h-6 items-center gap-1 rounded-md px-2 font-semibold" style={{ background: C.soft, color: C.sub }}>
          <I className="size-4" strokeWidth={1.6} /> {kindLabel(k)}
        </span>
        <h3 className="t-body-m mt-2 font-semibold">{f.title}</h3>
        <p className="t-label mt-1 line-clamp-2" style={{ color: C.sub, fontWeight: 400 }}>
          {f.story}
        </p>
        {k !== 'tip' && <FindImage f={f} className="mt-4 aspect-[16/10] w-full rounded-xl" />}
        <p className="t-cap mt-2 flex items-center gap-1" style={{ color: C.ter }}>
          <MapPin className="size-4 shrink-0" strokeWidth={1.6} /> <span className="truncate">{f.place}</span>
          {f.price != null && (
            <span className="t-label ml-auto shrink-0 font-semibold tabular" style={{ color: C.ink }}>
              {yenStr(f.price)}
            </span>
          )}
        </p>
      </button>
      <div className="mt-2 flex items-center border-t pt-1" style={{ borderColor: C.line, color: C.sub }}>
        <button onClick={() => !f.mine && toggleThank(f.id)} aria-pressed={liked} aria-label={`고마워요 ${f.thanks}`} className="t-label flex h-11 items-center gap-1 pr-4">
          <Heart className="size-5" strokeWidth={1.6} style={liked ? { color: C.pinkLine, fill: C.pink } : undefined} /> <span className="tabular">{f.thanks}</span>
        </button>
        <button onClick={go} aria-label={`댓글 ${n}`} className="t-label flex h-11 items-center gap-1 pr-4">
          <MessageCircle className="size-5" strokeWidth={1.6} /> <span className="tabular">{n}</span>
        </button>
        <button onClick={() => notify(toggleSaveFind(f) ? '내 여행에 저장했어요' : '저장을 취소했어요')} aria-pressed={saved} className="t-label ml-auto flex h-11 items-center gap-1" style={saved ? { color: C.ink, fontWeight: 600 } : undefined}>
          {saved ? <BookmarkCheck className="size-5" strokeWidth={1.6} /> : <Bookmark className="size-5" strokeWidth={1.6} />} {saved ? '저장됨' : '저장'}
        </button>
      </div>
    </article>
  )
}

export function Collection2({ id, z }: { id: string; z: number }) {
  const { close, finds } = useApp()
  const c = COLLECTIONS.find((x) => x.id === id)
  if (!c) return null
  const list = finds.filter((f) => !f.mine && c.filter(f))
  return (
    <Page z={z}>
      <TopBar onBack={close} />
      <div className="px-5 pt-4">
        <p className="t-cap font-medium" style={{ color: C.ter }}>
          테마
        </p>
        <h1 className="t-h2 mt-1">{c.title}</h1>
        <p className="t-label mt-1 tabular" style={{ color: C.ter, fontWeight: 400 }}>
          발견 {list.length}개
        </p>
        <div className="mt-6 flex flex-col gap-2">
          {list.map((f) => (
            <PostCard2 key={f.id} f={f} />
          ))}
        </div>
        {!list.length && (
          <p className="t-label py-16 text-center" style={{ color: C.ter }}>
            아직 이 테마의 발견이 없어요
          </p>
        )}
      </div>
    </Page>
  )
}

/* ───────── 내 발견과 혜택 ───────── */
const LEVELS = [
  { name: '여행 새내기', min: 0 },
  { name: '골목 탐험가', min: 1000 },
  { name: '현지 큐레이터', min: 2000 },
  { name: '숨은 가게 장인', min: 5000 },
]

function Bar({ ratio }: { ratio: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full" style={{ background: C.g5 }}>
      <motion.div className="h-full rounded-full" style={{ background: C.btn }} initial={{ width: 0 }} animate={{ width: `${ratio * 100}%` }} transition={{ duration: 0.4 }} />
    </div>
  )
}

export function Benefits2({ z }: { z: number }) {
  const { close, finds, points, redeem, redeemed, open, notify } = useApp()
  const mine = finds.filter((f) => f.mine)
  const saves = mine.reduce((s, f) => s + f.saves, 0)
  const thanks = mine.reduce((s, f) => s + f.thanks, 0)
  const lvIdx = LEVELS.reduce((a, l, i) => (points >= l.min ? i : a), 0)
  const lv = LEVELS[lvIdx]
  const next = LEVELS[lvIdx + 1]
  const ratio = next ? (points - lv.min) / (next.min - lv.min) : 1
  return (
    <Page z={z}>
      <TopBar onBack={close} />
      <div className="px-5 pt-4">
        <h1 className="t-h2">내 발견과 혜택</h1>

        <section className="mt-6 rounded-2xl bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="t-label" style={{ color: C.ter, fontWeight: 400 }}>
                보유 포인트
              </p>
              <p className="t-h1 mt-1 tabular">{points.toLocaleString('ko-KR')}P</p>
            </div>
            <span className="t-cap inline-flex h-8 items-center gap-1 rounded-full px-3 font-semibold" style={{ background: C.soft }}>
              <Trophy className="size-4" strokeWidth={1.6} /> {lv.name}
            </span>
          </div>
          <div className="mt-4">
            <Bar ratio={ratio} />
          </div>
          <p className="t-cap mt-2 tabular" style={{ color: C.ter }}>
            {next ? `${next.name}까지 ${(next.min - points).toLocaleString('ko-KR')}P` : '최고 등급이에요'}
          </p>
        </section>

        <section className="mt-2 grid grid-cols-3 gap-2">
          {(
            [
              ['내 발견', mine.length],
              ['저장된 횟수', saves],
              ['고마워요', thanks],
            ] as const
          ).map(([l, v]) => (
            <div key={l} className="rounded-2xl bg-white p-4">
              <p className="t-cap" style={{ color: C.ter }}>
                {l}
              </p>
              <p className="t-title mt-1 tabular">{v}</p>
            </div>
          ))}
        </section>

        <SectionHead className="mt-10">포인트 받는 법</SectionHead>
        <ul className="mt-4 flex flex-col gap-2">
          {POINT_RULES.map((r) => (
            <li key={r.label} className="t-label flex h-14 items-center justify-between rounded-2xl bg-white px-4">
              {r.label}
              <b className="font-semibold tabular">+{r.pt}P</b>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex items-end justify-between">
          <SectionHead className="flex-1">내가 올린 발견 {mine.length}</SectionHead>
        </div>
        <button onClick={() => open({ type: 'post' })} className="t-label mt-2 flex h-11 items-center gap-1 font-semibold" style={{ color: C.brandStrong }}>
          <Flag className="size-5" strokeWidth={1.6} /> 새 발견 올리기
        </button>
        <ul className="mt-2 flex flex-col gap-2">
          {mine.map((f) => (
            <li key={f.id}>
              <button onClick={() => open({ type: 'find', id: f.id })} className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 pr-4 text-left">
                <FindImage f={f} className="size-16 shrink-0 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="t-label block truncate font-semibold">{f.title}</span>
                  <span className="t-cap mt-1 block" style={{ color: C.ter }}>
                    저장 {f.saves} · 고마워요 {f.thanks}
                  </span>
                </span>
                <span className="t-label font-semibold tabular">+{50 + f.saves * 10 + f.thanks * 5}P</span>
              </button>
            </li>
          ))}
        </ul>

        <SectionHead className="mt-10">포인트로 받는 혜택</SectionHead>
        <ul className="mt-4 flex flex-col gap-2">
          {REWARDS.map((r) => {
            const got = redeemed.includes(r.id)
            const can = points >= r.cost
            return (
              <li key={r.id} className="flex items-center gap-3 rounded-2xl bg-white p-4">
                <div className="min-w-0 flex-1">
                  <p className="t-label font-semibold">{r.title}</p>
                  <p className="t-cap mt-1" style={{ color: C.ter }}>
                    {r.sub} · <b className="font-semibold tabular" style={{ color: C.sub }}>{r.cost.toLocaleString('ko-KR')}P</b>
                  </p>
                </div>
                <button
                  disabled={got || !can}
                  onClick={() => {
                    redeem(r.id, r.cost)
                    notify(`${r.title}을(를) 받았어요`)
                  }}
                  className="t-label flex h-10 shrink-0 items-center gap-1 rounded-full px-4 font-semibold"
                  style={got ? { background: C.soft, color: C.sub } : can ? { background: C.btn, color: '#fff' } : { background: C.g3, color: '#fff' }}
                >
                  {got ? (
                    <>
                      <Check className="size-4" strokeWidth={2} /> 받음
                    </>
                  ) : can ? (
                    '교환'
                  ) : (
                    '포인트 부족'
                  )}
                </button>
              </li>
            )
          })}
        </ul>
        <p className="t-cap mt-4" style={{ color: C.ter }}>
          혜택과 제휴처는 예시예요. 실제 운영 시 지급 기준과 제휴처를 확정해요.
        </p>
      </div>
    </Page>
  )
}

/* ───────── 쇼핑 준비 현황 ───────── */
const COLS: { v: Priority; label: string }[] = [
  { v: 'must', label: '꼭 살래' },
  { v: 'maybe', label: '고민' },
  { v: 'skip', label: '안 살래' },
]

export function Plan2({ z }: { z: number }) {
  const { tripProducts, rate, trip, open, close } = useApp()
  const [tab, setTab] = useState<Priority>('must')
  const by = (v: Priority) => tripProducts.filter((p) => p.priority === v)
  const unsorted = tripProducts.filter((p) => !p.priority)
  const mustYen = by('must').reduce((s, p) => s + p.price, 0)
  const mustWon = toWon(mustYen, rate)
  const ratio = trip.budget ? Math.min(1, mustWon / trip.budget) : 0
  const items = by(tab)
  return (
    <Page z={z}>
      <TopBar
        onBack={close}
        right={
          <button onClick={() => open({ type: 'swipe' })} disabled={!tripProducts.length} className="t-label flex h-10 items-center gap-1 rounded-full bg-white px-4 font-semibold">
            <RotateCcw className="size-4" strokeWidth={1.6} /> 다시 고르기
          </button>
        }
      />
      <div className="px-5 pt-4">
        <p className="t-label" style={{ color: C.ter, fontWeight: 400 }}>
          {trip.name}
        </p>
        <h1 className="t-h2 mt-1">{unsorted.length ? '쇼핑 준비 중' : '쇼핑 준비 완료'}</h1>
        <p className="t-label mt-1" style={{ color: C.ter, fontWeight: 400 }}>
          총 {tripProducts.length}개
        </p>

        {unsorted.length > 0 && (
          <button onClick={() => open({ type: 'swipe' })} className="mt-6 flex w-full items-center gap-4 rounded-2xl bg-white p-4 text-left">
            <span className="relative h-16 w-20 shrink-0">
              {unsorted.slice(0, 3).map((p, i) => (
                <span key={p.id} className="absolute top-0 grid size-14 place-items-center rounded-xl" style={{ left: i * 12, background: C.bg, zIndex: 3 - i, transform: `rotate(${(i - 1) * 6}deg)` }}>
                  <ProductImg p={p} className="max-h-12 max-w-12" />
                </span>
              ))}
            </span>
            <span className="min-w-0 flex-1">
              <span className="t-body-m block font-semibold">미정 상품 {unsorted.length}개</span>
              <span className="t-cap mt-1 block" style={{ color: C.ter }}>
                한 장씩 넘기며 살지 말지 골라 보세요
              </span>
            </span>
            <span className="t-label flex h-10 items-center rounded-full px-4 font-semibold text-white" style={{ background: C.btn }}>
              고르기
            </span>
          </button>
        )}

        <section className="mt-2 rounded-2xl bg-white p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="t-label" style={{ color: C.ter, fontWeight: 400 }}>
                꼭 살래 예상 합계
              </p>
              <p className="t-h1 mt-1 tabular">{yenStr(mustYen)}</p>
              <p className="t-cap tabular" style={{ color: C.ter }}>
                약 {won(mustWon)}
              </p>
            </div>
            {trip.budget > 0 && (
              <div className="text-right">
                <p className="t-cap" style={{ color: C.ter }}>
                  예산
                </p>
                <p className="t-body-m font-semibold tabular">{won(trip.budget)}</p>
              </div>
            )}
          </div>
          {trip.budget > 0 && (
            <>
              <div className="mt-4">
                <Bar ratio={ratio} />
              </div>
              <p className="t-cap mt-2 tabular" style={{ color: C.ter }}>
                {mustWon <= trip.budget ? `예산까지 ${won(trip.budget - mustWon)} 남았어요` : `예산보다 ${won(mustWon - trip.budget)} 많아요`}
              </p>
            </>
          )}
        </section>

        {/* 꼭 살래 · 고민 · 안 살래 — 캐리어 꾸미기의 겉면/내부 토글과 같은 모양 */}
        <div className="mt-8 flex h-11 gap-1 rounded-full bg-white p-1" role="tablist">
          {COLS.map((c) => (
            <button key={c.v} role="tab" aria-selected={tab === c.v} onClick={() => setTab(c.v)} className={cn('t-label h-9 flex-1 rounded-full font-semibold transition')} style={{ background: tab === c.v ? C.line : 'transparent', color: tab === c.v ? C.ink : C.sub }}>
              {c.label} {by(c.v).length}
            </button>
          ))}
        </div>
        {items.length ? (
          <ul className="mt-4 flex flex-col gap-2">
            {items.map((p) => (
              <ListCard key={p.id} p={p} />
            ))}
          </ul>
        ) : (
          <p className="t-label py-12 text-center" style={{ color: C.ter }}>
            아직 없어요
          </p>
        )}
      </div>
    </Page>
  )
}
