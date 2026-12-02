import { ChevronLeft, Compass, House, Luggage, Map as MapIcon, PackagePlus, PenLine, Plus, Search, Sticker, X } from 'lucide-react'
import { packsOf, PackBag, SquareTray } from './StickerPack'
import { motion } from 'motion/react'
import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { ProductArt } from '@/components/art/ProductArt'
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@/components/ui/drawer'
import { useApp, type Tab } from '@/lib/store'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

/*
 * Packit 디자인 시스템 v2 — 피그마 '시안2' 기준. 모든 치수 짝수.
 */
export const C = {
  // ART_DIRECTION.md 2판 §5 — 대비 계산으로 보정한 값
  bg: '#FAFAFA', // Canvas
  ink: '#111111', // Primary Text 18.1:1
  btn: '#24222D', // Ink Button
  sub: '#666661', // Secondary Text 5.5:1
  ter: '#737370', // Tertiary Text 4.6:1 (피그마 #92928C)
  gray: '#6B6B70', // Gray Button 5.3:1 (피그마 #8E8E93)
  g3: '#C7C7CC', // Disabled
  g4: '#949490', // Field Border 3.0:1 (피그마 #D1D1D6)
  g5: '#E5E5EA', // 슬라이더 트랙 등 장식
  line: '#EDEDED', // Divider (장식 전용)
  soft: '#EBEBEB', // Soft Fill
  fab: '#8682F2', // Brand 3.2:1 (피그마 #8E8AF6)
  brandStrong: '#5B55D6', // Brand Strong 5.4:1
  pink: '#F2B5CA', // 꼭 살래 채움
  pinkLine: '#E05A8A', // 꼭 살래 테두리 3.4:1
  flag: '#91B8F0',
  me: '#4F88ED',
  open: '#1A7F37', // 영업중 4.9:1 (피그마 #34C759)
  best: '#34C759',
  good: '#00C0E8',
  bad: '#FF8D28',
}

/** 움직임 토큰 (아트 디렉션 §10.1). spring은 스와이프·캐리어 담기 같은 작은 기쁨에만 직접 쓴다 */
const EASE_ENTER = [0, 0, 0.2, 1] as const
const EASE_EXIT = [0.4, 0, 1, 1] as const
const EASE_STANDARD = [0.4, 0, 0.2, 1] as const
export const MOTION = {
  fast: { duration: 0.15, ease: EASE_STANDARD },
  standard: { duration: 0.25, ease: EASE_STANDARD },
  enter: { duration: 0.25, ease: EASE_ENTER },
  exit: { duration: 0.15, ease: EASE_EXIT },
  /** 화면이 밀려 들어오고 나가는 전환 */
  page: { duration: 0.35, ease: EASE_ENTER },
}

export const yenStr = (n: number) => `¥${n.toLocaleString('ko-KR')}`
export const wonStr = (n: number, rate: number) => `약 ${Math.round((n * rate) / 100).toLocaleString('ko-KR')}원`

/** ¥980 약 8,330원 */
export function Price({ yen, size = 'm', className }: { yen: number; size?: 's' | 'm' | 'l'; className?: string }) {
  const { rate } = useApp()
  const big = size === 'l' ? 't-price-l' : size === 's' ? 't-label font-semibold' : 't-body-m font-semibold'
  // 기준선 정렬로 높이가 21px 같은 홀수가 되지 않게 큰 글자 줄 높이로 고정 (§6.2)
  const h = size === 'l' ? 'h-8' : size === 's' ? 'h-5' : 'h-[22px]'
  return (
    <span className={cn('flex w-fit items-baseline gap-1 overflow-visible whitespace-nowrap', h, className)}>
      <span className={big}>{yenStr(yen)}</span>
      <span className={size === 'l' ? 't-label' : 't-cap'} style={{ color: C.ter }}>
        {wonStr(yen, rate)}
      </span>
    </span>
  )
}

/** 상품 사진 (없으면 일러스트) — 사진은 배경 없는 PNG */
export function ProductImg({ p, className, tone }: { p: Product; className?: string; tone?: 'shadow' }) {
  if (p.photo) return <img src={p.photo} alt="" draggable={false} className={cn('object-contain select-none', tone === 'shadow' && 'drop-shadow-[0_4px_8px_rgba(0,0,0,0.12)]', className)} />
  return <ProductArt art={p.art} tone="neutral" className={cn('rounded-lg', className)} />
}

export function PillButton({ className, disabled, dark = true, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { dark?: boolean }) {
  return <button {...p} disabled={disabled} className={cn('t-body-l flex h-12 w-full items-center justify-center gap-2 rounded-full px-2 text-white transition active:scale-[0.99]', className)} style={{ background: disabled ? C.g3 : dark ? C.btn : C.gray, ...p.style }} />
}

export function IconBtn({ label, onClick, children, className, style }: { label: string; onClick?: () => void; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <button aria-label={label} title={label} onClick={onClick} className={cn('grid size-11 shrink-0 place-items-center rounded-full transition active:scale-95', className)} style={style}>
      {children}
    </button>
  )
}

export function BackButton({ onClick, circle, label = '뒤로' }: { onClick: () => void; circle?: boolean; label?: string }) {
  return (
    <IconBtn label={label} onClick={onClick} className={circle ? 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)]' : '-ml-2'}>
      <ChevronLeft className="size-6" strokeWidth={1.6} />
    </IconBtn>
  )
}

/** 프로필 동그라미 (이니셜) */
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-medium" style={{ width: size, height: size, background: C.line, color: C.ter, fontSize: Math.round((size * 0.4) / 2) * 2, lineHeight: `${Math.round((size * 0.4) / 2) * 2 + 4}px` }}>
      {name.slice(0, 1)}
    </span>
  )
}

/** 상단 오른쪽: 프로필 + 포인트 */
/** 프로토타입 사용자 닉네임 */
export const ME_NAME = '수빈'

/** 포인트 동전 표시: 검은 원 안 P */
function PointCoin({ size = 14 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: C.ink, fontSize: size - 6, lineHeight: `${size}px` }} aria-hidden>
      P
    </span>
  )
}

/** 상단 오른쪽 MY(12/2 확정, Surf Coffee 벤치마킹): 아바타 44 + 아래쪽에 겹친 흰 포인트 알약 */
export function PointBadge() {
  const { points, open } = useApp()
  return (
    <button onClick={() => open({ type: 'author', name: ME_NAME })} className="relative flex h-14 w-16 flex-col items-center" aria-label={`내 프로필 · 포인트 ${points}P`}>
      <Avatar name={ME_NAME} size={44} />
      <span className="absolute -bottom-1 left-1/2 flex h-6 -translate-x-1/2 items-center gap-1 rounded-full bg-white pr-2 pl-2 whitespace-nowrap" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <span className="t-cap2 font-semibold tabular">{points.toLocaleString()}</span>
        <PointCoin />
      </span>
    </button>
  )
}

/** 화면 껍데기: 배경 #FAFAFA · 아래 네비 자리만큼 여백 */
export function Screen({ children, nav = true, className }: { children: ReactNode; nav?: boolean; className?: string }) {
  return (
    <div className={cn('pk relative mx-auto min-h-dvh w-full max-w-[480px] pt-[env(safe-area-inset-top)]', className)} style={{ background: C.bg, paddingBottom: nav ? 'calc(120px + env(safe-area-inset-bottom))' : undefined }}>
      {children}
    </div>
  )
}

/** 스티커 보관함 입구: 정사각 매트 회색 트레이 안에 스티커 팩이 겹쳐 쌓여 있어요.
 *  팩마다 layoutId가 있어서, 누르면 보관함 화면의 같은 팩 자리로 이어서 커져요 */
export function BinButton({ onClick }: { onClick: () => void }) {
  const { trips, products } = useApp()
  const packs = packsOf(trips, products).slice(0, 3)
  return (
    <motion.button aria-label="스티커 보관함" onClick={onClick} whileTap={{ scale: 0.94 }} className="relative" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.08))' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={MOTION.standard}>
      <SquareTray
        size={76}
        over={[...packs].reverse().map((p, k) => {
          const i = packs.length - 1 - k // 가장 최신 팩이 맨 위
          return (
            <motion.span key={p.id} layoutId={`binpack-${p.id}`} layoutCrossfade={false} className="absolute" style={{ left: 14 + (2 - i) * 6, top: 12 + (2 - i) * 4, rotate: [0, -4, -8][i], zIndex: 3 - i, filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.08))' }} transition={BIN_MOVE}>
              <PackBag pack={p} w={36} />
            </motion.span>
          )
        })}
      />
    </motion.button>
  )
}

/** 보관함 열고 닫을 때 팩이 이어서 움직이는 곡선: 튀지 않는 ease-out */
export const BIN_MOVE = { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }

const NAV: { tab: Tab; label: string; Icon: typeof House }[] = [
  { tab: 'home', label: '홈', Icon: House },
  { tab: 'magazine', label: '발견', Icon: Compass },
  { tab: 'map', label: '지도', Icon: MapIcon },
  { tab: 'carry', label: '캐리어', Icon: Luggage },
]

/** 하단 네비: 흰 알약(아이콘 + 글자 4개) + 오른쪽 FAB — 탭마다 FAB 기능이 달라요 */
const PL = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('pl') : null
const PL_OPEN = typeof location !== 'undefined' && new URLSearchParams(location.search).has('plopen')

export function BottomNav2() {
  const { tab, setTab, open, overlays } = useApp()
  const [menu, setMenu] = useState(PL_OPEN)
  if (overlays.some((o) => o.type !== 'benefits')) return null
  const fab = tab === 'magazine' ? { label: '발견 올리기', short: '올리기', icon: <Plus className="size-6" strokeWidth={1.6} />, act: () => open({ type: 'post' }) } : tab === 'carry' ? null : { label: '상품 담기', short: '담기', icon: <Plus className="size-6" strokeWidth={1.6} />, act: () => open({ type: 'save' }) }
  const tabBtn = ({ tab: t, label, Icon }: (typeof NAV)[number]) => {
    const on = tab === t
    // 글자 항상 (12/3 수빈 확정 · 아트 디렉션 §9.5): 아이콘 20 + 글자 12, 고른 탭 = 회색 알약 + 진한 글자
    return (
      <button key={t} aria-current={on ? 'page' : undefined} onClick={() => setTab(t)} className="flex h-[52px] w-16 flex-col items-center justify-center gap-0.5 rounded-full transition" style={{ background: on ? C.line : 'transparent', color: on ? C.ink : C.ter }}>
        <Icon className="size-5" strokeWidth={on ? 2 : 1.6} />
        <span className="text-[12px] leading-4" style={{ fontWeight: on ? 700 : 500 }}>
          {label}
        </span>
      </button>
    )
  }
  // 시안 C: + 를 막대 가운데로 넣고 위로 솟게 (캐리어 탭도 상품 담기)
  if (PL === 'c') {
    const act = fab ?? { label: '상품 담기', act: () => open({ type: 'save' }) }
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
        <div className="pk mx-auto flex w-full max-w-[480px] items-end justify-between px-5 pb-[max(34px,env(safe-area-inset-bottom))]">
          <nav aria-label="메인 메뉴" className="pointer-events-auto flex h-[60px] items-center gap-0 rounded-full bg-white px-1 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
            {NAV.slice(0, 2).map(tabBtn)}
            <span className="grid w-16 place-items-center">
              <button aria-label={act.label} onClick={act.act} className="-mt-8 grid size-14 place-items-center rounded-full border-4 border-white text-white active:scale-95" style={{ background: C.btn, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                <Plus className="size-6" strokeWidth={2} />
              </button>
            </span>
            {NAV.slice(2).map(tabBtn)}
          </nav>
          {!fab && (
            <div className="pointer-events-auto">
              <BinButton onClick={() => open({ type: 'stickers' })} />
            </div>
          )}
        </div>
      </div>
    )
  }
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
      {PL === 'b' && menu && <button aria-label="닫기" className="pointer-events-auto fixed inset-0 bg-black/20" onClick={() => setMenu(false)} />}
      <div className="pk relative mx-auto flex w-full max-w-[480px] items-end justify-between px-5 pb-[max(34px,env(safe-area-inset-bottom))]">
        <nav aria-label="메인 메뉴" className="pointer-events-auto flex h-[60px] items-center gap-0 rounded-full bg-white px-1 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
          {NAV.map(tabBtn)}
        </nav>
        <div className="pointer-events-auto relative flex flex-col items-end gap-2">
          {PL === 'b' ? (
            <>
              {/* 시안 B: + 는 늘 같은 일 = 메뉴 열기. 탭과 상관없이 같은 메뉴 */}
              {menu && (
                <div className="absolute right-0 bottom-[64px] flex flex-col items-end gap-2">
                  {[
                    { label: '상품 담기', Icon: PackagePlus, act: () => open({ type: 'save' }) },
                    { label: '발견 올리기', Icon: PenLine, act: () => open({ type: 'post' }) },
                    { label: '스티커 보관함', Icon: Sticker, act: () => open({ type: 'stickers' }) },
                  ].map(({ label, Icon, act }) => (
                    <button
                      key={label}
                      onClick={() => {
                        setMenu(false)
                        act()
                      }}
                      className="t-label flex h-11 items-center gap-2 rounded-full bg-white pr-4 pl-3 whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
                      style={{ color: C.ink, fontWeight: 600 }}
                    >
                      <Icon className="size-5" strokeWidth={1.8} />
                      {label}
                    </button>
                  ))}
                </div>
              )}
              <button aria-label={menu ? '닫기' : '만들기'} aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="grid size-[52px] place-items-center rounded-full text-white transition active:scale-95" style={{ background: C.btn, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                <Plus className="size-6 transition-transform" strokeWidth={1.6} style={{ transform: menu ? 'rotate(45deg)' : 'none' }} />
              </button>
            </>
          ) : !fab ? (
            <BinButton onClick={() => open({ type: 'stickers' })} />
          ) : PL === 'a' ? (
            /* 시안 A: 글자를 붙인 넓은 + (당근 '+ 글쓰기' 방식) */
            <button aria-label={fab.label} onClick={fab.act} className="flex h-[52px] items-center gap-1 rounded-full pr-5 pl-4 text-white transition active:scale-95" style={{ background: C.btn, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
              <Plus className="size-5" strokeWidth={2} />
              <span className="t-label whitespace-nowrap" style={{ fontWeight: 700 }}>
                {fab.short}
              </span>
            </button>
          ) : (
            <button aria-label={fab.label} onClick={fab.act} className="grid size-[52px] place-items-center rounded-full text-white transition active:scale-95" style={{ background: C.btn, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
              {fab.icon}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * 화면 가운데 뜨는 카드 (아트 디렉션 §6.5): 현지어 카드·후기 카드 공통 규격
 * 폭 = 화면 − 48, 둥글기 24, 안쪽 여백 24(아래 32), 세로 가운데, 뒤 배경 검정 20%, 그림자 없음
 */
/** 홈 v2 비교안: + 버튼을 검은 알약 색으로 (브랜드 색 미정이라 강조색을 쓰지 않음) */

export function CenterCard({ label, onClose, children, after }: { label: string; onClose: () => void; children: ReactNode; after?: ReactNode }) {
  return (
    <motion.div className="pk fixed inset-0 z-[90]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={MOTION.standard}>
      <button aria-label="닫기" className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="pointer-events-none relative mx-auto flex h-full max-w-[480px] flex-col justify-center gap-2 px-6 [&>*]:pointer-events-auto">
        <motion.div initial={{ y: 16, scale: 0.98 }} animate={{ y: 0, scale: 1 }} transition={MOTION.enter} className="rounded-3xl px-6 pt-6 pb-8" style={{ background: C.bg }} role="dialog" aria-label={label}>
          <div className="flex items-center justify-between">
            <span className="t-label" style={{ color: C.ter }}>
              {label}
            </span>
            <IconBtn label="닫기" onClick={onClose} className="-mr-3">
              <X className="size-6" strokeWidth={1.6} />
            </IconBtn>
          </div>
          {children}
        </motion.div>
        {after}
      </div>
    </motion.div>
  )
}

/** 아래에서 올라오는 시트 — shadcn Drawer(내부 Vaul). 끌어내려 닫기 지원 */
export function Sheet2({ open, onClose, onBack, title, children }: { open: boolean; onClose: () => void; onBack?: () => void; title?: string; children: ReactNode; z?: number }) {
  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent className="pk mx-auto max-w-[480px] rounded-t-[32px] border-0 bg-white px-6 pb-[max(34px,env(safe-area-inset-bottom))] data-[vaul-drawer-direction=bottom]:rounded-t-[32px] data-[vaul-drawer-direction=bottom]:border-t-0 [&>div:first-child]:mt-3 [&>div:first-child]:h-1 [&>div:first-child]:w-10 [&>div:first-child]:bg-[#D9D9DC]">
        <div className="mt-6 mb-6 flex items-center justify-between">
          <span className="flex items-center gap-1">
            {onBack && (
              <IconBtn label="뒤로" onClick={onBack} className="-ml-3">
                <ChevronLeft className="size-6" strokeWidth={1.6} />
              </IconBtn>
            )}
            <DrawerTitle className="t-h3" style={{ fontWeight: 700 }}>
              {title}
            </DrawerTitle>
          </span>
          {/* 눈에 보이는 닫기는 손잡이 바(끌어내리기)와 바깥 누르기. 화면 읽기 기능용 닫기 버튼만 남김 */}
          <button onClick={onClose} className="sr-only">
            닫기
          </button>
        </div>
        <DrawerDescription className="sr-only">{title}</DrawerDescription>
        {children}
      </DrawerContent>
    </Drawer>
  )
}

/** 흰 동그라미 검색 버튼 (40) */
export function SearchCircle({ onClick }: { onClick?: () => void }) {
  return (
    <button aria-label="검색" onClick={onClick} className="grid size-11 shrink-0 place-items-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <Search className="size-5" strokeWidth={1.6} />
    </button>
  )
}

/** 흰 알약 칩 (h36) */
export function Chip2({ active, onClick, children, dark, className }: { active?: boolean; onClick?: () => void; children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <button onClick={onClick} aria-pressed={active} className={cn('hit t-label flex h-9 shrink-0 items-center gap-1 rounded-full px-3 whitespace-nowrap transition', className)} style={active ? { background: dark ? C.gray : C.btn, color: '#fff' } : { background: '#fff', color: C.sub }}>
      {children}
    </button>
  )
}

/** 섹션 제목 + 1.5px 검정 선 */
/* 시안(12/2 탐색 3번): ?sh=a 큰 제목·선 없음(Surf Coffee) · b 지금 크기·선만 뺌 */
/* 섹션 제목(12/2 탐색 확정): 큰 제목, 밑줄 없음 — 여백으로 구분 */
export function SectionHead({ children, className }: { children: ReactNode; className?: string }) {
  // 섹션 제목 18/26/600 (12/2 수빈 확정: 20 → 18, 커버 제목 24와 구분)
  return <h2 className={cn('t-body-l', className)}>{children}</h2>
}

/**
 * 세그먼트 탭 — preetsuthar17 Tabs(Layro, MIT)의 '미끄러지는 표시'만 가져와 Packit 규격으로 다시 씀.
 * 바깥 44 · 안쪽 36 · 표시가 0.25s(MOTION.standard)로 옮겨 감. 색은 기존 토큰(C.line) 그대로.
 */
export function SegTabs<T extends string>({ items, value, onChange, fill, className, label }: { items: { v: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; fill?: boolean; className?: string; label?: string }) {
  const id = useId()
  return (
    <div className={cn('flex h-11 gap-1 rounded-full bg-white p-1', fill && 'w-full', className)} role="tablist" aria-label={label}>
      {items.map((it) => {
        const on = it.v === value
        return (
          <button key={it.v} role="tab" aria-selected={on} onClick={() => onChange(it.v)} className={cn('hit t-label relative h-9 rounded-full font-semibold', fill ? 'flex-1' : 'w-[60px]')} style={{ color: on ? C.ink : C.sub, transition: 'color .15s' }}>
            {on && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full" style={{ background: C.line }} transition={MOTION.standard} />}
            <span className="relative">{it.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/** 스켈레톤 — preetsuthar17 Skeleton(Layro, MIT)의 빛 지나가기(shimmer)만 옮김. 모서리·크기는 쓰는 곳에서 정함 */
export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden className={cn('pk-skel relative block overflow-hidden', className)} style={{ background: C.line, ...style }} />
}
