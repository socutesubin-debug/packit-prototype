import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronLeft, ChevronRight, MapPin, Search } from 'lucide-react'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import carrierImg from '@/assets/onb/carrier.png'
import tokyoImg from '@/assets/onb/city-tokyo.jpg'
import osakaImg from '@/assets/onb/cities/osaka.jpg'
import sapporoImg from '@/assets/onb/cities/sapporo.jpg'
import okinawaImg from '@/assets/onb/cities/okinawa.jpg'
import fukuokaImg from '@/assets/onb/cities/fukuoka.jpg'
import bangkokImg from '@/assets/onb/cities/bangkok.jpg'
import shanghaiImg from '@/assets/onb/cities/shanghai.jpg'
import newyorkImg from '@/assets/onb/cities/newyork.jpg'
import parisImg from '@/assets/onb/cities/paris.jpg'
import { CITIES, REGIONS, SUITCASE_COLORS } from '@/lib/data'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { PillButton } from './LoginButton'
import { TripRangeCalendar, rangeLabel } from '@/v2/TripRangeCalendar'
import { NumberFlow } from '@/v2/kit/NumberFlow'
import { MOTION, Sheet2 } from '@/v2/ui'

/*
 * 피그마 시안2 · 여행 생성 1~3 (480:3376 / 480:3377 / 480:3378)
 * 홀수 값은 전부 짝수로 맞춤: 이미지 92×75→92×76, 간격 3→4 · 9→8 · 17→16, 아이콘 19·21→20, 13px→14px
 */

/** 3D 캐리어는 Three.js가 커서 필요할 때만 불러옴 */
const Carrier3D = lazy(() => import('@/v2/Carrier3D').then((m) => ({ default: m.Carrier3D })))

const C = {
  bg: '#FAFAFA',
  ink: '#111111',
  btn: '#24222D',
  sub: '#666661',
  ter: '#737370',
  gray: '#737370',
  g3: '#C7C7CC',
  g4: '#949490',
  g5: '#E5E5EA',
  line: '#EDEDED',
}

export function CreateTrip({ first }: { first?: boolean }) {
  const { addTrip, close, setTab, notify } = useApp()
  const [step, setStep] = useState(0)
  const [region, setRegion] = useState('전체')
  const [q, setQ] = useState('')
  const [cityId, setCityId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [range, setRange] = useState<{ start?: string; end?: string }>({})
  const [budget, setBudget] = useState(0) // 만원 · 0 = 아직 미정(건너뛸 수 있음)
  const [colorIdx, setColorIdx] = useState(0)

  const city = CITIES.find((c) => c.id === cityId)
  const cities = CITIES.filter((c) => (region === '전체' || c.region === region) && (c.name.includes(q) || c.sub.includes(q)))
  const canNext = step === 0 ? !!city : true

  const finish = () => {
    if (!city) return
    addTrip({
      name: name.trim() || `${city.name} 쇼핑 여행`,
      city: city.name,
      start: range.start ?? '',
      end: range.end ?? range.start ?? '',
      budget: budget * 10000,
      suitcase: { model: 'ribbed', color: SUITCASE_COLORS[colorIdx].value },
    })
    setTab('home')
    close()
    notify('새 여행이 만들어졌어요')
  }
  const back = () => (step ? setStep(step - 1) : close())

  return (
    <motion.div className="pk fixed inset-0 z-[55] overflow-y-auto" style={{ background: C.bg }} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}>
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col pt-[env(safe-area-inset-top)]">
        {/* 진행 표시(11/30 확정): 뒤로 옆 가는 막대 하나 + n/3. 처음 만들 때 1단계는 뒤로 대신 빈자리 */}
        <header className="flex h-[60px] shrink-0 items-center gap-3 px-5">
          {step === 0 && first ? (
            <span className="-ml-3 size-11 shrink-0" />
          ) : (
            <button onClick={back} aria-label={step ? '이전' : '닫기'} className="-ml-3 grid size-11 shrink-0 place-items-center">
              <ChevronLeft className="size-6" strokeWidth={1.6} />
            </button>
          )}
          <span className="h-1 flex-1 overflow-hidden rounded-full" style={{ background: C.line }} role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1} aria-label="진행">
            <motion.span className="block h-full rounded-full" initial={false} animate={{ width: `${((step + 1) / 3) * 100}%` }} transition={MOTION.page} style={{ background: C.btn }} />
          </span>
          <span className="t-cap w-8 text-right tabular" style={{ color: C.sub }}>
            {step + 1}/3
          </span>
        </header>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }} className="flex flex-1 flex-col">
            {step === 0 && <StepCity q={q} setQ={setQ} region={region} setRegion={setRegion} cities={cities} cityId={cityId} setCityId={setCityId} />}
            {step === 1 && city && <StepInfo city={city} onChangeCity={() => setStep(0)} name={name} setName={setName} range={range} setRange={setRange} budget={budget} setBudget={setBudget} />}
            {step === 2 && <StepCarrier idx={colorIdx} setIdx={setColorIdx} />}
          </motion.div>
        </AnimatePresence>

        {/* 하단 버튼: 좌우 20 · 아래 34(홈 인디케이터) */}
        <div className="sticky bottom-0 shrink-0 px-5 pt-4 pb-[max(34px,env(safe-area-inset-bottom))]" style={{ background: `linear-gradient(to top, ${C.bg} 76%, transparent)` }}>
          <PillButton disabled={!canNext} onClick={() => (step < 2 ? setStep(step + 1) : finish())} style={{ background: canNext ? C.btn : C.g3 }}>
            {step < 2 ? '다음' : '여행 생성'}
          </PillButton>
        </div>
      </div>
    </motion.div>
  )
}

/* ───────── 1/3 여행지 선택 ───────── */

/** 도시 사진 (Unsplash, 무료 사용 라이선스) */
const CITY_IMG: Record<string, string> = { tokyo: tokyoImg, osaka: osakaImg, sapporo: sapporoImg, okinawa: okinawaImg, fukuoka: fukuokaImg, bangkok: bangkokImg, shanghai: shanghaiImg, newyork: newyorkImg, paris: parisImg }
/** 검색창·지역 칩(11/30 확정): 흰 바탕 + 얇은 회색 테두리, 글자·돋보기 검정 */
const SCH = { field: { background: '#fff', boxShadow: 'inset 0 0 0 1px #DCDCDA' }, chip: { background: '#fff', color: '#111111', boxShadow: 'inset 0 0 0 1px #DCDCDA' }, icon: '#111111' }
/** 리스트형(지역 묶음·현지어)은 도시가 늘면 다시 보기 위해 ?city=list 로 남겨 둠 (11/30) */
const CITY_V = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('city') : null
const LOCAL: Record<string, string> = { tokyo: '東京', osaka: '大阪', sapporo: '札幌', okinawa: '沖縄', fukuoka: '福岡', bangkok: 'กรุงเทพฯ', shanghai: '上海', newyork: 'New York', paris: 'Paris' }

/* 여행지 목록(11/30 확정): 사진 2열 카드 — Dribbble Headout 'Select a City' 벤치마킹 */

function StepCity({ q, setQ, region, setRegion, cities, cityId, setCityId }: { q: string; setQ: (v: string) => void; region: string; setRegion: (v: string) => void; cities: typeof CITIES; cityId: string | null; setCityId: (v: string) => void }) {
  return (
    <div className="flex flex-1 flex-col">
      <h1 className="t-h2 px-5 pb-4">어디로 떠나시나요?</h1>
      <div className="px-5">
        {/* 검색 h40 */}
        <label className="flex h-11 items-center gap-3 rounded-full px-4" style={SCH.field}>
          <Search className="size-5 shrink-0" style={{ color: SCH.icon }} strokeWidth={1.6} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="여행지를 검색해보세요" className="t-label min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#737370]" />
        </label>
      </div>
      {/* 지역 칩: 오른쪽으로 흘러넘침 */}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-5">
        {REGIONS.map((r) => {
          const on = region === r
          return (
            <button key={r} onClick={() => setRegion(r)} aria-pressed={on} className="hit t-label h-9 shrink-0 rounded-full px-3 transition" style={on ? { background: C.btn, color: '#fff' } : SCH.chip}>
              {r}
            </button>
          )
        })}
      </div>
      {/* 비교안 ?city=list: 리스트형 — 지역별 묶음 제목 > 도시 이름(현지어 함께) > 동네 순으로 위계 */}
      {CITY_V === 'list' ? (
        <div className="mt-6 flex flex-col gap-6 px-5 pb-4">
          {REGIONS.filter((r) => r !== '전체' && cities.some((c) => c.region === r)).map((r) => (
            <section key={r}>
              <h2 className="t-cap flex items-center gap-1 px-1 pb-2 font-semibold" style={{ color: C.sub }}>
                {r}
                <span className="tabular" style={{ color: C.g4, fontWeight: 400 }}>
                  {cities.filter((c) => c.region === r).length}
                </span>
              </h2>
              <ul className="overflow-hidden rounded-2xl bg-white">
                {cities
                  .filter((c) => c.region === r)
                  .map((c, i) => {
                    const on = c.id === cityId
                    return (
                      <li key={c.id} style={{ borderTop: i ? `1px solid ${C.line}` : undefined }}>
                        <button onClick={() => setCityId(c.id)} aria-pressed={on} className="flex w-full items-center gap-4 px-3 py-3 text-left transition-colors" style={{ background: on ? '#F4F4F2' : undefined }}>
                          <img src={CITY_IMG[c.id]} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-baseline gap-2">
                              <span className="t-body-l" style={{ fontWeight: 700 }}>
                                {c.name}
                              </span>
                              <span lang="ja" className="t-cap" style={{ color: C.g4 }}>
                                {LOCAL[c.id]}
                              </span>
                            </span>
                            <span className="t-label mt-1 block truncate" style={{ color: C.sub, fontWeight: 400 }}>
                              {c.sub}
                            </span>
                          </span>
                          <span className="grid size-6 shrink-0 place-items-center rounded-full border-2 transition" style={on ? { background: C.btn, borderColor: C.btn } : { borderColor: '#D0D0CE' }}>
                            {on && <Check className="size-4 text-white" strokeWidth={3} />}
                          </span>
                        </button>
                      </li>
                    )
                  })}
              </ul>
            </section>
          ))}
          {!cities.length && (
            <p className="t-label py-10 text-center" style={{ color: C.gray }}>
              검색 결과가 없어요
            </p>
          )}
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 px-5 pb-4">
          {cities.map((c) => {
            const on = c.id === cityId
            return (
              <li key={c.id}>
                <button onClick={() => setCityId(c.id)} aria-pressed={on} className="block w-full text-left">
                  <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl" style={{ boxShadow: on ? `0 0 0 2px ${C.btn}` : undefined }}>
                    <motion.img src={CITY_IMG[c.id]} alt="" className="size-full object-cover" animate={{ scale: on ? 1.04 : 1 }} transition={MOTION.standard} />
                    <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full border-2 transition" style={on ? { background: C.btn, borderColor: '#fff' } : { borderColor: '#fff', background: 'rgba(0,0,0,0.12)' }}>
                      {on && <Check className="size-4 text-white" strokeWidth={3} />}
                    </span>
                  </span>
                  <span className="t-body-m mt-2 block font-semibold">{c.name}</span>
                  <span className="t-cap block truncate" style={{ color: C.sub }}>
                    {c.sub}
                  </span>
                </button>
              </li>
            )
          })}
          {!cities.length && (
            <li className="t-label col-span-2 py-10 text-center" style={{ color: C.gray }}>
              검색 결과가 없어요
            </li>
          )}
        </ul>
      )}
    </div>
  )
}

/* ───────── 2/3 일정 및 예산 ───────── */

/* 일정·예산(11/30 확정): 칸마다 이름표 + 달력 위 고른 기간 요약 줄 — 21st Two-Month Range Picker 벤치마킹 */
function StepInfo({
  city,
  onChangeCity,
  name,
  setName,
  range,
  setRange,
  budget,
  setBudget,
}: {
  city: (typeof CITIES)[number]
  onChangeCity: () => void
  name: string
  setName: (v: string) => void
  range: { start?: string; end?: string }
  setRange: (v: { start?: string; end?: string }) => void
  budget: number
  setBudget: (v: number) => void
}) {
  const [budgetOpen, setBudgetOpen] = useState(false)
  const budgetLabel = budget ? `${budget.toLocaleString('ko-KR')}만원` : null
  return (
    <div className="flex flex-1 flex-col px-5">
      <h1 className="t-h2">여행 정보를 알려주세요</h1>
      <p className="t-cap mt-6 mb-2 px-1 font-semibold" style={{ color: C.sub }}>
        여행지 · 이름
      </p>
      <div className="overflow-hidden rounded-2xl bg-white">
        <div className="flex h-14 items-center justify-between px-4">
          <span className="flex items-center gap-2">
            <MapPin className="size-5" strokeWidth={1.6} />
            <span className="t-body-m font-semibold">{city.name}</span>
          </span>
          <button onClick={onChangeCity} className="hit t-label -mr-2 h-11 px-2 underline underline-offset-4" style={{ color: C.sub }}>
            변경
          </button>
        </div>
        <label className="flex h-14 items-center px-4" style={{ borderTop: `1px solid ${C.line}` }}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={`예: ${city.name} 쇼핑 왕창 하는 여행`} aria-label="여행 이름" className="t-body-m min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#949490]" />
        </label>
      </div>
      <p className="t-cap mt-6 mb-2 px-1 font-semibold" style={{ color: C.sub }}>
        여행 일정
      </p>
      <div className="mb-2 flex h-11 items-center justify-between rounded-xl px-4" style={{ background: range.start ? C.btn : '#fff', boxShadow: range.start ? undefined : 'inset 0 0 0 1px #DCDCDA' }}>
        <span className="t-label" aria-live="polite" style={{ color: range.start ? '#fff' : C.ter, fontWeight: range.start ? 600 : 400 }}>
          {rangeLabel(range) ?? '출발하는 날을 눌러 주세요 · 끌어서 골라도 돼요'}
        </span>
        {range.start && (
          <button onClick={() => setRange({})} className="hit t-cap text-white/70 underline underline-offset-4">
            지우기
          </button>
        )}
      </div>
      <TripRangeCalendar value={range} onChange={setRange} />
      <p className="t-cap mt-6 mb-2 px-1 font-semibold" style={{ color: C.sub }}>
        쇼핑 예산
      </p>
      <button onClick={() => setBudgetOpen(true)} className="flex h-14 items-center justify-between rounded-2xl bg-white px-4 text-left">
        <span className="t-body-m" style={budgetLabel ? { fontWeight: 600 } : { color: C.ter }}>
          {budgetLabel ?? '아직 미정 · 나중에 정해도 돼요'}
        </span>
        <ChevronRight className="size-5" strokeWidth={1.6} style={{ color: C.ter }} />
      </button>
      <BudgetSheet open={budgetOpen} value={budget} onClose={() => setBudgetOpen(false)} onSave={setBudget} />
      <div className="h-6" />
    </div>
  )
}

/* ───────── 예산 시트: 큰 숫자 + 빠른 금액 칩 ───────── */
const QUICK = [10, 50, 100] // 만원
const MAX = 9999 // 만원

function BudgetSheet({ open, value, onClose, onSave }: { open: boolean; value: number; onClose: () => void; onSave: (v: number) => void }) {
  const { rate } = useApp()
  const [draft, setDraft] = useState(value)
  const [editing, setEditing] = useState(false)
  useEffect(() => {
    if (open) {
      setDraft(value)
      setEditing(false)
    }
  }, [open, value])
  const yen = Math.round((draft * 10000 * 100) / rate / 100) * 100
  const save = (v: number) => {
    onSave(v)
    onClose()
  }
  return (
    <Sheet2 open={open} onClose={onClose} title="쇼핑 예산">
      <p className="t-label -mt-4" style={{ color: C.sub, fontWeight: 400 }}>
        이번 여행에서 쇼핑에 쓸 금액이에요. 나중에 바꿀 수 있어요.
      </p>
      {/* 큰 숫자: 버튼으로 더하면 숫자가 굴러가고(Number Flow), 누르면 직접 입력 */}
      <label className="mt-6 flex h-12 items-baseline gap-1">
        {editing ? (
          <input
            autoFocus
            inputMode="numeric"
            aria-label="쇼핑 예산(만원)"
            value={draft ? draft.toLocaleString('ko-KR') : ''}
            placeholder="0"
            onBlur={() => setEditing(false)}
            onChange={(e) => setDraft(Math.min(MAX, Number(e.target.value.replace(/[^0-9]/g, '')) || 0))}
            className="min-w-0 bg-transparent text-[40px] leading-[48px] font-bold tracking-[-0.03em] tabular outline-none placeholder:text-[#C7C7CC]"
            style={{ width: `${Math.max(1, (draft ? draft.toLocaleString('ko-KR') : '0').length) * 0.62 + 0.2}em` }}
          />
        ) : (
          <button type="button" aria-label={`쇼핑 예산 ${draft}만원, 눌러서 직접 입력`} onClick={() => setEditing(true)} className="min-w-11 text-left text-[40px] leading-[48px] font-bold tracking-[-0.03em] tabular" style={{ color: draft ? C.ink : '#C7C7CC' }}>
            <NumberFlow value={draft} locales="ko-KR" />
          </button>
        )}
        <span className="t-h3" style={{ fontWeight: 700 }}>
          만원
        </span>
      </label>
      <p className="t-label mt-1 h-5 tabular" style={{ color: C.ter, fontWeight: 400 }}>
        {draft ? `${(draft * 10000).toLocaleString('ko-KR')}원 · 약 ¥${yen.toLocaleString('ko-KR')}` : '금액을 입력하거나 아래 버튼으로 더해 보세요'}
      </p>
      <div className="mt-6 flex gap-2">
        {QUICK.map((q) => (
          <button key={q} onClick={() => setDraft((d) => Math.min(MAX, d + q))} className="t-label h-11 flex-1 rounded-full font-semibold" style={{ background: '#EBEBEB', color: C.ink }}>
            +{q}만
          </button>
        ))}
      </div>
      <div className="mt-2 flex h-11 justify-end">
        {draft > 0 && (
          <button onClick={() => setDraft(0)} className="t-label px-2" style={{ color: C.sub }}>
            처음부터 다시
          </button>
        )}
      </div>
      <div className="mt-4 flex gap-2">
        <button onClick={() => save(0)} className="t-body-l h-12 shrink-0 rounded-full px-5" style={{ background: '#EBEBEB', color: C.ink }}>
          나중에 정할게요
        </button>
        <PillButton onClick={() => save(draft)} disabled={!draft} style={{ background: draft ? C.btn : C.g3 }}>
          {draft ? '확인' : '금액을 입력해 주세요'}
        </PillButton>
      </div>
    </Sheet2>
  )
}

/* ───────── 3/3 캐리어 선택 ───────── */

/** 캐리어 고르기 비교안 ?car=a(한 대 + 미니 캐리어 줄)|b(캐러셀 다듬기) (11/30) */
const CAR_V = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('car')) || '3d'

function StepCarrier({ idx, setIdx }: { idx: number; setIdx: (i: number) => void }) {
  const scroller = useRef<HTMLDivElement>(null)
  const go = (i: number) => {
    setIdx(i)
    const el = scroller.current?.children[i] as HTMLElement | undefined
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }
  const cur = SUITCASE_COLORS[idx]
  const pick = (i: number) => setIdx(Math.max(0, Math.min(SUITCASE_COLORS.length - 1, i)))
  if (CAR_V === '3d')
    return (
      <div className="flex flex-1 flex-col">
        <h1 className="t-h2 px-5">
          이번 여행에 어울리는
          <br />
          캐리어를 선택해보세요!
        </h1>
        {/* 3D 캐리어(코드로 만든 3D): 끌어서 돌리기, 색을 고르면 그 자리에서 바뀌며 통 튐 — Nike By You·Veldt처럼 물건 하나 크게 + 아래 색 한 줄 */}
        <Suspense fallback={<div className="mx-auto mt-4 h-[420px] w-full max-w-[402px]" />}>
          <Carrier3D color={cur.value} className="mx-auto mt-4 h-[420px] w-full max-w-[402px]" />
        </Suspense>
        <p className="t-cap -mt-2 text-center" style={{ color: C.ter }}>
          좌우로 끌어서 돌려 보세요
        </p>
        <div className="mx-auto mt-6 flex flex-col items-center">
          <p className="t-label" style={{ color: C.sub }}>
            캐리어 색{' '}
            <span className="font-semibold" style={{ color: C.ink }}>
              {cur.name}
            </span>
          </p>
          <div className="mt-3 flex gap-3" role="radiogroup" aria-label="캐리어 색">
            {SUITCASE_COLORS.map((c, i) => (
              <button key={c.id} role="radio" aria-checked={i === idx} aria-label={c.name} onClick={() => pick(i)} className="grid size-11 place-items-center rounded-full transition" style={{ boxShadow: i === idx ? `0 0 0 2px ${C.btn}` : undefined }}>
                <span className="size-8 rounded-full" style={{ background: c.value, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)' }} />
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  if (CAR_V === 'a')
    return (
      <div className="flex flex-1 flex-col">
        <h1 className="t-h2 px-5">
          이번 여행에 어울리는
          <br />
          캐리어를 선택해보세요!
        </h1>
        {/* A 한 대만 크게 + 미니 캐리어 줄 (Little Flights 벤치마킹): 색을 바꾸면 캐리어가 살짝 통 튀며 바뀜, 옆으로 밀어도 바뀜 */}
        <div className="relative mx-auto mt-8 h-[392px] w-[266px]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={cur.id}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={(_, info) => (info.offset.x < -48 ? pick(idx + 1) : info.offset.x > 48 ? pick(idx - 1) : null)}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: MOTION.exit }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="absolute inset-0 cursor-grab active:cursor-grabbing"
            >
              <TintedCarrier tint={cur.tint} />
            </motion.div>
          </AnimatePresence>
          {/* 바닥 그림자 */}
          <span aria-hidden className="absolute -bottom-2 left-1/2 h-4 w-[60%] -translate-x-1/2 rounded-[50%] bg-black/10 blur-md" />
        </div>
        <div className="mx-auto mt-8 w-full px-5">
          <p className="t-label text-center" style={{ color: C.sub }}>
            캐리어 색{' '}
            <span className="font-semibold" style={{ color: C.ink }}>
              {cur.name}
            </span>
          </p>
          <div className="mt-3 flex justify-center gap-2" role="radiogroup" aria-label="캐리어 색">
            {SUITCASE_COLORS.map((c, i) => {
              const on = i === idx
              return (
                <button key={c.id} role="radio" aria-checked={on} aria-label={c.name} onClick={() => pick(i)} className="relative grid h-16 w-12 place-items-center">
                  <motion.span animate={{ opacity: on ? 1 : 0.45, y: on ? -2 : 0 }} transition={MOTION.standard} className="block h-12 w-8">
                    <TintedCarrier tint={c.tint} />
                  </motion.span>
                  {on && <motion.span layoutId="car-dot" className="absolute bottom-0 size-1.5 rounded-full" style={{ background: C.ink }} transition={MOTION.standard} />}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    )
  if (CAR_V === 'b')
    return (
      <div className="flex flex-1 flex-col">
        <h1 className="t-h2 px-5">
          이번 여행에 어울리는
          <br />
          캐리어를 선택해보세요!
        </h1>
        {/* B 캐러셀 다듬기: 가운데 캐리어 크게, 양옆이 똑같이 작게 비침 + 이름 + 작은 색 점 */}
        <div className="relative mt-8 h-[392px] overflow-hidden">
          {SUITCASE_COLORS.map((c, i) => {
            const k = i - idx
            if (Math.abs(k) > 1) return null
            return (
              <motion.button
                key={c.id}
                onClick={() => pick(i)}
                aria-label={`${c.name} 캐리어`}
                aria-pressed={k === 0}
                drag={k === 0 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={(_, info) => (info.offset.x < -48 ? pick(idx + 1) : info.offset.x > 48 ? pick(idx - 1) : null)}
                initial={false}
                animate={{ x: k * 220, scale: k === 0 ? 1 : 0.7, opacity: k === 0 ? 1 : 0.35 }}
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                className="absolute top-0 left-[calc(50%-133px)] h-[392px] w-[266px]"
                style={{ zIndex: k === 0 ? 2 : 1 }}
              >
                <TintedCarrier tint={c.tint} />
              </motion.button>
            )
          })}
        </div>
        <div className="mx-auto mt-6 flex flex-col items-center">
          <p className="t-body-m font-semibold">{cur.name}</p>
          <div className="mt-3 flex gap-2">
            {SUITCASE_COLORS.map((c, i) => (
              <button key={c.id} aria-label={c.name} aria-pressed={i === idx} onClick={() => pick(i)} className="hit grid size-8 place-items-center rounded-full" style={{ boxShadow: i === idx ? `0 0 0 2px ${C.btn}` : undefined }}>
                <span className="size-6 rounded-full" style={{ background: c.value, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)' }} />
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  return (
    <div className="flex flex-1 flex-col">
      <h1 className="t-h2 px-5">
        이번 여행에 어울리는
        <br />
        캐리어를 선택해보세요!
      </h1>
      {/* 캐러셀: 266×392 · 옆 캐리어가 살짝 보이게 */}
      <div
        ref={scroller}
        className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-2 overflow-x-auto px-[calc(50%-133px)]"
        onScroll={(e) => {
          const el = e.currentTarget
          const i = Math.round(el.scrollLeft / 274)
          if (i !== idx && SUITCASE_COLORS[i]) setIdx(i)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' && idx < SUITCASE_COLORS.length - 1) go(idx + 1)
          if (e.key === 'ArrowLeft' && idx > 0) go(idx - 1)
        }}
      >
        {SUITCASE_COLORS.map((c, i) => (
          <motion.button key={c.id} onClick={() => go(i)} aria-label={`${c.name} 캐리어`} aria-pressed={i === idx} animate={{ scale: i === idx ? 1 : 0.92, opacity: i === idx ? 1 : 0.8 }} className="h-[392px] w-[266px] shrink-0 snap-center">
            <TintedCarrier tint={c.tint} />
          </motion.button>
        ))}
      </div>
      <div className="mx-auto mt-6 w-[268px]">
        <p className="t-body-m">캐리어 색상</p>
        <div className="mt-2 flex gap-3">
          {SUITCASE_COLORS.map((c, i) => (
            <button key={c.id} aria-label={c.name} aria-pressed={i === idx} onClick={() => go(i)} className={cn('size-11 rounded-full border-2 transition', i === idx && 'ring-2 ring-[#24222D] ring-offset-2 ring-offset-[#FAFAFA]')} style={{ background: c.value, borderColor: '#B4B4B8' }} />
          ))}
        </div>
      </div>
    </div>
  )
}

/** 흰 캐리어 사진 위에 색을 곱해서(멀티플라이) 색상별 캐리어를 만들어요 */
export function TintedCarrier({ tint, className }: { tint: string | null; className?: string }) {
  const mask = { WebkitMaskImage: `url(${carrierImg})`, maskImage: `url(${carrierImg})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' } as React.CSSProperties
  return (
    <span className={cn('relative block size-full', className)}>
      <img src={carrierImg} alt="" draggable={false} className="size-full object-contain select-none" />
      {tint && <span className="absolute inset-0" style={{ ...mask, background: tint, mixBlendMode: 'multiply' }} />}
    </span>
  )
}
