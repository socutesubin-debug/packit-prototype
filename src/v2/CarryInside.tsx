import Matter from 'matter-js'
import { AnimatePresence, motion } from 'motion/react'
import { Plus, StickyNote } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Product, Review } from '@/lib/types'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { C, MOTION, Price, ProductImg } from './ui'
import { MOOD, MoodIcon } from './Product2'

/* 처음 놓이는 자리 (같은 데이터면 늘 같은 배치) — 영역 기준 % */
const SPOTS = [
  { x: 28, y: 14, r: 0 },
  { x: 70, y: 24, r: 14 },
  { x: 30, y: 44, r: -16 },
  { x: 72, y: 54, r: 8 },
  { x: 48, y: 72, r: -6 },
  { x: 22, y: 78, r: 12 },
  { x: 76, y: 82, r: -10 },
  { x: 50, y: 32, r: 6 },
  { x: 40, y: 90, r: -4 },
  { x: 62, y: 66, r: 10 },
]
const OUTLINE: Record<Review['mood'], string> = { good: '#3FCB5A', soso: C.good, bad: C.bad }
const ITEM = { w: 80, h: 96 }

/**
 * 캐리어 내부 (12/2 확정): 산 물건이 무중력처럼 천천히 떠다니고 물리 엔진(matter.js)으로 부딪혀요.
 * 가설: 떠다니는 물건을 탭해 평가 → 캐리어를 보며 추억 → 재구매
 * - 물건을 톡 → 통 튀고 평가 카드가 열려요
 * - 빈 곳을 잡고 흔들면 물건이 덜컹거려요
 * - 폰을 기울이면 쏠리고, 세게 흔들면 덜컹거려요 (센서가 허락된 곳에서만)
 */
export function FreeInside({ items, onRate, rated }: { items: Product[]; onRate: (p: Product) => void; /** 방금 평가한 물건: 알림 대신 그 물건이 한 번 더 통 튀며 테두리 색이 바뀌어요 */ rated?: { id: string; n: number } | null }) {
  const area = useRef<HTMLDivElement>(null)
  const els = useRef<(HTMLButtonElement | null)[]>([])
  const eng = useRef<{ engine: Matter.Engine; bodies: Matter.Body[] } | null>(null)
  const [shake, setShake] = useState({ x: 0, y: 0 })
  const [hop, setHop] = useState<string | null>(null)
  const list = items.slice(0, SPOTS.length)
  useEffect(() => {
    if (!rated) return
    setHop(rated.id)
    const t = setTimeout(() => setHop(null), 360)
    return () => clearTimeout(t)
  }, [rated?.n])

  /* 물리 세계 */
  useEffect(() => {
    const el = area.current
    if (!el) return
    const W = el.clientWidth
    const H = el.clientHeight
    const engine = Matter.Engine.create({ gravity: { x: 0, y: 0, scale: 0.001 } })
    const t = 80
    const walls = [Matter.Bodies.rectangle(W / 2, -t / 2, W + t * 2, t, { isStatic: true }), Matter.Bodies.rectangle(W / 2, H + t / 2, W + t * 2, t, { isStatic: true }), Matter.Bodies.rectangle(-t / 2, H / 2, t, H + t * 2, { isStatic: true }), Matter.Bodies.rectangle(W + t / 2, H / 2, t, H + t * 2, { isStatic: true })]
    const bodies = list.map((_, i) => {
      const sp = SPOTS[i]
      return Matter.Bodies.rectangle((sp.x / 100) * W, (sp.y / 100) * H, ITEM.w * 0.8, ITEM.h * 0.8, { angle: (sp.r * Math.PI) / 180, chamfer: { radius: 12 }, frictionAir: 0.012, friction: 0.1, restitution: 0.7, density: 0.002 })
    })
    Matter.Composite.add(engine.world, [...walls, ...bodies])
    eng.current = { engine, bodies }
    /* 둥둥: 물건마다 다른 박자로 아주 살짝 밀어 줘요 (같은 데이터면 늘 같은 움직임) */
    bodies.forEach((b, i) => Matter.Body.setVelocity(b, { x: Math.cos(i * 2.1) * 0.35, y: Math.sin(i * 1.7) * 0.35 }))
    let raf = 0
    let last = performance.now()
    let tick = 0
    const loop = (now: number) => {
      Matter.Engine.update(engine, Math.min(32, now - last))
      last = now
      tick++
      if (tick % 90 === 0)
        bodies.forEach((b, i) => {
          if (b.speed < 0.25) Matter.Body.setVelocity(b, { x: b.velocity.x + Math.cos(tick * 0.01 + i * 2.1) * 0.3, y: b.velocity.y + Math.sin(tick * 0.013 + i * 1.7) * 0.3 })
          Matter.Body.setAngularVelocity(b, b.angularVelocity * 0.5 + Math.sin(tick * 0.02 + i) * 0.002)
        })
      bodies.forEach((b, i) => {
        const e = els.current[i]
        if (e) e.style.transform = `translate(${b.position.x - ITEM.w / 2}px, ${b.position.y - ITEM.h / 2}px) rotate(${b.angle}rad)`
      })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      Matter.Engine.clear(engine)
      eng.current = null
    }
  }, [list.map((p) => p.id).join()])

  /* 폰 기울기 → 쏠림, 세게 흔들기 → 덜컹 */
  useEffect(() => {
    const tilt = (e: DeviceOrientationEvent) => {
      const g = eng.current?.engine.gravity
      if (!g || e.beta == null || e.gamma == null) return
      g.x = Math.max(-1, Math.min(1, e.gamma / 30)) * 0.5
      g.y = Math.max(-1, Math.min(1, (e.beta - 40) / 30)) * 0.5
    }
    let cool = 0
    const motionEv = (e: DeviceMotionEvent) => {
      const a = e.acceleration
      if (!a || !eng.current) return
      if (Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) > 14 && performance.now() > cool) {
        cool = performance.now() + 250
        jolt((a.x ?? 0) * 0.6, -(a.y ?? 0) * 0.6)
      }
    }
    window.addEventListener('deviceorientation', tilt)
    window.addEventListener('devicemotion', motionEv)
    return () => {
      window.removeEventListener('deviceorientation', tilt)
      window.removeEventListener('devicemotion', motionEv)
    }
  }, [])

  const jolt = (dx: number, dy: number) =>
    eng.current?.bodies.forEach((b, i) => {
      Matter.Body.setVelocity(b, { x: b.velocity.x - dx * (0.9 + (i % 3) * 0.15), y: b.velocity.y - dy * (0.9 + ((i + 1) % 3) * 0.15) })
      Matter.Body.setAngularVelocity(b, b.angularVelocity + (i % 2 ? 1 : -1) * Math.min(0.12, Math.hypot(dx, dy) * 0.01))
    })

  /* 빈 곳을 잡고 흔들기 */
  const grab = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('[data-item]')) return
    let px = e.clientX
    let py = e.clientY
    let ox = 0
    let oy = 0
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - px
      const dy = ev.clientY - py
      px = ev.clientX
      py = ev.clientY
      ox = Math.max(-20, Math.min(20, ox + dx * 0.5))
      oy = Math.max(-14, Math.min(14, oy + dy * 0.5))
      setShake({ x: ox, y: oy })
      jolt(dx * 0.35, dy * 0.35)
    }
    const up = () => {
      setShake({ x: 0, y: 0 })
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  /* 물건 톡 → 통 튀고 평가 카드 */
  const tap = (i: number, p: Product) => {
    const b = eng.current?.bodies[i]
    if (b) {
      const a = ((i * 137) % 360) * (Math.PI / 180)
      Matter.Body.setVelocity(b, { x: Math.cos(a) * 4, y: Math.sin(a) * 4 })
      Matter.Body.setAngularVelocity(b, (i % 2 ? 1 : -1) * 0.1)
    }
    setHop(p.id)
    navigator.vibrate?.(8)
    setTimeout(() => {
      setHop(null)
      onRate(p)
    }, 260)
  }

  return (
    <motion.div ref={area} className="absolute inset-x-4 top-10 bottom-0" onPointerDown={grab} style={{ touchAction: 'none' }} animate={{ x: shake.x, y: shake.y }} transition={{ type: 'spring', stiffness: 380, damping: 14 }}>
      {list.map((p, i) => {
        const o = p.myMood ? OUTLINE[p.myMood] : null
        return (
          <button
            key={p.id}
            data-item
            ref={(r) => {
              els.current[i] = r
            }}
            aria-label={`${p.name} 평가하기`}
            onClick={() => tap(i, p)}
            className="absolute top-0 left-0 grid place-items-center"
            style={{ width: ITEM.w, height: ITEM.h, willChange: 'transform' }}
          >
            <motion.span
              className="block"
              animate={hop === p.id ? { scale: [1, 1.2, 0.94, 1] } : { scale: 1 }}
              transition={{ duration: 0.3 }}
              style={{ filter: `${o ? `drop-shadow(2px 0 0 ${o}) drop-shadow(-2px 0 0 ${o}) drop-shadow(0 2px 0 ${o}) drop-shadow(0 -2px 0 ${o}) ` : ''}drop-shadow(0 6px 6px rgba(0,0,0,0.08))` }}
            >
              <ProductImg p={p} className="max-h-[92px] max-w-[76px]" />
            </motion.span>
          </button>
        )
      })}
    </motion.div>
  )
}

/** 처음 3초 안내 */
export function InsideHint() {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 3200)
    return () => clearTimeout(t)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.p className="t-cap pointer-events-none absolute top-12 left-1/2 z-10 -translate-x-1/2 rounded-full px-3 py-1 whitespace-nowrap text-white" style={{ background: 'rgba(17,17,17,0.72)' }} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={MOTION.enter}>
          물건을 톡 눌러 평가하고, 빈 곳을 잡고 흔들어 보세요
        </motion.p>
      )}
    </AnimatePresence>
  )
}

/* ── 평가 카드 (12/2 확정: 3단계 + 이유 칩) ─────────────────── */
const TAGS: Record<Review['mood'], string[]> = {
  good: ['또 살래요', '선물용으로 좋아요', '가성비 좋아요', '현지에서만 살 수 있어요'],
  soso: ['한 번이면 충분해요', '가격이 아쉬워요', '기대만큼은 아니에요'],
  bad: ['다시 안 살래요', '사진이랑 달라요', '한국에서도 살 수 있어요'],
}

/** 아래에서 올라오는 평가 카드: 3단계 → (B) 이유 칩 */
function RateBody({ p, onDone, withTags }: { p: Product; onDone: () => void; withTags: boolean }) {
  const { update } = useApp()
  const [mood, setMood] = useState<Review['mood'] | null>(p.myMood ?? null)
  const [tags, setTags] = useState<string[]>(p.myTags ?? [])
  const [note, setNote] = useState(p.myNote ?? '')
  /* 메모는 접어 두고 '+ 한 줄 메모'를 누를 때만 펼쳐요 (이미 쓴 메모가 있으면 펼친 채로) */
  const [noteOpen, setNoteOpen] = useState(!!p.myNote)
  const pick = (m: Review['mood']) => {
    setMood(m)
    if (m !== mood) setTags([])
    if (!withTags) {
      update(p.id, { myMood: m })
      onDone()
    }
  }
  return (
    <>
      <div className="flex items-center gap-4">
        <span className="grid size-[88px] shrink-0 place-items-center rounded-2xl" style={{ background: C.bg }}>
          <ProductImg p={p} className="max-h-[76px] max-w-[64px]" />
        </span>
        <span className="min-w-0">
          <span className="t-body-m line-clamp-2 font-semibold">{p.name}</span>
          <Price yen={p.price} size="s" className="mt-1" />
        </span>
      </div>
      <p className="t-title mt-6 font-semibold">써 보니 어땠어요?</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {(['good', 'soso', 'bad'] as const).map((m) => (
          <button key={m} onClick={() => pick(m)} aria-pressed={mood === m} className={cn('flex h-[72px] flex-col items-center justify-center gap-1 rounded-2xl transition', mood === m && 'ring-2 ring-[#24222D]')} style={{ background: C.bg }}>
            <MoodIcon mood={m} className="size-6" />
            <span className="t-label font-semibold">{MOOD[m].label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence initial={false}>
        {withTags && mood && (
          <motion.div key={mood} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={MOTION.standard} className="overflow-hidden">
            <p className="t-label mt-6" style={{ color: C.sub }}>
              어떤 점이 그랬어요? <span style={{ color: C.ter }}>(여러 개 골라도 돼요)</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {TAGS[mood].map((t) => {
                const on = tags.includes(t)
                return (
                  <button key={t} onClick={() => setTags((x) => (on ? x.filter((y) => y !== t) : [...x, t]))} aria-pressed={on} className="t-label h-9 rounded-full px-4" style={{ background: on ? C.ink : C.bg, color: on ? '#fff' : C.ink }}>
                    {t}
                  </button>
                )
              })}
            </div>
            {/* 한 줄 메모 (선택, 접힘) — 나중에 캐리어를 보며 추억할 때 읽혀요 */}
            {noteOpen ? (
              <motion.label initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={MOTION.standard} className="mt-4 flex h-12 items-center gap-3 rounded-full px-4" style={{ background: C.bg, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)' }}>
                <StickyNote className="size-5 shrink-0" style={{ color: C.ter }} strokeWidth={1.6} />
                <input
                  autoFocus={!p.myNote}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={60}
                  placeholder="한 줄 메모 남기기 (선택)"
                  aria-label="한 줄 메모"
                  className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#737370]"
                  enterKeyHint="done"
                  onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
                />
              </motion.label>
            ) : (
              <button onClick={() => setNoteOpen(true)} className="t-label hit mt-3 flex items-center gap-1" style={{ color: C.sub }}>
                <Plus className="size-4" strokeWidth={1.8} />한 줄 메모
              </button>
            )}
            <button
              onClick={() => {
                update(p.id, { myMood: mood, myTags: tags, myNote: note.trim() || undefined })
                onDone()
              }}
              className="t-body-m mt-6 h-12 w-full rounded-full font-semibold text-white"
              style={{ background: C.btn }}
            >
              남기기
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Sheet({ children, onClose, label }: { children: React.ReactNode; onClose: () => void; label: string }) {
  /* 메모를 쓰려고 키보드가 올라오면 카드도 그만큼 올라가요 */
  const [kb, setKb] = useState(0)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const fit = () => setKb(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)))
    vv.addEventListener('resize', fit)
    vv.addEventListener('scroll', fit)
    return () => {
      vv.removeEventListener('resize', fit)
      vv.removeEventListener('scroll', fit)
    }
  }, [])
  return (
    <motion.div className="pk fixed inset-0 z-[90]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.standard}>
      <button aria-label="닫기" className="absolute inset-0 bg-black/20" onClick={onClose} />
      <motion.div role="dialog" aria-label={label} className="absolute inset-x-0 bottom-0 mx-auto max-w-[480px] rounded-t-[24px] bg-white px-6 pt-6 pb-[calc(32px+env(safe-area-inset-bottom))]" style={{ bottom: kb }} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={MOTION.page}>
        {children}
      </motion.div>
    </motion.div>
  )
}

/** 평가 카드: 3단계를 고르면 이유 칩이 나와요. '또 살래요'는 재구매 신호 */
export function RateChips({ p, onClose, onSaved }: { p: Product; onClose: () => void; onSaved?: () => void }) {
  return (
    <Sheet onClose={onClose} label="평가하기">
      <RateBody
        p={p}
        withTags
        onDone={() => {
          onClose()
          onSaved?.()
        }}
      />
    </Sheet>
  )
}

/* ── 내부 목록 보기 (12/2 확정) ─────────────────────────────
 *  줄 카드는 스크린샷 분석 결과 리스트와 같은 모양(흰 카드 96 · 사진 72 · 이름 · 가격),
 *  위에는 내 평가 탭(Mobbin DoorDash 'Loved / Liked / Didn't like' 벤치마킹).
 *  줄에는 평가만 보이고, 이유 칩·메모는 눌러서 여는 평가 카드에서 봐요.
 *  '전체'에서는 아직 평가 안 한 물건이 맨 위에 '평가하기'와 함께 모여요. */
type Tab = 'all' | Review['mood']

function Row({ p, onRate }: { p: Product; onRate: (p: Product) => void }) {
  return (
    <li>
      <button onClick={() => onRate(p)} className="flex h-[96px] w-full items-center gap-4 rounded-2xl bg-white pr-4 pl-4 text-left">
        <span className="grid size-[72px] shrink-0 place-items-center">
          <ProductImg p={p} className="max-h-[72px] max-w-[72px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="t-label line-clamp-2">{p.name}</span>
          <Price yen={p.price} size="s" className="mt-1" />
        </span>
        {p.myMood ? (
          <span className="flex w-14 shrink-0 flex-col items-center gap-1">
            <MoodIcon mood={p.myMood} className="size-6" />
            <span className="t-cap" style={{ color: C.sub }}>
              {MOOD[p.myMood].label}
            </span>
          </span>
        ) : (
          <span className="t-label h-9 shrink-0 rounded-full px-4 leading-9 font-semibold text-white" style={{ background: C.btn }}>
            평가하기
          </span>
        )}
      </button>
    </li>
  )
}

export function BoughtList({ items, onRate }: { items: Product[]; onRate: (p: Product) => void }) {
  const [tab, setTab] = useState<Tab>('all')
  const count = (k: Tab) => (k === 'all' ? items.length : items.filter((p) => p.myMood === k).length)
  /* 전체: 평가 안 한 물건 먼저, 나머지는 산 순서 그대로 */
  const shown = tab === 'all' ? [...items.filter((p) => !p.myMood), ...items.filter((p) => p.myMood)] : items.filter((p) => p.myMood === tab)
  return (
    <div className="pb-6">
      <div role="tablist" aria-label="내 평가" className="sticky top-0 z-10 flex gap-5 px-5 pt-4" style={{ background: C.bg, boxShadow: 'inset 0 -1px 0 rgba(0,0,0,0.06)' }}>
        {(['all', 'good', 'soso', 'bad'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className="t-label relative flex h-11 items-center gap-1" style={{ color: tab === k ? C.ink : C.ter, fontWeight: tab === k ? 600 : 400 }}>
            {k !== 'all' && <MoodIcon mood={k} className="size-4" />}
            {k === 'all' ? '전체' : MOOD[k].label}
            <span className="tabular">{count(k)}</span>
            {tab === k && <motion.span layoutId="mood-tab" className="absolute inset-x-0 bottom-0 h-[2px] rounded-full" style={{ background: C.ink }} transition={MOTION.standard} />}
          </button>
        ))}
      </div>
      {tab === 'all' && items.some((p) => !p.myMood) && (
        <p className="t-cap mt-4 px-5" style={{ color: C.sub }}>
          아직 평가 안 한 물건 {items.filter((p) => !p.myMood).length}개가 맨 위에 있어요
        </p>
      )}
      <ul className="mt-3 flex flex-col gap-2 px-5">
        {shown.map((p) => (
          <Row key={p.id} p={p} onRate={onRate} />
        ))}
      </ul>
    </div>
  )
}
