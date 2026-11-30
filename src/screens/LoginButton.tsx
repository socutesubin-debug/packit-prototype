import { cn } from '@/lib/utils'

/** 로그인·여행 만들기 버튼: h48 · 알약 · Body-L 흰 글씨 */
export function PillButton({ className, disabled, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...p} disabled={disabled} className={cn('t-body-l flex h-12 w-full items-center justify-center rounded-full px-2 text-white transition active:scale-[0.99]', disabled && 'cursor-default', className)} />
}

const AppleLogo = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]" fill="currentColor">
    <path d="M16.37 12.62c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.18-1.53 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.24 2.73 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.3-.88-2.32-3.52zM14.2 6.16c.6-.73 1-1.74.9-2.75-.87.04-1.92.58-2.54 1.3-.56.64-1.05 1.67-.92 2.66.97.07 1.96-.49 2.56-1.21z" />
  </svg>
)
const KakaoLogo = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]" fill="currentColor">
    <path d="M12 3.6C6.81 3.6 2.6 6.9 2.6 10.97c0 2.62 1.75 4.92 4.38 6.23l-.89 3.28c-.08.29.25.52.5.36l3.91-2.6c.49.07.99.1 1.5.1 5.19 0 9.4-3.3 9.4-7.37S17.19 3.6 12 3.6z" />
  </svg>
)

/**
 * 로그인 버튼 C안(11/30 확정) — Dribbble ① AI Travel(Farhan ahmed Jibon) 벤치마킹:
 * 얇은 버튼(높이 44) 두 개를 쌓고, 로고 + 14px 글자로 가볍게. 카카오는 공식 가이드대로 노란 바탕 유지.
 * 아래에 약관 안내 한 줄.
 */
export function SocialStack({ onStart, dark }: { onStart: () => void; dark?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <button onClick={onStart} className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-[14px] leading-5 font-semibold text-[#24222D] transition active:scale-[0.99]" style={{ boxShadow: dark ? undefined : 'inset 0 0 0 1px #E2E2E0' }}>
        <AppleLogo />
        Apple로 계속하기
      </button>
      <button onClick={onStart} className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#FEE500] text-[14px] leading-5 font-semibold text-black/85 transition active:scale-[0.99]">
        <KakaoLogo />
        카카오로 계속하기
      </button>
      <p className={cn('mt-2 text-center text-[12px] leading-4', dark ? 'text-white/60' : 'text-[#737370]')}>
        계속하면 <u>이용약관</u>과 <u>개인정보 처리방침</u>에 동의하게 돼요
      </p>
    </div>
  )
}
