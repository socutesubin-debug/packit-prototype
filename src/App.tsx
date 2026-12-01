import { AnimatePresence, motion } from 'motion/react'
import { BottomNav, Sidebar, Toaster } from '@/components/Shell'
import { AppProvider, useApp, type Overlay } from '@/lib/store'
import { Carry, CarryDetail } from '@/screens/Carry'
import { CreateTrip } from '@/screens/CreateTrip'
import { Home } from '@/screens/Home'
import { LoginBelt } from '@/screens/LoginBelt'
import { LoginBoard } from '@/screens/LoginBoard'
import { useState } from 'react'
import { MapScreen, StoreDetail } from '@/screens/MapScreen'
import { Swipe } from '@/screens/Priority'
import { AuthorPanel, Magazine } from '@/screens/Magazine'
import { AskCard, ProductDetail } from '@/screens/ProductDetail'
import { Analyze, SaveSheet } from '@/screens/Save'
import { Analyze2, Home2, SaveSheet2, Swipe2 } from '@/v2/Home2'
import { Product2 } from '@/v2/Product2'
import { Reviews2 } from '@/v2/Reviews2'
import { FindDetail2, Magazine2, Profile2, Write2 } from '@/v2/Magazine2'
import { Map2, Store2 } from '@/v2/Map2'
import { Carry2, CarryDetail2 } from '@/v2/Carry2'
import { BottomNav2 } from '@/v2/ui'
import { StickerBin2 } from '@/v2/StickerBin'
import { CelebrationLayer } from '@/v2/celebrate'
import { Benefits2, Collection2, Plan2, Series2, Story2, TravelerSeries2 } from '@/v2/Editorial2'

function OverlayView({ o, depth }: { o: Overlay; depth: number }) {
  const z = 50 + depth
  switch (o.type) {
    case 'product':
      return <Product2 id={o.id} z={z} />
    case 'store':
      return <Store2 id={o.id} z={z} />
    case 'reviews':
      return <Reviews2 id={o.id} z={z} />
    case 'ask':
      return <AskCard id={o.id} />
    case 'carry':
      return <CarryDetail2 tripId={o.tripId} packId={o.packId} z={z} />
    case 'stickers':
      return <StickerBin2 z={z} />
    case 'create':
      return <CreateTrip first={o.first} />
    case 'save':
      return <SaveSheet2 />
    case 'analyze':
      return <Analyze2 images={o.images} />
    case 'swipe':
      return <Swipe2 ids={o.ids} fresh={o.fresh} />
    case 'find':
      return <FindDetail2 id={o.id} z={z} />
    case 'post':
      return <Write2 />
    case 'benefits':
      return <Benefits2 z={z} />
    case 'plan':
      return <Plan2 z={z} />
    case 'story':
      return <Story2 id={o.id} z={z} />
    case 'collection':
      return <Collection2 id={o.id} z={z} />
    case 'series':
      return <Series2 id={o.id} z={z} />
    case 'tseries':
      return <TravelerSeries2 id={o.id} z={z} />
    case 'author':
      return <Profile2 name={o.name} z={z} />
  }
}

/** 프로토타입 비교용: 로그인 시안 고르기 (왼쪽 위 칩) */
type LoginVer = 'board' | 'belt'
function LoginPick() {
  const [v, setV] = useState<LoginVer>(() => {
    try {
      return localStorage.getItem('pk-login') === 'belt' ? 'belt' : 'board'
    } catch {
      return 'board'
    }
  })
  const pick = (n: LoginVer) => {
    setV(n)
    try {
      localStorage.setItem('pk-login', n)
    } catch {
      /* 저장 안 돼도 그만 */
    }
  }
  return (
    <>
      {v === 'board' ? <LoginBoard /> : <LoginBelt />}
      <div className="pk fixed top-[max(12px,env(safe-area-inset-top))] left-4 z-50 flex h-10 items-center gap-1 rounded-full bg-white/80 p-1">
        {(['board', 'belt'] as const).map((n) => (
          <button key={n} onClick={() => pick(n)} className={`t-cap h-8 rounded-full px-3 ${v === n ? 'bg-[#24222D] text-white' : 'text-[#24222D]'}`}>
            {n === 'board' ? '안내판' : '벨트'}
          </button>
        ))}
      </div>
    </>
  )
}

function Root() {
  const { authed, tab, overlays } = useApp()
  if (!authed)
    return (
      <>
        <LoginPick />
        <AnimatePresence>
          {overlays.map((o, i) => (
            <OverlayView key={`${o.type}-${i}`} o={o} depth={i} />
          ))}
        </AnimatePresence>
      </>
    )
  return (
    <div className="flex min-h-dvh" style={{ background: '#FAFAFA' }}>
      <main className="min-w-0 flex-1">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {tab === 'home' && <Home2 />}
            {tab === 'magazine' && <Magazine2 />}
            {tab === 'map' && <Map2 />}
            {tab === 'carry' && <Carry2 />}
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav2 />
      <CelebrationLayer />
      <AnimatePresence>
        {overlays.map((o, i) => (
          <OverlayView key={`${o.type}-${'id' in o ? o.id : 'tripId' in o ? o.tripId : ''}-${i}`} o={o} depth={i} />
        ))}
      </AnimatePresence>
      <Toaster />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Root />
    </AppProvider>
  )
}
