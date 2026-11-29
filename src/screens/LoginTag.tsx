import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import bg from '@/assets/onb/tag/bg.webp'
import tag from '@/assets/onb/tag/tag.webp'
import { useApp } from '@/lib/store'
import { PillButton } from './Login'

/**
 * 로그인 · 이름택 버전 (아트 디렉션 §5.6 예외)
 * 실버 캐리어 손잡이(히그스필드 배경)에 Packit 이름택(히그스필드 컷아웃 + 코드 로고)이 매달려
 * 평소엔 살랑살랑 흔들리고, 폰을 기울이거나 택을 끌고·톡 치면 진자처럼 반응한다.
 * 좌표는 402 폭 기준: 배경 402×711, 손잡이 잡는 부분 y≈108~131.
 */
const W = 402
const H = 711
const PIVOT_Y = 108 // 끈 고리 윗부분이 손잡이에 걸리는 높이
const TAG_W = 130
const TAG_H = 358 // 컷아웃 비율 689×1901

export function LoginTag() {
  const { setAuthed, open } = useApp()
  const reduce = useReducedMotion() ?? false
  const start = () => {
    setAuthed(true)
    open({ type: 'create', first: true })
  }

  // 진자: 각도(도)·각속도. 목표각 = 기울기 보정 + 평소 살랑임
  const angle = useMotionValue(0)
  const st = useRef({ a: 0, v: 0, tilt: 0, drag: false })
  const tagRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduce) return
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null) return
      st.current.tilt = Math.max(-24, Math.min(24, -e.gamma * 0.6))
    }
    window.addEventListener('deviceorientation', onTilt)
    return () => window.removeEventListener('deviceorientation', onTilt)
  }, [reduce])

  useAnimationFrame((t, delta) => {
    if (reduce) return
    const s = st.current
    const dt = Math.min(delta, 40) / 1000
    if (!s.drag) {
      const target = s.tilt + 3 * Math.sin(t / 900)
      s.v += (-26 * (s.a - target) - 2.2 * s.v) * dt
      s.a += s.v * dt
    }
    angle.set(s.a)
  })

  // 끌기: 고리 기준 손가락 방향으로 각도를 맞추고, 놓으면 그 속도로 흔들림
  const pivotRef = useRef({ x: 0, y: 0 })
  const lastRef = useRef({ a: 0, t: 0 })
  const onDown = (e: React.PointerEvent) => {
    if (reduce) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const el = tagRef.current!
    const r = el.parentElement!.getBoundingClientRect()
    pivotRef.current = { x: r.left + (r.width * 201) / W, y: r.top + (r.height * PIVOT_Y) / H }
    st.current.drag = true
    st.current.v = 0
    lastRef.current = { a: st.current.a, t: performance.now() }
  }
  const onMove = (e: React.PointerEvent) => {
    if (!st.current.drag) return
    const p = pivotRef.current
    const a = Math.max(-50, Math.min(50, (Math.atan2(-(e.clientX - p.x), e.clientY - p.y) * 180) / Math.PI))
    const now = performance.now()
    const dt = Math.max(1, now - lastRef.current.t) / 1000
    st.current.v = (a - lastRef.current.a) / dt
    st.current.a = a
    lastRef.current = { a, t: now }
  }
  const onUp = (e: React.PointerEvent) => {
    if (!st.current.drag) return
    st.current.drag = false
    // 거의 안 움직였으면 톡 친 것으로 보고 살짝 밀어준다
    if (Math.abs(st.current.v) < 20) st.current.v += e.clientX < pivotRef.current.x ? -90 : 90
    st.current.v = Math.max(-400, Math.min(400, st.current.v))
  }

  return (
    <div className="pk relative min-h-dvh overflow-hidden bg-[#E9E9ED]">
      <div className="absolute inset-x-0 top-0 mx-auto w-full max-w-[480px]">
        <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
          <img src={bg} alt="" className="absolute inset-0 h-full w-full" />
          <motion.div
            ref={tagRef}
            className="absolute cursor-grab touch-none select-none active:cursor-grabbing"
            style={{
              left: `${((201 - TAG_W / 2) / W) * 100}%`,
              top: `${(PIVOT_Y / H) * 100}%`,
              width: `${(TAG_W / W) * 100}%`,
              aspectRatio: `${TAG_W} / ${TAG_H}`,
              rotate: angle,
              transformOrigin: '50% 2%',
            }}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            aria-label="Packit 이름택"
            role="img"
          >
            <img src={tag} alt="" draggable={false} className="absolute inset-0 h-full w-full drop-shadow-[0_12px_16px_rgba(36,34,45,0.22)]" />
            {/* 투명창 안 카드에 로고: 그림에 그리지 않고 코드로 얹어 선명하게 */}
            <div className="absolute inset-x-[14%] top-[48%] bottom-[8%] flex items-center justify-center overflow-hidden">
              <span className="-rotate-90 text-[40px] leading-[48px] font-extrabold tracking-[-0.04em] whitespace-nowrap text-[#5B55D6] mix-blend-multiply">Packit</span>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="pointer-events-none relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-5 pt-[env(safe-area-inset-top)] pb-[max(36px,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto flex h-16 items-center justify-end">
          <button onClick={() => setAuthed(true)} className="t-label h-10 rounded-full bg-white/80 px-4 text-[#24222D]">
            둘러보기
          </button>
        </div>
        <motion.div className="mt-auto text-center" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}>
          <h1 className="text-[32px] leading-[44px] font-bold tracking-[-0.03em] text-[#24222D]">
            여행의 설렘까지
            <br />
            담아가요
          </h1>
        </motion.div>
        <motion.div className="pointer-events-auto mt-10 flex flex-col gap-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <PillButton onClick={start} className="bg-[#24222D]">
            애플로 시작하기
          </PillButton>
          <PillButton onClick={start} className="bg-[#FEE500] text-black/85">
            카카오톡으로 시작하기
          </PillButton>
        </motion.div>
      </div>
    </div>
  )
}
