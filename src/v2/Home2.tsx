import { AnimatePresence, motion, useReducedMotion, useMotionValue, useTransform, animate, type PanInfo } from 'motion/react'
import { Bookmark, Check, Hand, Plus, ChevronDown, ChevronRight, Clipboard, FileText, Heart, Image as ImageIcon, LayoutGrid, Link2, List, RotateCcw, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '@/lib/store'
import type { Category, Priority, Product } from '@/lib/types'
import { cn, shortRange } from '@/lib/utils'
import { C, IconBtn, MOTION, PillButton, PointBadge, Price, ProductImg, Screen, Sheet2, yenStr, wonStr, Skeleton } from './ui'

const CATS: Category[] = ['뷰티', '식품', '의약품', '의류', '잡화']
const SORTS = ['우선순위 순', '최근 담은 순', '여행자 인기순', '가격 높은 순', '가격 낮은 순'] as const
type Sort = (typeof SORTS)[number]
const RANK: Record<string, number> = { must: 0, maybe: 1, null: 2, skip: 3 }
/** 홈 전체 손보기 비교안 ?home=v2 (11/30) — Records(카드·넓은 검색창·글자 필터) + Swipe Drinks/Spending Limit(큰 합계 숫자 + 칸 나뉜 예산 막대) */

/* ───────── 홈 상단: 여행 이름 · 도시 · 날짜 + 포인트 ───────── */
export function TripHeader() {
  const { trip } = useApp()
  const [pick, setPick] = useState(false)
  return (
    <>
      <header className="relative flex h-[78px] items-center justify-between px-5 pt-3">
        <button onClick={() => setPick((v) => !v)} aria-expanded={pick} className="relative z-40 min-w-0 text-left">
          <span className="t-title flex items-center gap-1 truncate">
            {trip.name}
            <ChevronDown className={cn('size-5 shrink-0 transition', pick && 'rotate-180')} style={{ color: C.ter }} strokeWidth={1.6} />
          </span>
          <span className="t-label mt-0.5 flex gap-3" style={{ color: C.ter }}>
            <span>{trip.city}</span>
            <span className="tabular">{shortRange(trip.start, trip.end)}</span>
          </span>
        </button>
        <PointBadge />
      </header>
      <TripDropdown open={pick} onClose={() => setPick(false)} />
    </>
  )
}

/** 여행 바꾸기: 제목 바로 아래 드롭다운(홈 정렬 드롭다운과 같은 모양). 4개 이하면 전부, 5개부터 지난 여행은 한 줄로 접어 캐리어 탭으로 */
function TripDropdown({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { trips, trip, setTripId, setTab, open: openO } = useApp()
  const today = new Date().toISOString().slice(0, 10)
  // 다가오는·진행 중 여행만 위에(시작일 순), 지난 여행은 한 줄로 접어 캐리어 탭으로
  const upcomingAll = trips.filter((t) => t.end >= today).sort((a, b) => a.start.localeCompare(b.start))
  const pastAll = trips.filter((t) => t.end < today).sort((a, b) => b.start.localeCompare(a.start))
  // 여행이 4개 이하면 나누지 않고 전부 보여 줌(다가오는 → 지난 순). 5개부터 지난 여행을 한 줄로 접음
  const few = trips.length <= 4
  const upcoming = few ? [...upcomingAll, ...pastAll] : upcomingAll
  const past = few ? [] : pastAll
  const pick = (id: string) => {
    setTripId(id)
    onClose()
  }
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button aria-label="닫기" className="fixed inset-0 z-30 bg-black/15" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={MOTION.standard} className="absolute top-[78px] right-5 left-5 z-40 rounded-2xl bg-white py-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
            {!few && (
              <p className="t-cap px-4 pt-1 pb-1" style={{ color: C.ter }}>
                다가오는 여행
              </p>
            )}
            {/* 4칸 가까이 넘으면 안에서 스크롤. 3.5칸(232)에서 잘라 아래 칸이 반쯤 보이게 해 더 있다는 걸 알림 */}
            <ul role="listbox" aria-label="여행 목록" className="max-h-[232px] overflow-y-auto">
              {upcoming.map((t) => (
                <li key={t.id}>
                  <button role="option" aria-selected={t.id === trip.id} onClick={() => pick(t.id)} className="flex h-16 w-full items-center gap-3 px-4 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="t-body-m flex items-center gap-2" style={{ fontWeight: t.id === trip.id ? 700 : 500 }}>
                        {/* 그 여행의 캐리어 색 (점 10) */}
                        <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: t.suitcase.color, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)' }} />
                        <span className="truncate">{t.name}</span>
                      </span>
                      <span className="t-cap" style={{ color: C.ter }}>
                        {t.city} · {shortRange(t.start, t.end)}
                      </span>
                    </span>
                    {t.id === trip.id && <Check className="size-5 shrink-0" />}
                  </button>
                </li>
              ))}
              {!upcoming.length && (
                <li className="t-label px-4 py-3" style={{ color: C.ter }}>
                  다가오는 여행이 없어요
                </li>
              )}
            </ul>
            <div className="mx-4 my-1 h-px" style={{ background: C.line }} />
            {past.length > 0 && (
              <button
                onClick={() => {
                  onClose()
                  setTab('carry')
                }}
                className="t-body-m flex h-12 w-full items-center justify-between px-4"
              >
                <span>
                  지난 여행{' '}
                  <span className="tabular" style={{ color: C.ter }}>
                    {past.length}개
                  </span>
                </span>
                <span className="t-cap flex items-center gap-1" style={{ color: C.ter }}>
                  캐리어에서 보기 <ChevronRight className="size-4" strokeWidth={1.8} />
                </span>
              </button>
            )}
            <button
              onClick={() => {
                onClose()
                openO({ type: 'create' })
              }}
              className="t-body-m flex h-12 w-full items-center gap-2 px-4 font-semibold"
            >
              <Plus className="size-5" strokeWidth={1.8} /> 새 여행 만들기
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/* ───────── 홈 ───────── */
export function Home2() {
  const { tripProducts, open, rate } = useApp()
  const list = tripProducts.filter((p) => p.priority !== 'skip')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [sort, setSort] = useState<Sort>('우선순위 순')
  const [sortOpen, setSortOpen] = useState(false)
  const [cats, setCats] = useState<Category[]>([])
  const [q, setQ] = useState<string | null>(null)

  const shown = useMemo(() => {
    let l = list.filter((p) => (!cats.length || cats.includes(p.category)) && (!q || p.name.includes(q) || p.brand.toLowerCase().includes(q.toLowerCase())))
    l = [...l]
    if (sort === '우선순위 순') l.sort((a, b) => RANK[String(a.priority)] - RANK[String(b.priority)])
    if (sort === '여행자 인기순') l.sort((a, b) => b.pickRate - a.pickRate)
    if (sort === '가격 높은 순') l.sort((a, b) => b.price - a.price)
    if (sort === '가격 낮은 순') l.sort((a, b) => a.price - b.price)
    return l
  }, [list, cats, q, sort])
  const sum = shown.reduce((s, p) => s + p.price, 0)
  return (
    <Screen>
      <TripHeader />
      {!list.length ? <EmptyHome /> : <HomeBody2 shown={shown} sum={sum} view={view} setView={setView} sort={sort} setSort={setSort} cats={cats} setCats={setCats} q={q} setQ={setQ} />}
    </Screen>
  )
}

/** 빈 화면: 상품이 채워질 빈칸(그림) + 담기 입구는 + 버튼 하나, 그 위 말풍선 '여기서 담아요' (A-tree 빈칸 + 화살표 안내를 섞음) */
function EmptyHome() {
  const reduce = useReducedMotion()
  return (
    <div className="px-5 pt-6">
      <p className="t-body-l">아직 담은 물건이 없어요</p>
      <p className="t-label mt-1" style={{ color: C.sub, fontWeight: 400 }}>
        담은 물건은 이 빈칸에 하나씩 채워져요
      </p>
      <ul aria-hidden className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6">
        {[0, 1, 2, 3].map((i) => (
          <li key={i}>
            <span className="block aspect-square w-full rounded-2xl" style={{ border: `2px dashed ${C.g3}`, opacity: i === 0 ? 1 : 0.5 }} />
            <span className="mt-3 block h-3 w-3/4 rounded-full" style={{ background: C.line }} />
            <span className="mt-2 block h-3 w-2/5 rounded-full" style={{ background: C.line }} />
          </li>
        ))}
      </ul>
      {/* + 버튼 위 말풍선 */}
      <motion.div
        className="pointer-events-none fixed right-[max(20px,calc(50%-220px))] bottom-[calc(84px+max(34px,env(safe-area-inset-bottom)))] z-40"
        initial={{ opacity: 0, y: 8 }}
        animate={reduce ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -4, 0] }}
        transition={reduce ? MOTION.standard : { opacity: MOTION.standard, y: { duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 } }}
      >
        <span className="t-label relative block rounded-xl px-3 py-2 font-semibold whitespace-nowrap text-white" style={{ background: C.btn }}>
          여기서 담아요
          <span aria-hidden className="absolute -bottom-1 right-5 size-2 rotate-45" style={{ background: C.btn }} />
        </span>
      </motion.div>
    </div>
  )
}

/** 리스트 보기: 흰 줄 카드 + 왼쪽 사진, 오른쪽 위 우선순위 표시 · 이름 · 가격 (그리드와 같은 정보, 우선순위 바꾸기 버튼은 두지 않음) */
export function ListCard({ p }: { p: Product }) {
  const { open } = useApp()
  return (
    <li>
      <button onClick={() => open({ type: 'product', id: p.id })} className="flex h-[96px] w-full items-center gap-4 rounded-2xl bg-white pr-4 pl-4 text-left">
        <span className="grid size-[72px] shrink-0 place-items-center">
          <ProductImg p={p} className="max-h-[72px] max-w-[72px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="t-cap flex h-4 items-center gap-1" style={{ color: C.ter }}>
            <PriorityMark p={p} />
          </span>
          <span className="t-label mt-1 line-clamp-2" style={{ fontWeight: 500 }}>
            {p.name}
          </span>
          <Price yen={p.price} size="s" className="mt-1" />
        </span>
      </button>
    </li>
  )
}

/* ───────── + : 어떻게 저장할까요? ───────── */
/** 복사한 링크 카드: 실제 앱은 클립보드에 링크가 있을 때만 뜸. 프로토타입에서는 ?clip=1 로 확인 */
const CLIP = typeof location !== 'undefined' && new URLSearchParams(location.search).get('clip') === '1'
type SaveView = 'pick' | 'shots' | 'link' | 'manual'
const SAVE_TITLE: Record<SaveView, string> = { pick: '어떻게 담을까요?', shots: '사진·스크린샷', link: '링크 붙여넣기', manual: '직접 입력' }
const CLIP_URL = 'www.amazon.co.jp/dp/B07QX4JM2T'

/** 담기 시트: 방법 고르기 → 같은 시트 안에서 사진 확인 / 링크 입력 / 직접 입력으로 바뀜(Layro Family Drawer · Savee · TikTok 사진 선택) */
export function SaveSheet2() {
  const { close, open, addManual, addProducts, scan } = useApp()
  const file = useRef<HTMLInputElement>(null)
  const [view, setView] = useState<SaveView>('pick')
  // 사진
  const [shots, setShots] = useState<string[]>([])
  // 링크
  const [url, setUrl] = useState('')
  const [found, setFound] = useState<Product | null>(null)
  const [loading, setLoading] = useState(false)
  // 직접 입력
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [cat, setCat] = useState<Category | null>(null)

  const toSwipe = (ids: string[]) => {
    close()
    window.setTimeout(() => open({ type: 'swipe', ids, fresh: true }), 60)
  }
  const pickFiles = (list: FileList | null) => {
    if (!list?.length) return
    setShots((s) => [...s, ...[...list].map((f) => URL.createObjectURL(f))].slice(0, 10))
    setView('shots')
  }
  // 링크가 주소처럼 보이면 잠깐 회색 틀 → 상품 카드
  const isUrl = /\S+\.\S+/.test(url.trim())
  useEffect(() => {
    if (!isUrl) {
      setFound(null)
      return
    }
    setLoading(true)
    const t = window.setTimeout(() => {
      setFound(scan(1)[0] ?? null)
      setLoading(false)
    }, 700)
    return () => window.clearTimeout(t)
  }, [url]) // eslint-disable-line react-hooks/exhaustive-deps

  const ways = [
    { key: 'shots', label: '사진·스크린샷', sub: '여러 장을 한 번에 골라도 상품만 찾아 줘요', Icon: ImageIcon, act: () => file.current?.click() },
    { key: 'link', label: '링크 붙여넣기', sub: '쇼핑몰 상품 주소', Icon: Link2, act: () => setView('link') },
    { key: 'manual', label: '직접 입력', sub: '이름과 가격만 적기', Icon: FileText, act: () => setView('manual') },
  ]
  const back = () => {
    setView('pick')
    setShots([])
    setUrl('')
  }
  return (
    <Sheet2 open onClose={close} onBack={view === 'pick' ? undefined : back} title={SAVE_TITLE[view]}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={view} initial={{ opacity: 0, x: view === 'pick' ? -16 : 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: view === 'pick' ? 16 : -16 }} transition={MOTION.standard}>
          {view === 'pick' && (
            <>
              {CLIP && (
                <button
                  onClick={() => {
                    setUrl(CLIP_URL)
                    setView('link')
                  }}
                  className="mb-4 flex w-full items-center gap-3 rounded-2xl p-3 text-left"
                  style={{ boxShadow: `inset 0 0 0 1px ${C.g3}` }}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ background: C.bg }}>
                    <Clipboard className="size-5" strokeWidth={1.6} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="t-label block font-semibold">복사한 링크 담기</span>
                    <span className="t-cap block truncate" style={{ color: C.ter }}>
                      {CLIP_URL}
                    </span>
                  </span>
                  <span className="t-label shrink-0 rounded-full px-3 py-1 font-semibold text-white" style={{ background: C.btn }}>
                    담기
                  </span>
                </button>
              )}
              <ul className="flex flex-col gap-2">
                {ways.map(({ key, label, sub, Icon, act }) => (
                  <li key={key}>
                    <button onClick={act} className="flex h-[72px] w-full items-center gap-4 rounded-2xl px-4 text-left" style={{ background: C.bg }}>
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white">
                        <Icon className="size-5" strokeWidth={1.6} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="t-body-m block font-semibold">{label}</span>
                        <span className="t-cap block" style={{ color: C.ter }}>
                          {sub}
                        </span>
                      </span>
                      <ChevronRight className="size-5 shrink-0" strokeWidth={1.6} style={{ color: C.ter }} />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {view === 'shots' && (
            <>
              <p className="t-label -mt-2" style={{ color: C.sub, fontWeight: 400 }}>
                고른 사진 속 상품을 찾아 줘요. 최대 10장
              </p>
              <ul className="no-scrollbar -mx-6 mt-4 flex gap-2 overflow-x-auto px-6 pb-1">
                {shots.map((src, i) => (
                  <li key={src} className="relative h-[136px] w-[96px] shrink-0 overflow-hidden rounded-xl" style={{ background: C.bg }}>
                    <img src={src} alt={`고른 사진 ${i + 1}`} className="size-full object-cover" />
                    <button aria-label={`${i + 1}번째 사진 빼기`} onClick={() => setShots((s) => s.filter((x) => x !== src))} className="hit absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60">
                      <X className="size-3.5 text-white" strokeWidth={2} />
                    </button>
                  </li>
                ))}
                {shots.length < 10 && (
                  <li className="shrink-0">
                    <button onClick={() => file.current?.click()} aria-label="사진 더 고르기" className="grid h-[136px] w-[96px] place-items-center rounded-xl" style={{ border: `2px dashed ${C.g3}` }}>
                      <Plus className="size-6" strokeWidth={1.6} style={{ color: C.sub }} />
                    </button>
                  </li>
                )}
              </ul>
              <PillButton
                className="mt-6"
                disabled={!shots.length}
                onClick={() => {
                  close()
                  window.setTimeout(() => open({ type: 'analyze', mode: 'shots', images: shots }), 60)
                }}
              >
                {shots.length ? `${shots.length}장 분석하기` : '사진을 골라 주세요'}
              </PillButton>
            </>
          )}

          {view === 'link' && (
            <>
              <label className="flex h-12 items-center gap-2 rounded-xl px-4" style={{ background: '#fff', boxShadow: `inset 0 0 0 1px ${url ? C.ink : '#DCDCDA'}` }}>
                <Link2 className="size-5 shrink-0" strokeWidth={1.6} style={{ color: C.sub }} />
                <input autoFocus inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" aria-label="상품 링크" className="t-body-m min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#737370]" />
                {url ? (
                  <button aria-label="링크 지우기" onClick={() => setUrl('')} className="hit">
                    <X className="size-4" style={{ color: C.gray }} />
                  </button>
                ) : (
                  <button onClick={() => setUrl(CLIP_URL)} className="hit t-label shrink-0 font-semibold">
                    붙여넣기
                  </button>
                )}
              </label>
              {/* 미리보기: 회색 틀 → 상품 카드 (21st Link Preview) */}
              <div className="mt-3 min-h-[96px]" aria-live="polite">
                {loading ? (
                  <div className="flex h-[96px] items-center gap-4 rounded-2xl px-4" style={{ background: C.bg }}>
                    <Skeleton className="size-16 shrink-0 rounded-xl" />
                    <span className="flex flex-1 flex-col gap-2">
                      <Skeleton className="h-4 w-4/5 rounded-full" />
                      <Skeleton className="h-4 w-2/5 rounded-full" />
                    </span>
                  </div>
                ) : found ? (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={MOTION.standard} className="flex h-[96px] items-center gap-4 rounded-2xl px-4" style={{ background: C.bg }}>
                    <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-white">
                      <ProductImg p={found} className="max-h-14 max-w-14" />
                    </span>
                    <span className="min-w-0">
                      <span className="t-cap block" style={{ color: C.ter }}>
                        {found.brand}
                      </span>
                      <span className="t-label line-clamp-2">{found.name}</span>
                      <Price yen={found.price} size="s" className="mt-1" />
                    </span>
                  </motion.div>
                ) : (
                  <p className="t-cap pt-1" style={{ color: C.ter }}>
                    라쿠텐·아마존 재팬·돈키호테 등 상품 페이지 주소를 붙여 넣어 주세요
                  </p>
                )}
              </div>
              <PillButton
                className="mt-4"
                disabled={!found}
                onClick={() => {
                  if (!found) return
                  addProducts([found])
                  toSwipe([found.id])
                }}
              >
                담기
              </PillButton>
            </>
          )}

          {view === 'manual' && (
            <div className="flex flex-col gap-3">
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="상품 이름" aria-label="상품 이름" className="t-body-m h-12 rounded-xl px-4 outline-none" style={{ background: '#fff', boxShadow: `inset 0 0 0 1px ${name ? C.ink : '#DCDCDA'}` }} />
              <label className="flex h-12 items-center rounded-xl px-4" style={{ background: '#fff', boxShadow: `inset 0 0 0 1px ${price ? C.ink : '#DCDCDA'}` }}>
                <span className="t-body-m mr-1">¥</span>
                <input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} placeholder="현지 가격 (몰라도 괜찮아요)" aria-label="현지 가격" className="t-body-m min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#737370]" />
              </label>
              <div className="flex flex-wrap gap-2 pt-1" role="radiogroup" aria-label="카테고리">
                {CATS.map((c) => (
                  <button key={c} role="radio" aria-checked={cat === c} onClick={() => setCat((v) => (v === c ? null : c))} className="hit t-label h-9 rounded-full px-3 transition" style={cat === c ? { background: C.btn, color: '#fff' } : { background: '#fff', color: C.ink, boxShadow: 'inset 0 0 0 1px #DCDCDA' }}>
                    {c}
                  </button>
                ))}
              </div>
              <PillButton
                className="mt-3"
                disabled={!name.trim()}
                onClick={() => {
                  const added = addManual(name.trim(), Number(price) || 0, cat ?? '잡화')
                  toSwipe([added.id])
                }}
              >
                담기
              </PillButton>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <input
        ref={file}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          pickFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </Sheet2>
  )
}

/* ───────── 스크린샷 분석 → 리스트 ───────── */
/** 분석 중: 고른 사진 겹침 + 지나가는 줄(21st Analyzing Image), 찾은 상품이 하나씩 쌓임
 *  분석 결과: 찾은 상품마다 체크(기본 켜짐, Brink '스크린샷에서 가져오기'), 빠진 상품 직접 추가(Rodeo), 버튼에 담길 개수 */
export function Analyze2({ images = [] }: { images?: string[] }) {
  const { close, open, scan, addProducts, addManual } = useApp()
  const reduce = useReducedMotion()
  const results = useMemo(() => scan(8), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [shown, setShown] = useState(0)
  const [off, setOff] = useState<Set<string>>(new Set())
  const [extra, setExtra] = useState<Product[]>([])
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  useEffect(() => {
    if (shown >= results.length) return
    const t = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 900 : 450)
    return () => window.clearTimeout(t)
  }, [shown, results.length])
  const done = shown >= results.length
  const picked = results.filter((p) => !off.has(p.id))
  const count = picked.length + extra.length
  const n = Math.max(1, images.length)
  const toggle = (id: string) =>
    setOff((s) => {
      const x = new Set(s)
      if (x.has(id)) x.delete(id)
      else x.add(id)
      return x
    })
  return (
    <motion.div className="pk fixed inset-0 z-[60] overflow-y-auto" style={{ background: C.bg }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col pt-[env(safe-area-inset-top)]">
        <header className="flex h-[60px] items-center px-3">
          <IconBtn label="닫기" onClick={close}>
            <X className="size-6" strokeWidth={1.6} />
          </IconBtn>
        </header>

        {/* 고른 사진 겹침 + 분석 중엔 밝은 줄이 위아래로 지나감 */}
        <div className="relative mx-5 h-[104px] w-[136px]" aria-hidden>
          {(images.length ? images.slice(0, 3) : [null, null]).map((src, i, arr) => (
            <span key={i} className="absolute top-2 h-[88px] w-16 overflow-hidden rounded-xl" style={{ left: i * 28, rotate: `${(i - (arr.length - 1) / 2) * 6}deg`, background: C.soft, boxShadow: '0 0 0 2px #fff', zIndex: i }}>
              {src && <img src={src} alt="" className="size-full object-cover" />}
              {!done && !reduce && <motion.span className="absolute inset-x-0 h-6" style={{ background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.7), transparent)' }} initial={{ top: -24 }} animate={{ top: 88 }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.15 }} />}
            </span>
          ))}
          {done && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={MOTION.standard} className="absolute -right-2 bottom-0 z-10 grid size-8 place-items-center rounded-full text-white" style={{ background: C.btn, boxShadow: '0 0 0 2px #fff' }}>
              <Check className="size-4" strokeWidth={2.4} />
            </motion.span>
          )}
        </div>

        <h1 className="t-h3 mt-4 px-5" style={{ fontWeight: 500 }} aria-live="polite">
          {done ? (
            <>
              <b className="font-bold">{results.length}개</b>를 찾았어요
            </>
          ) : (
            <>
              {n}장에서 상품을 찾고 있어요 <Dots />
            </>
          )}
        </h1>

        <ul className="mt-4 flex flex-col gap-2 px-5">
          {results.slice(0, shown).map((p) => {
            const on = !off.has(p.id)
            return (
              <motion.li key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <button role={done ? 'checkbox' : undefined} aria-checked={done ? on : undefined} disabled={!done} onClick={() => toggle(p.id)} className="flex h-[96px] w-full items-center gap-4 rounded-2xl bg-white pr-4 pl-4 text-left transition" style={{ opacity: on ? 1 : 0.48 }}>
                  <span className="grid size-[72px] shrink-0 place-items-center">
                    <ProductImg p={p} className="max-h-[72px] max-w-[72px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="t-label line-clamp-2">{p.name}</span>
                    <Price yen={p.price} size="s" className="mt-1" />
                  </span>
                  {done && (
                    <span className="grid size-7 shrink-0 place-items-center rounded-full transition" style={on ? { background: C.btn, color: '#fff' } : { boxShadow: `inset 0 0 0 2px ${C.g3}` }}>
                      {on && <Check className="size-4" strokeWidth={2.4} />}
                    </span>
                  )}
                </button>
              </motion.li>
            )
          })}
          {/* 직접 추가한 상품 */}
          {extra.map((p) => (
            <motion.li key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex h-16 items-center justify-between rounded-2xl bg-white px-4">
              <span className="t-label truncate">{p.name}</span>
              <span className="t-cap shrink-0" style={{ color: C.ter }}>
                직접 추가
              </span>
            </motion.li>
          ))}
          {/* 아직 못 찾은 자리: 스켈레톤(최대 3칸) */}
          {Array.from({ length: Math.min(3, results.length - shown) }, (_, k) => (
            <li key={`sk${k}`} aria-hidden className="flex h-[96px] items-center gap-4 rounded-2xl bg-white pr-5 pl-4">
              <Skeleton className="size-[72px] shrink-0 rounded-xl" />
              <span className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-4/5 rounded-full" />
                <Skeleton className="h-4 w-2/5 rounded-full" />
              </span>
            </li>
          ))}
        </ul>

        {/* 빠진 상품 직접 추가 (Rodeo 'Anything missing?') */}
        {done && (
          <div className="mt-3 px-5">
            {adding ? (
              <div className="flex h-12 items-center gap-2 rounded-xl bg-white px-4" style={{ boxShadow: `inset 0 0 0 1px ${newName ? C.ink : '#DCDCDA'}` }}>
                <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="빠진 상품 이름" aria-label="빠진 상품 이름" className="t-body-m min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#737370]" />
                <button
                  disabled={!newName.trim()}
                  onClick={() => {
                    const p = addManual(newName.trim(), 0, '잡화')
                    setExtra((x) => [...x, p])
                    setNewName('')
                    setAdding(false)
                  }}
                  className="hit t-label shrink-0 font-semibold disabled:opacity-40"
                >
                  추가
                </button>
              </div>
            ) : (
              <button onClick={() => setAdding(true)} className="hit t-label flex h-11 items-center gap-1" style={{ color: C.sub }}>
                <Plus className="size-4" strokeWidth={1.8} /> 빠진 상품이 있나요? 직접 추가
              </button>
            )}
          </div>
        )}

        <div className="sticky bottom-0 mt-auto px-5 pt-4 pb-[max(34px,env(safe-area-inset-bottom))]" style={{ background: `linear-gradient(to top, ${C.bg} 76%, transparent)` }}>
          <PillButton
            disabled={!done || !count}
            dark={done && count > 0}
            onClick={() => {
              addProducts(picked)
              close()
              window.setTimeout(() => open({ type: 'swipe', ids: [...picked, ...extra].map((r) => r.id), fresh: true }), 60)
            }}
          >
            {!done ? '찾는 중이에요' : count ? `${count}개 담고 우선순위 정하기` : '담을 상품을 골라 주세요'}
          </PillButton>
        </div>
      </div>
    </motion.div>
  )
}

function Dots() {
  return (
    <span className="inline-flex gap-1 align-middle">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="inline-block size-1 rounded-full bg-current" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} />
      ))}
    </span>
  )
}

/* ───────── 스와이프로 우선순위 ───────── */
type Decision = Exclude<Priority, never>
const DECIDE: Record<'right' | 'left' | 'down', Decision> = { right: 'must', left: 'skip', down: 'maybe' }

const SWIPE_HINT_KEY = 'pk-swipe-hint-seen'

export function Swipe2({ ids, fresh }: { ids?: string[]; fresh?: boolean }) {
  const { tripProducts, setPriority, close, notify } = useApp()
  const deck = useMemo(() => (ids ? tripProducts.filter((p) => ids.includes(p.id)) : tripProducts), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0)
  const [hist, setHist] = useState<{ id: string; prev: Priority | null }[]>([])
  // 버튼으로 결정할 때 카드가 같은 방향으로 날아가게 하는 신호
  const [cmd, setCmd] = useState<{ dir: 'right' | 'left' | 'down'; n: number } | null>(null)
  const press = (dir: 'right' | 'left' | 'down') => setCmd((c) => ({ dir, n: (c?.n ?? 0) + 1 }))
  // 처음 한 번만: 카드가 스스로 살짝 좌우로 움직이며 넘길 수 있다고 알려 줌(제스처 힌트). ?hint=1 이면 항상
  const [hint, setHint] = useState(() => {
    try {
      return new URLSearchParams(location.search).get('hint') === '1' || !localStorage.getItem(SWIPE_HINT_KEY)
    } catch {
      return false
    }
  })
  const cur = deck[i]
  const decide = (dir: keyof typeof DECIDE) => {
    if (!cur) return
    if (hint) {
      setHint(false)
      try {
        localStorage.setItem(SWIPE_HINT_KEY, '1')
      } catch {
        /* 저장 못 하면 다음에도 한 번 더 보여 줌 */
      }
    }
    setHist((h) => [...h, { id: cur.id, prev: cur.priority }])
    setPriority(cur.id, DECIDE[dir])
    setI((n) => n + 1)
  }
  const undo = () => {
    const last = hist[hist.length - 1]
    if (!last) return
    setPriority(last.id, last.prev)
    setHist((h) => h.slice(0, -1))
    setI((n) => Math.max(0, n - 1))
  }
  useEffect(() => {
    if (deck.length && i >= deck.length) {
      close()
      notify(fresh ? '우선순위를 정했어요' : '우선순위를 다시 골랐어요')
    }
  }, [i, deck.length]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') press('right')
      if (e.key === 'ArrowLeft') press('left')
      if (e.key === 'ArrowDown') press('down')
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  return (
    <motion.div className="pk fixed inset-0 z-[60] overflow-hidden" style={{ background: C.bg }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="mx-auto flex h-dvh w-full max-w-[480px] flex-col pt-[env(safe-area-inset-top)]">
        <header className="flex h-[60px] items-center px-3">
          <IconBtn label="닫기" onClick={close}>
            <X className="size-6" strokeWidth={1.6} />
          </IconBtn>
        </header>
        <div className="flex h-[42px] items-center justify-between px-6">
          <h1 className="t-h3">스와이프로 빠르게 결정해볼까요?</h1>
          <span className="t-label tabular" style={{ color: C.sub }}>
            {Math.min(i + 1, deck.length)}/{deck.length}
          </span>
        </div>
        <div className="mx-6 mt-2 h-1 rounded-full" style={{ background: C.g5 }}>
          <motion.div className="h-1 rounded-full" style={{ background: C.gray }} animate={{ width: `${(i / Math.max(1, deck.length)) * 100}%` }} />
        </div>
        <div className="relative mx-auto mt-8 h-[440px] w-[312px] max-w-[calc(100%-48px)]">
          {/* 뒤에 남은 카드: 기울이지 않고 아래로 2겹 (21st Card Stack · Swipe Deck) */}
          {deck[i + 2] && <div aria-hidden className="absolute inset-0 rounded-2xl bg-white" style={{ transform: 'translateY(16px) scale(0.92)', transformOrigin: 'bottom center', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }} />}
          {deck[i + 1] && (
            <div aria-hidden className="absolute inset-0" style={{ transform: 'translateY(8px) scale(0.96)', transformOrigin: 'bottom center' }}>
              <SwipeCard key={deck[i + 1].id} p={deck[i + 1]} back />
            </div>
          )}
          <AnimatePresence>{cur && <SwipeCard key={cur.id} p={cur} onDecide={decide} cmd={cmd} hint={hint && i === 0} />}</AnimatePresence>
          {/* 힌트 말풍선: 첫 결정 전까지 */}
          <AnimatePresence>
            {hint && i === 0 && (
              <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ ...MOTION.standard, delay: 0.4 }} className="t-label pointer-events-none absolute inset-x-0 -bottom-10 mx-auto flex w-fit items-center gap-1.5" style={{ color: C.ter }}>
                <Hand className="size-4" strokeWidth={1.8} />
                옆으로 넘겨서 골라요
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* 결정 버튼: 동그란 아이콘 + 아래 이름 (꼭 살래만 크고 검정) */}
        <div className="relative z-10 mt-16 flex items-end justify-center gap-6 px-6">
          {(
            [
              ['left', '안 살래', <X key="x" className="size-6" strokeWidth={1.8} />],
              ['down', '고민', <Bookmark key="b" className="size-6" strokeWidth={1.6} />],
              ['right', '꼭 살래', <Heart key="h" className="size-7" style={{ fill: C.pink, color: C.pink }} />],
            ] as const
          ).map(([dir, label, icon]) => {
            const main = dir === 'right'
            return (
              <button key={dir} onClick={() => press(dir)} disabled={!cur} className="flex flex-col items-center gap-1.5">
                <span className={cn('grid place-items-center rounded-full transition active:scale-95', main ? 'size-16' : 'size-14 bg-white')} style={main ? { background: C.btn } : { boxShadow: 'inset 0 0 0 1px #DCDCDA', color: C.ink }}>
                  {icon}
                </span>
                <span className="t-label" style={{ color: main ? C.ink : C.sub, fontWeight: main ? 600 : 500 }}>
                  {label}
                </span>
              </button>
            )
          })}
        </div>
        {/* 남은 개수 · 되돌리기(하나 고른 뒤에만) */}
        <div className="flex h-11 items-center justify-center gap-3 pb-[max(20px,env(safe-area-inset-bottom))] pt-3" aria-live="polite">
          <span className="t-cap tabular" style={{ color: C.ter }}>
            {deck.length - i > 1 ? `${deck.length - i - 1}개 남았어요` : '마지막이에요'}
          </span>
          {hist.length > 0 && (
            <>
              <span aria-hidden className="h-3 w-px" style={{ background: C.g3 }} />
              <button onClick={undo} className="hit t-cap flex items-center gap-1 font-semibold" style={{ color: C.sub }}>
                <RotateCcw className="size-3.5" strokeWidth={1.8} />
                되돌리기
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function SwipeCard({ p, back, onDecide, cmd, hint }: { p: Product; back?: boolean; onDecide?: (d: 'right' | 'left' | 'down') => void; cmd?: { dir: 'right' | 'left' | 'down'; n: number } | null; hint?: boolean }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rot = useTransform(x, [-200, 200], [-14, 14])
  const must = useTransform(x, [20, 110], [0, 1])
  const skip = useTransform(x, [-110, -20], [1, 0])
  const maybe = useTransform(y, [20, 110], [0, 1])
  const end = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info
    if (offset.x > 110 || velocity.x > 600) return fly('right')
    if (offset.x < -110 || velocity.x < -600) return fly('left')
    if (offset.y > 110 || velocity.y > 600) return fly('down')
    animate(x, 0, { type: 'spring', stiffness: 400, damping: 30 })
    animate(y, 0, { type: 'spring', stiffness: 400, damping: 30 })
  }
  const [flying, setFlying] = useState<'right' | 'left' | 'down' | null>(null)
  const fly = (d: 'right' | 'left' | 'down') => {
    setFlying(d)
    const to = d === 'right' ? { x: 520 } : d === 'left' ? { x: -520 } : { y: 700 }
    if ('x' in to) animate(x, to.x!, { duration: 0.25 })
    if ('y' in to) animate(y, to.y!, { duration: 0.25 })
    window.setTimeout(() => onDecide?.(d), 180)
  }
  // 제스처 힌트: 오른쪽으로 살짝 → 돌아옴 → 왼쪽으로 살짝 → 돌아옴 (움직임 줄이기면 생략)
  const reduceMotion = useReducedMotion()
  useEffect(() => {
    if (!hint || reduceMotion) return
    let stop = false
    const run = async () => {
      await new Promise((r) => window.setTimeout(r, 700))
      for (const to of [72, 0, -72, 0]) {
        if (stop) return
        await animate(x, to, { duration: 0.45, ease: 'easeInOut' })
      }
    }
    run()
    return () => {
      stop = true
    }
  }, [hint]) // eslint-disable-line react-hooks/exhaustive-deps
  // 버튼을 누르면 손으로 넘긴 것과 같은 방향으로 날아감
  const seen = useRef(cmd?.n ?? 0)
  useEffect(() => {
    if (!cmd || cmd.n === seen.current) return
    seen.current = cmd.n
    fly(cmd.dir)
  }, [cmd]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <motion.div
      className={cn('absolute inset-0 flex touch-none flex-col rounded-2xl bg-white px-6 pt-6 pb-6 shadow-[0_8px_24px_rgba(0,0,0,0.06)]', back ? 'pointer-events-none touch-auto' : 'cursor-grab active:cursor-grabbing')}
      style={back ? undefined : { x, y, rotate: rot }}
      drag={!back}
      dragMomentum={false}
      onDragEnd={end}
      initial={back ? false : { scale: 0.96, opacity: 1 }}
      animate={back ? undefined : { scale: 1, opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
    >
      <div className="relative grid flex-1 place-items-center">
        <ProductImg p={p} className="max-h-[248px] max-w-[220px]" />
        {!back && (
          <>
            <Tag on={flying === 'right'} style={{ opacity: must }} label="꼭 살래" dark icon={<Heart className="size-3.5" style={{ fill: C.pink, color: C.pink }} />} />
            <Tag on={flying === 'left'} style={{ opacity: skip }} label="안 살래" icon={<X className="size-3.5" strokeWidth={2} />} />
            <Tag on={flying === 'down'} style={{ opacity: maybe }} label="고민" icon={<Bookmark className="size-3.5" strokeWidth={1.8} />} />
          </>
        )}
      </div>
      <p className="t-cap mt-4" style={{ color: C.ter }}>
        {p.brand}
      </p>
      <p className="t-body-m mt-1 truncate">{p.name}</p>
      <Price yen={p.price} size="l" className="mt-3" />
    </motion.div>
  )
}

/** 결정 표시: 카드 왼쪽 위 작은 알약 (21st Card Stack '✓ Shortlist'). 끄는 만큼 진해지고, 버튼으로 고르면 바로 켜짐 */
function Tag({ label, icon, dark, on, style }: { label: string; icon: React.ReactNode; dark?: boolean; on: boolean; style: React.ComponentProps<typeof motion.span>['style'] }) {
  return (
    <motion.span className="t-label pointer-events-none absolute top-0 left-0 flex h-8 items-center gap-1 rounded-full px-3 font-semibold" style={{ ...style, ...(on ? { opacity: 1 } : null), background: dark ? C.btn : '#fff', color: dark ? '#fff' : C.ink, boxShadow: dark ? undefined : 'inset 0 0 0 1px #DCDCDA' }}>
      {icon}
      {label}
    </motion.span>
  )
}

/* ───────── 홈 본문: 넓은 검색 · 카테고리 칩 · 정렬 줄 · 사진 중심 카드 ───────── */
/** 칩 모양(12/2 확정): 회색 채움 · 테두리 없음, 고르면 검정 */
const chipStyle = (on: boolean): React.CSSProperties => (on ? { background: C.btn, color: '#fff' } : { background: '#EDEDEB', color: C.ink })

function CatChips({ cats, setCats }: { cats: Category[]; setCats: (f: (s: Category[]) => Category[]) => void }) {
  return (
    <>
      {(['전체', ...CATS] as const).map((c) => {
        const on = c === '전체' ? !cats.length : cats.includes(c as Category)
        return (
          <button key={c} onClick={() => (c === '전체' ? setCats(() => []) : setCats((s) => (s.includes(c as Category) ? s.filter((x) => x !== c) : [...s, c as Category])))} aria-pressed={on} className="hit t-label h-9 shrink-0 rounded-full px-3 transition" style={chipStyle(on)}>
            {c}
          </button>
        )
      })}
    </>
  )
}

function SearchField({ q, setQ }: { q: string; setQ: (v: string | null) => void }) {
  return (
    <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full px-4" style={{ background: '#fff', boxShadow: 'inset 0 0 0 1px #DCDCDA' }}>
      <Search className="size-5 shrink-0" strokeWidth={1.6} />
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="담은 상품 검색" aria-label="담은 상품 검색" className="t-label min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#737370]" />
      <button aria-label="검색 닫기" onClick={() => setQ(null)} className="hit">
        <X className="size-4" style={{ color: C.gray }} />
      </button>
    </label>
  )
}

function HomeBody2({
  shown,
  sum,
  view,
  setView,
  sort,
  setSort,
  cats,
  setCats,
  q,
  setQ,
}: {
  shown: Product[]
  sum: number
  view: 'grid' | 'list'
  setView: (v: 'grid' | 'list') => void
  sort: Sort
  setSort: (s: Sort) => void
  cats: Category[]
  setCats: (f: (s: Category[]) => Category[]) => void
  q: string | null
  setQ: (v: string | null) => void
}) {
  const { rate, open } = useApp()
  const [sortOpen, setSortOpen] = useState(false)
  return (
    <>
      {/* 검색 + 카테고리 한 줄(12/2 확정, Surf Coffee): 돋보기 칩이 맨 앞, 누르면 이 줄이 검색창으로 바뀜. 칩은 회색 채움 */}
      <div className="mt-4 px-5">
        {q === null ? (
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
            <button onClick={() => setQ('')} aria-label="담은 상품 검색" className="hit grid h-9 w-12 shrink-0 place-items-center rounded-full" style={chipStyle(false)}>
              <Search className="size-5" strokeWidth={1.6} />
            </button>
            <CatChips cats={cats} setCats={setCats} />
          </div>
        ) : (
          <SearchField q={q} setQ={setQ} />
        )}
      </div>

      {/* 정렬(글자 + 화살표) · 개수 · 보기 전환 */}
      <div className="relative mt-3 flex h-10 items-center justify-between px-5">
        <button onClick={() => setSortOpen((v) => !v)} aria-expanded={sortOpen} aria-haspopup="listbox" className="hit t-label flex items-center gap-1" style={{ color: C.sub }}>
          {sort}
          <ChevronDown className={cn('size-4 transition', sortOpen && 'rotate-180')} strokeWidth={1.8} />
          <span className="ml-2 tabular" style={{ color: C.ter, fontWeight: 400 }}>
            {shown.length}개 · {yenStr(sum)}
          </span>
          <span className="sr-only">{wonStr(sum, rate)}</span>
        </button>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="보기 방식">
          {(['grid', 'list'] as const).map((v) => (
            <button key={v} role="radio" aria-checked={view === v} aria-label={v === 'grid' ? '그리드' : '리스트'} onClick={() => setView(v)} className="grid size-10 place-items-center rounded-xl transition" style={{ background: view === v ? '#fff' : 'transparent', color: view === v ? C.ink : C.ter }}>
              {v === 'grid' ? <LayoutGrid className="size-5" strokeWidth={1.6} /> : <List className="size-5" strokeWidth={1.6} />}
            </button>
          ))}
        </div>
        <AnimatePresence>
          {sortOpen && (
            <>
              <motion.button aria-label="닫기" className="fixed inset-0 z-30 bg-black/15" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSortOpen(false)} />
              <motion.ul role="listbox" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute top-11 left-5 z-40 w-[176px] rounded-2xl bg-white py-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
                {SORTS.map((x) => (
                  <li key={x}>
                    <button
                      role="option"
                      aria-selected={x === sort}
                      onClick={() => {
                        setSort(x)
                        setSortOpen(false)
                      }}
                      className="t-label flex h-11 w-full items-center px-3 text-left"
                      style={{ color: x === sort ? C.ink : C.gray, fontWeight: x === sort ? 600 : 500 }}
                    >
                      {x}
                    </button>
                  </li>
                ))}
                {
                  <li className="mt-1 border-t pt-1" style={{ borderColor: C.line }}>
                    <button
                      onClick={() => {
                        setSortOpen(false)
                        open({ type: 'swipe' })
                      }}
                      className="t-label flex h-11 w-full items-center px-3 text-left font-medium"
                      style={{ color: C.ink }}
                    >
                      우선순위 다시 고르기
                    </button>
                  </li>
                }
              </motion.ul>
            </>
          )}
        </AnimatePresence>
      </div>

      {view === 'grid' ? (
        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-6 px-5">
          {shown.map((p) => (
            <GridCard2 key={p.id} p={p} />
          ))}
        </ul>
      ) : (
        <ul className="mt-2 flex flex-col gap-2 px-5">
          {shown.map((p) => (
            <ListCard key={p.id} p={p} />
          ))}
        </ul>
      )}
      {!shown.length && (
        <p className="t-label py-16 text-center" style={{ color: C.gray }}>
          조건에 맞는 상품이 없어요
        </p>
      )}
    </>
  )
}

/** 사진 중심 카드: 흰 카드 틀 없이 정사각 사진 칸 + 아래 우선순위 표시·이름·가격 */
function PriorityMark({ p }: { p: Product }) {
  return p.priority === 'must' ? (
    <>
      <Heart className="size-3" style={{ color: C.pinkLine, fill: C.pink }} /> 꼭 살래
    </>
  ) : p.priority === 'maybe' ? (
    <>
      <Bookmark className="size-3" style={{ color: C.gray, fill: C.gray }} /> 고민
    </>
  ) : (
    <>{p.brand}</>
  )
}
/** 그리드 카드(12/2 확정, 이미지 = 그래픽): 카드 배경 없이 누끼를 크게 세우고, 아래 옅은 바닥 그림자로 '한 물건 = 한 칸'을 묶음 */
function GridCard2({ p }: { p: Product }) {
  const { open } = useApp()
  return (
    <li>
      <button onClick={() => open({ type: 'product', id: p.id })} className="block w-full text-left">
        <span className="relative grid aspect-square w-full place-items-end justify-center pb-3">
          <span aria-hidden className="absolute bottom-2 left-1/2 h-3 w-24 -translate-x-1/2 rounded-[50%]" style={{ background: 'radial-gradient(closest-side, rgba(0,0,0,0.08), rgba(0,0,0,0))' }} />
          <ProductImg p={p} className="relative max-h-[148px] max-w-[148px]" />
        </span>
        <span className="block px-1 pt-2">
          <span className="t-cap flex h-4 items-center gap-1" style={{ color: C.ter }}>
            <PriorityMark p={p} />
          </span>
          <span className="t-label mt-1 line-clamp-2 min-h-10" style={{ fontWeight: 500 }}>
            {p.name}
          </span>
          <Price yen={p.price} size="s" className="mt-1" />
        </span>
      </button>
    </li>
  )
}
