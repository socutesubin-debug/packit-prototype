import { cn } from '@/lib/utils'

/** 로그인·여행 만들기 버튼: h48 · 알약 · Body-L 흰 글씨 */
export function PillButton({ className, disabled, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...p} disabled={disabled} className={cn('t-body-l flex h-12 w-full items-center justify-center rounded-full px-2 text-white transition active:scale-[0.99]', disabled && 'cursor-default', className)} />
}
