import { motion, useAnimationFrame, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react'
import belt from '@/assets/onb/belt/belt.webp'
import carrierPlain from '@/assets/onb/belt/carrier-plain.webp'
import { useApp } from '@/lib/store'
import { PillButton } from './LoginButton'

/**
 * 로그인 · 수하물 벨트 버전 (아트 디렉션 §5.6 예외)
 * 위에서 내려다본 U자 벨트(히그스필드 생성, 정지 그림) 위로
 * 스티커 없는 실버 캐리어 4개가 코드로 돌아간다.
 * 좌표는 402 폭 기준: 벨트 그림 402×711, 왼쪽 레인 x≈81, 오른쪽 레인 x≈321, 반원 중심 (201, 259) 반지름 120.
 */
const W = 402
const H = 711
const LX = 80.7
const RX = 321.3
const CX = 201
const CY = 259
const R = 120.3
const TOP = -110 // 화면 밖에서 들어오고 나간다
const A = CY - TOP // 직선 구간 길이
const ARC = Math.PI * R
const L = A * 2 + ARC
const COUNT = 4
const SPEED = 36 // px/s
const CW = 60
const CH = 102

/** 경로 위 거리 s → 위치와 진행 방향(도) */
function at(s: number) {
  s = ((s % L) + L) % L
  if (s < A) return { x: LX, y: TOP + s, deg: 90 }
  if (s < A + ARC) {
    const th = Math.PI - (s - A) / R
    return { x: CX + R * Math.cos(th), y: CY + R * Math.sin(th), deg: (Math.atan2(-Math.cos(th), Math.sin(th)) * 180) / Math.PI }
  }
  return { x: RX, y: CY - (s - A - ARC), deg: -90 }
}

export function LoginBelt() {
  const { setAuthed, open } = useApp()
  const reduce = useReducedMotion() ?? false
  const start = () => {
    setAuthed(true)
    open({ type: 'create', first: true })
  }
  const dist = useMotionValue(0)
  useAnimationFrame((_, delta) => {
    if (!reduce) dist.set(dist.get() + (SPEED * delta) / 1000)
  })

  return (
    <div className="pk relative min-h-dvh overflow-hidden bg-[#EFECED]">
      {/* 벨트 무대: 402 기준 좌표를 %로 써서 폭에 맞춰 늘고 준다 */}
      <div className="absolute inset-x-0 top-0 mx-auto w-full max-w-[480px]">
        <div className="relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
          <img src={belt} alt="" className="absolute inset-0 h-full w-full" />
          {Array.from({ length: COUNT }, (_, i) => (
            <BeltCarrier key={i} dist={dist} offset={(L / COUNT) * i + 140} still={reduce} />
          ))}
        </div>
      </div>

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-5 pt-[env(safe-area-inset-top)] pb-[max(36px,env(safe-area-inset-bottom))]">
        <div className="flex h-16 items-center justify-end">
          <button onClick={() => setAuthed(true)} className="t-label h-11 rounded-full bg-white/80 px-4 text-[#24222D]">
            둘러보기
          </button>
        </div>
        <motion.div className="mt-auto text-center" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}>
          <p className="t-title font-bold tracking-[-0.03em] text-[#5B55D6]">Packit</p>
          <h1 className="mt-2 text-[32px] leading-[44px] font-bold tracking-[-0.03em] text-[#24222D]">
            여행의 설렘까지
            <br />
            담아가요
          </h1>
        </motion.div>
        <motion.div className="mt-10 flex flex-col gap-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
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

function BeltCarrier({ dist, offset, still }: { dist: MotionValue<number>; offset: number; still: boolean }) {
  const ref = (el: HTMLImageElement | null) => {
    if (!el) return
    const place = (d: number) => {
      const p = at(d + offset)
      el.style.left = `${(p.x / W) * 100}%`
      el.style.top = `${(p.y / H) * 100}%`
      el.style.transform = `translate(-50%,-50%) rotate(${p.deg - 90}deg)`
    }
    place(dist.get())
    if (still) return
    const off = dist.on('change', place)
    return off
  }
  return (
    <img
      ref={ref}
      src={carrierPlain}
      alt=""
      className="absolute drop-shadow-[0_6px_8px_rgba(0,0,0,0.28)]"
      style={{ width: `${(CW / W) * 100}%`, aspectRatio: `${CW} / ${CH}` }}
    />
  )
}
