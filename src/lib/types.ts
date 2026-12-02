export type Priority = 'must' | 'maybe' | 'skip'
export type Category = '뷰티' | '식품' | '의약품' | '의류' | '잡화' | '옷' | '면세품'

export type ArtShape = 'box' | 'tube' | 'bottle' | 'pouch' | 'jar' | 'towel' | 'can' | 'bar'
export interface Art {
  shape: ArtShape
  color: string
  accent: string
  bg: string
}

export interface Review {
  user: string
  trip: string
  mood: 'good' | 'soso' | 'bad'
  text: string
}

export interface Product {
  id: string
  tripId: string
  name: string
  ja: string
  brand: string
  category: Category
  price: number
  desc: string
  art: Art
  priority: Priority | null
  favorite: boolean
  memo: string
  purchased: boolean
  myMood?: Review['mood']
  /** 평가할 때 고른 이유 칩 (또 살래요 · 선물용 …) */
  myTags?: string[]
  /** 평가할 때 남긴 한 줄 메모 */
  myNote?: string
  storeIds: string[]
  pickRate: number
  reviews: Review[]
  findId?: string
  qty?: number
  /** 피그마 시안 상품 사진 */
  photo?: string
}

export type SuitcaseModel = 'ribbed' | 'classic' | 'soft'
export type ArtSticker = { t: 'text'; text: string; tone: 'cream' | 'black' | 'sage' | 'red' } | { t: 'price'; text: string } | { t: 'label'; text: string } | { t: 'ticket'; from: string; to: string }
export interface PlacedSticker {
  id: string
  kind: StickerKind
  /** 사진으로 만든 스티커(누끼 이미지). 있으면 kind 대신 이 이미지를 보여 줘요 */
  src?: string
  /** 코드로 그리는 에폭시·라벨·가격표·티켓 스티커 */
  art?: ArtSticker
  /** 어느 팩의 어느 칸에서 떼어 왔는지 (대지에 칼선을 남기려고) */
  from?: string
  /** 3D 캐리어 위 위치: [x, y, z, 법선 x, y, z] (캐리어 그룹 기준) */
  p3?: number[]
  x: number
  y: number
  rot: number
}
export type StickerKind = 'tokyo' | 'packit' | 'fuji' | 'sakura' | 'tag' | 'ticket' | 'onigiri' | 'osaka' | 'postit' | 'fragile' | 'tower' | 'cat'

export interface Trip {
  id: string
  name: string
  city: string
  start: string
  end: string
  budget: number
  suitcase: { model: SuitcaseModel; color: string }
  stickers: PlacedSticker[]
  /** 사진으로 만든 스티커(이 여행 팩에 들어가요) */
  made?: { id: string; src: string }[]
  sample?: boolean
}

export interface Store {
  id: string
  name: string
  ja: string
  kind: string
  area: string
  address: string
  /** 일본어 주소 — 택시·점원에게 보여주기 (예시 데이터) */
  jaAddress?: string
  hours: string
  open: boolean
  distance: number
  x: number
  y: number
  /** 실제 좌표 (지도 탭) */
  lat: number
  lng: number
  color: string
  photo?: string
  /** 작은 썸네일 전용 사진 */
  thumb?: string
}

/** A "local find": an item you can only get in that place, posted by a traveler */
export interface Find {
  id: string
  city: string
  title: string
  story: string
  place: string
  area: string
  x: number
  y: number
  /** 실제 좌표. 없으면 x/y를 시부야 범위에 맞춰 씀 */
  lat?: number
  lng?: number
  price?: number
  category: Category
  art: Art
  photo?: string
  /** 여러 장 사진 (첫 장 = 표지) */
  photos?: string[]
  /** 역 · 동네 이름 (매거진 카드) */
  station?: string
  author: string
  authorTrip: string
  daysAgo: number
  saves: number
  thanks: number
  mine?: boolean
  sample?: boolean
  /** 발견 · 한 줄 팁 · 쇼핑 코스 · 물어보기 */
  kind?: PostKind
  /** 발견 당시 날짜 (MM.DD) */
  date?: string
  /** numbered pins on the cover photo */
  pins?: PhotoPin[]
  subtitle?: string
  /** 서식 있는 본문 (sanitized HTML) */
  html?: string
  /** traveler series (브런치북) this post belongs to */
  seriesId?: string
}

export type PostKind = 'find' | 'tip' | 'course' | 'ask'
export interface PhotoPin {
  x: number
  y: number
  label: string
  price?: number
}
export interface Comment {
  id: string
  user: string
  text: string
  ago: string
  mine?: boolean
}

export interface TravelerSeries {
  id: string
  author: string
  title: string
  desc: string
  city: string
  subs: number
  eps: { title: string; spent?: number; stores?: number; findId?: string }[]
  ongoing?: boolean
}
export interface Author {
  name: string
  bio: string
  subs: number
  cities: string[]
}
