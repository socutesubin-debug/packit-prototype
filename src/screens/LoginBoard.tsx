import { useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import board from '@/assets/onb/board/board.webp'
import { useApp } from '@/lib/store'
import { PillButton } from './LoginButton'

/**
 * 로그인 · 출발 안내판 버전 (아트 디렉션 §5.6 예외)
 * 2줄×7칸 플랩 안내판(사용자 제공 렌더) 위에 앰버 LED 글자를 코드로 얹는다.
 * 도시 + 상태가 플랩처럼 파라락 넘어가다 PACKIT / READY에서 멈춘다.
 * 로그인 버튼은 다른 시안과 같이 맨 아래. 헤드라인 위치는 보류.
 *
 * 칸 위치(원본 1520×2688에서 잰 값 → % 좌표)
 */
const IW = 1520
const IH = 2688
const COLS = [126, 319, 506, 692, 879, 1065, 1251] // 칸 왼쪽 x
const TILE_W = 166
const ROWS = [789, 1054] // 칸 위쪽 y
const TILE_H = 224

const STEPS: [string, string][] = [
  ['TOKYO', 'ON TIME'],
  ['PARIS', 'GATE 12'],
  ['SEOUL', 'ON TIME'],
  ['PACKIT', 'READY'],
]
const HOLD = 2600
const FLAP_MS = 70
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

/** 7칸 가운데 정렬 */
const fit = (s: string) => {
  const pad = Math.floor((7 - s.length) / 2)
  return (' '.repeat(pad) + s).padEnd(7, ' ').slice(0, 7)
}

export function LoginBoard() {
  const { setAuthed, open } = useApp()
  const start = () => {
    setAuthed(true)
    open({ type: 'create', first: true })
  }
  const reduce = useReducedMotion() ?? false
  const [step, setStep] = useState(reduce ? STEPS.length - 1 : -1)

  useEffect(() => {
    if (reduce) return
    if (step >= STEPS.length - 1) return
    const t = setTimeout(() => setStep((s) => s + 1), step < 0 ? 600 : HOLD)
    return () => clearTimeout(t)
  }, [step, reduce])

  const rows = step < 0 ? [fit(''), fit('')] : STEPS[step].map(fit)

  return (
    <div className="pk relative min-h-dvh overflow-hidden bg-[#1B1115]">
      <div className="absolute inset-x-0 top-0 mx-auto w-full max-w-[480px]">
        <div className="relative w-full [container-type:inline-size]" style={{ aspectRatio: `${IW} / ${IH}` }}>
          <img src={board} alt="" className="absolute inset-0 h-full w-full" />
          {/* 그림 아래 끝을 바닥색으로 이어 붙임 */}
          <div className="absolute inset-x-0 bottom-0 h-[8%] bg-gradient-to-b from-transparent to-[#1B1115]" />
          {ROWS.map((y, r) =>
            COLS.map((x, c) => (
              <Tile key={`${r}-${c}`} ch={rows[r][c]} delay={(r * 7 + c) * 40} still={reduce} style={{ left: `${(x / IW) * 100}%`, top: `${(y / IH) * 100}%`, width: `${(TILE_W / IW) * 100}%`, height: `${(TILE_H / IH) * 100}%` }} />
            )),
          )}
        </div>
      </div>

      <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-5 pt-[env(safe-area-inset-top)] pb-[max(36px,env(safe-area-inset-bottom))]">
        <div className="flex h-16 items-center justify-end">
          <button onClick={() => setAuthed(true)} className="t-label h-11 rounded-full bg-white/80 px-4 text-[#24222D]">
            둘러보기
          </button>
        </div>
        {/* 어두운 바닥 위라 애플 버튼은 흰색 */}
        <div className="mt-auto flex flex-col gap-3">
          <PillButton onClick={start} className="bg-white text-[#24222D]">
            애플로 시작하기
          </PillButton>
          <PillButton onClick={start} className="bg-[#FEE500] text-black/85">
            카카오톡으로 시작하기
          </PillButton>
        </div>
      </div>
    </div>
  )
}

/** 한 칸: 목표 글자가 바뀌면 무작위 글자 몇 장을 파라락 넘긴 뒤 멈춘다 */
function Tile({ ch, delay, still, style }: { ch: string; delay: number; still: boolean; style: React.CSSProperties }) {
  const [cur, setCur] = useState(ch)
  const [prev, setPrev] = useState(ch)
  const [flip, setFlip] = useState(0)

  useEffect(() => {
    if (still) {
      setCur(ch)
      setPrev(ch)
      return
    }
    if (ch === cur) return
    const n = 3 + Math.floor(Math.random() * 4)
    const seq = [...Array.from({ length: n }, () => CHARS[Math.floor(Math.random() * CHARS.length)]), ch]
    const timers: number[] = []
    let last = cur
    seq.forEach((c, i) => {
      timers.push(
        window.setTimeout(() => {
          setPrev(last)
          setCur(c)
          setFlip((f) => f + 1)
          last = c
        }, delay + i * FLAP_MS),
      )
    })
    // 마지막 장이 다 내려오면 아래 고정면도 새 글자로 맞춘다
    timers.push(window.setTimeout(() => setPrev(ch), delay + seq.length * FLAP_MS))
    return () => timers.forEach(clearTimeout)
    // cur는 의도적으로 제외: 목표 글자가 바뀔 때만 다시 돈다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ch, still, delay])

  return (
    <div className="absolute [perspective:400px]" style={style}>
      {/* 고정: 위 = 새 글자, 아래 = 이전 글자 */}
      <Half c={cur} top />
      <Half c={prev} />
      {/* 넘어가는 장: 이전 글자 윗장이 접히고, 새 글자 아랫장이 내려온다 */}
      {flip > 0 && (
        <>
          <Half key={`a${flip}`} c={prev} top className="animate-[flapTop_70ms_ease-in_forwards] [transform-origin:50%_100%]" />
          <Half key={`b${flip}`} c={cur} className="animate-[flapBottom_70ms_ease-out_forwards] [transform-origin:50%_0%]" cover />
        </>
      )}
    </div>
  )
}

function Half({ c, top, className = '', cover }: { c: string; top?: boolean; className?: string; cover?: boolean }) {
  return (
    <div className={`absolute inset-x-0 overflow-hidden [backface-visibility:hidden] ${top ? 'top-0 h-1/2' : 'bottom-0 h-1/2'} ${className}`} style={cover ? { transform: 'rotateX(90deg)' } : undefined}>
      <span
        className="led absolute inset-x-0 flex h-[200%] items-center justify-center"
        style={{ top: top ? 0 : '-100%' }}
      >
        {c === ' ' ? '' : c}
      </span>
    </div>
  )
}
