/*
 * 반실사풍 3D 리브드 알루미늄 캐리어 (외부 .glb 없이 Three.js로만 조립)
 * - suitcaseGroup: 몸통(둥근 상자) + 앞·뒤·옆 리브 패널(세로 골) + 앞판/뒤판 이음매 + 모서리 보호대 8개
 *   + 잠금쇠 2개 + 옆 손잡이 + 위 손잡이 + 끌개(트롤리) 손잡이 + 바퀴 4쌍
 * - 스티커: DecalGeometry로 표면에 '투영'해서 붙이므로 리브의 굴곡을 그대로 따라가요
 * - 좌우로 끌면 캐리어가 돌아가요(±70°). 스티커를 두 번 누르면 떼어져요
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import * as THREE from 'three'
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { PlacedSticker } from '@/lib/types'

/* 치수(미터 느낌): 폭 · 높이 · 두께 · 모서리 둥글기 */
const W = 0.34
const H = 0.56
const D = 0.215
const R = 0.046
/** 스티커 한 장의 기본 폭 */
const STICKER_W = 0.1

export type Hit = { p3: number[]; x: number; y: number }
export type Suitcase3DHandle = {
  hit: (clientX: number, clientY: number) => Hit | null
  /** 목록 카드용 사진: 지금 캐리어를 정면에서 찍어 PNG 주소로 돌려줘요 */
  shot: (color: string, stickers: PlacedSticker[], textures: Map<string, HTMLCanvasElement>) => string | null
}
/** 여행 캐리어 색을 은색에 섞는 비율 (12/1 확정: 60% — 목록에서 여행끼리 구분되도록) */
const TINT = 0.6
type Props = {
  color: string
  stickers: PlacedSticker[]
  textures: Map<string, HTMLCanvasElement>
  faceKey: (s: Pick<PlacedSticker, 'kind' | 'src' | 'art'>) => string
  onRemove?: (id: string) => void
  /** 붙인 스티커를 끌어 옮겼을 때 */
  onMoveSticker?: (id: string, h: Hit) => void
  /** 'shot' = 화면에 그리지 않고 목록 카드용 사진만 찍는 용도(바닥 그림자 없음, 꽉 찬 구도) */
  mode?: 'deco' | 'shot'
  className?: string
}

/* ── 리브(세로 골) 모양: 둥근 등 + 좁은 골. 가장자리로 갈수록 0으로 잦아들어 몸통과 이어져요 ── */
/** 세로 골 높이: 둥근 어깨를 가진 볼록한 등 + 평평한 골. 실제로 면이 1cm 가까이 솟아올라요 */
const RIB_H = 0.0045
function ribDepth(u: number, span: number, ribs: number) {
  const t = (u / span + 0.5) * ribs
  const s = Math.abs(t - Math.floor(t) - 0.5) * 2 // 0 = 등 가운데, 1 = 골 가운데
  const ridge = Math.pow(0.5 + 0.5 * Math.cos(s * Math.PI), 0.8) // 등과 골이 부드러운 곡선으로 이어져요
  const edge = smooth(0, span * 0.035, Math.min(u + span / 2, span / 2 - u))
  return RIB_H * ridge * edge
}
function smooth(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** 고밀도 세그먼트 판을 만들고 정점을 앞으로 밀어 실제 골을 만들어요 (가로 640칸) */
function ribPanel(w: number, h: number, ribs: number) {
  const g = new THREE.PlaneGeometry(w, h, Math.round(ribs * 72), 32)
  const pos = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    const ey = smooth(0, h * 0.03, Math.min(y + h / 2, h / 2 - y)) // 위·아래 끝도 부드럽게 내려가요
    pos.setZ(i, ribDepth(pos.getX(i), w, ribs) * ey)
  }
  // 골 안쪽을 어둡게(차콜) · 능선은 밝게: 정점 색으로 그늘(AO)을 구워 넣어요
  const col = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const k = Math.min(1, pos.getZ(i) / RIB_H)
    const v = 0.86 + 0.14 * k
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

/** 테두리 띠: 모서리가 본체와 같은 둥글기인 얇은 판 (RoundedBox는 얇으면 모서리가 각져서 직접 만들어요) */
function band(w: number, h: number, r: number, depth: number) {
  const sh = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  sh.moveTo(x + r, y)
  sh.lineTo(x + w - r, y)
  sh.quadraticCurveTo(x + w, y, x + w, y + r)
  sh.lineTo(x + w, y + h - r)
  sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  sh.lineTo(x + r, y + h)
  sh.quadraticCurveTo(x, y + h, x, y + h - r)
  sh.lineTo(x, y + r)
  sh.quadraticCurveTo(x, y, x + r, y)
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 3, curveSegments: 24 })
  g.translate(0, 0, -depth / 2)
  return g
}

/** 스티커 정점마다 캐리어 골 높이를 찾아 명암을 입혀요: 골(오목) 쪽은 어둡게, 능선(볼록)은 밝게 */
const _v = new THREE.Vector3()
function shadeByRibs(geo: THREE.BufferGeometry, target: THREE.Object3D) {
  const rib = target.userData.rib as { w: number; ribs: number } | undefined
  const pos = geo.attributes.position as THREE.BufferAttribute
  const col = new Float32Array(pos.count * 3)
  const inv = new THREE.Matrix4().copy(target.matrixWorld).invert()
  for (let i = 0; i < pos.count; i++) {
    let v = 1
    if (rib) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(inv)
      const k = Math.min(1, ribDepth(_v.x, rib.w, rib.ribs) / RIB_H)
      v = 0.8 + 0.2 * Math.pow(k, 0.8)
    }
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
}
/** 다이컷 그림자 텍스처: 스티커 모양(알파)을 흐리게 번진 옅은 그림자로 */
const shadowCache = new WeakMap<HTMLCanvasElement, THREE.Texture>()
function shadowTex(src: HTMLCanvasElement) {
  const hit = shadowCache.get(src)
  if (hit) return hit
  const c = document.createElement('canvas')
  const pad = Math.round(src.width * 0.03)
  c.width = src.width + pad * 2
  c.height = src.height + pad * 2
  const g = c.getContext('2d')!
  g.filter = `blur(${Math.max(2, Math.round(src.width * 0.012))}px) brightness(0)`
  g.globalAlpha = 0.32
  g.drawImage(src, pad, pad)
  const t = new THREE.CanvasTexture(c)
  shadowCache.set(src, t)
  return t
}

function mixHex(a: string, b: string, t: number) {
  return new THREE.Color(a).lerp(new THREE.Color(b), t)
}

export const Suitcase3D = forwardRef<Suitcase3DHandle, Props>(function Suitcase3D({ color, stickers, textures, faceKey, onRemove, onMoveSticker, mode = 'deco', className }, ref) {
  const host = useRef<HTMLDivElement>(null)
  const api = useRef<{
    hit: (cx: number, cy: number) => Hit | null
    setStickers: (s: PlacedSticker[], tex: Map<string, HTMLCanvasElement>) => void
    setColor: (c: string) => void
    shot: (c: string, s: PlacedSticker[], tex: Map<string, HTMLCanvasElement>) => string | null
  } | null>(null)
  const removeRef = useRef(onRemove)
  removeRef.current = onRemove
  const moveRef = useRef(onMoveSticker)
  moveRef.current = onMoveSticker
  const keyRef = useRef(faceKey)
  keyRef.current = faceKey

  useImperativeHandle(ref, () => ({ hit: (cx, cy) => api.current?.hit(cx, cy) ?? null, shot: (c, st, tex) => api.current?.shot(c, st, tex) ?? null }), [])

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    el.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.touchAction = 'pan-y'

    const scene = new THREE.Scene()
    /* 환경 반사: RoomEnvironment를 강하게 → 차갑고 매끄러운 금속 반사가 흘러요 */
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture
    scene.environmentIntensity = 1.0

    /* 3점 조명: 위쪽 비스듬한 키 · 반대편 필 · 뒤에서 테두리를 따는 림 */
    const keyL = new THREE.DirectionalLight('#f4f8ff', 1.5)
    keyL.position.set(-0.9, 1.8, 1.4)
    keyL.castShadow = true
    keyL.shadow.mapSize.set(2048, 2048)
    keyL.shadow.camera.left = -0.5
    keyL.shadow.camera.right = 0.5
    keyL.shadow.camera.top = 0.6
    keyL.shadow.camera.bottom = -0.6
    keyL.shadow.camera.near = 0.5
    keyL.shadow.camera.far = 4
    keyL.shadow.bias = -0.0004
    keyL.shadow.normalBias = 0.002
    keyL.shadow.radius = 6
    const fillL = new THREE.DirectionalLight('#e6edff', 1.0)
    fillL.position.set(1.4, 0.3, 1.2)
    const rimL = new THREE.DirectionalLight('#ffffff', 2.4)
    rimL.position.set(0.6, 1.2, -1.6)
    scene.add(keyL, fillL, rimL, new THREE.HemisphereLight('#ffffff', '#b8bcc2', 0.45))

    const camera = new THREE.PerspectiveCamera(35, 1, 0.3, 6)
    const shotMode = mode === 'shot'
    if (shotMode) {
      camera.position.set(0, 0.16, 1.22)
      camera.lookAt(0, 0.035, 0)
    } else {
      camera.position.set(0, 0.16, 1.42)
      camera.lookAt(0, 0.03, 0)
    }

    /* ── 재질 ── */
    const alu = new THREE.MeshPhysicalMaterial({ color: '#e3e6ea', metalness: 0.9, roughness: 0.26, clearcoat: 0.2, clearcoatRoughness: 0.25 })
    const ribAlu = alu.clone()
    ribAlu.vertexColors = true
    const trim = new THREE.MeshPhysicalMaterial({ color: '#b9bdc3', metalness: 0.9, roughness: 0.3 })
    const dark = new THREE.MeshStandardMaterial({ color: '#2b2c2f', metalness: 0.2, roughness: 0.6 })
    const rubber = new THREE.MeshStandardMaterial({ color: '#1f2023', metalness: 0, roughness: 0.85 })
    const chrome = new THREE.MeshPhysicalMaterial({ color: '#f2f4f6', metalness: 1, roughness: 0.12 })

    const suitcaseGroup = new THREE.Group()
    suitcaseGroup.position.y = 0.04
    scene.add(suitcaseGroup)
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(geo, mat)
      m.position.set(x, y, z)
      m.rotation.set(rx, ry, rz)
      m.castShadow = true
      m.receiveShadow = true
      suitcaseGroup.add(m)
      return m
    }

    /* 몸통: 모서리를 크게 굴린 슬림한 기내용 비율 (폭 : 높이 ≈ 0.6) */
    const body = add(new RoundedBoxGeometry(W, H, D, 14, R), alu)
    /* 리브 패널: 앞 · 뒤 · 좌 · 우 (스티커는 이 면들에 투영돼요) */
    const front = add(ribPanel(W - R * 2, H - R * 2, 9), ribAlu, 0, 0, D / 2 + 0.0008)
    front.userData.rib = { w: W - R * 2, ribs: 9 }
    const back = add(ribPanel(W - R * 2, H - R * 2, 9), ribAlu, 0, 0, -D / 2 - 0.0008, 0, Math.PI, 0)
    back.userData.rib = { w: W - R * 2, ribs: 9 }
    const right = add(ribPanel(D - R * 2, H - R * 2, 4), ribAlu, W / 2 + 0.0008, 0, 0, 0, Math.PI / 2, 0)
    right.userData.rib = { w: D - R * 2, ribs: 4 }
    const left = add(ribPanel(D - R * 2, H - R * 2, 4), ribAlu, -W / 2 - 0.0008, 0, 0, 0, -Math.PI / 2, 0)
    left.userData.rib = { w: D - R * 2, ribs: 4 }
    const surfaces = [front, back, right, left, body]

    /* 앞판 · 뒤판 이음매: 얇은 알루미늄 프레임 띠 + 가는 어두운 홈 */
    add(band(W + 0.003, H + 0.003, R + 0.0015, 0.012), trim, 0, 0, -0.02)
    add(band(W + 0.0036, H + 0.0036, R + 0.0018, 0.0016), dark, 0, 0, -0.02)

    /* 모서리 보호대 8개: 본체 곡면을 그대로 따라 1.5mm 얹힌 납작한 알루미늄 플레이트 + 리벳 2개 */
    const cornerMat = new THREE.MeshPhysicalMaterial({ color: '#d9dce0', metalness: 0.9, roughness: 0.3, clearcoat: 0.3, clearcoatRoughness: 0.3 })
    const CAP = 0.096
    const cornerGeo = new RoundedBoxGeometry(CAP, CAP, CAP, 16, R)
    const rivet = new THREE.SphereGeometry(0.0026, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        for (const sz of [-1, 1]) {
          const cx = sx * (W / 2 - CAP / 2 + 0.0015)
          const cy = sy * (H / 2 - CAP / 2 + 0.0015)
          const cz = sz * (D / 2 - CAP / 2 + 0.0015)
          add(cornerGeo, cornerMat, cx, cy, cz)
          for (const [dx, dy] of [
            [0.07, 0.054],
            [0.054, 0.07],
          ])
            add(rivet, chrome, sx * (W / 2 - dx), sy * (H / 2 - dy), sz * (D / 2 + 0.0015), sz > 0 ? Math.PI / 2 : -Math.PI / 2, 0, 0)
        }
    /* 앞·뒤 테두리 프레임 라인 */
    for (const z of [D / 2 - 0.014, -D / 2 + 0.014]) add(band(W + 0.0024, H + 0.0024, R + 0.0012, 0.006), trim, 0, 0, z)

    /* TSA 잠금장치 2개 (오른쪽 옆면, 이음매 위): 직사각 몸체 + 다이얼 창 + 열쇠 구멍 */
    const dial = new THREE.CylinderGeometry(0.0034, 0.0034, 0.004, 20)
    const redMat = new THREE.MeshStandardMaterial({ color: '#c8352b', roughness: 0.5 })
    for (const y of [0.17, -0.17]) {
      add(new RoundedBoxGeometry(0.014, 0.078, 0.05, 8, 0.005), cornerMat, W / 2 + 0.005, y, -0.02)
      add(new RoundedBoxGeometry(0.003, 0.03, 0.016, 3, 0.0012), dark, W / 2 + 0.0115, y + 0.016, -0.02)
      for (const dz of [-0.0045, 0.0045]) add(dial, dz < 0 ? redMat : chrome, W / 2 + 0.013, y + 0.016, -0.02 + dz, 0, 0, Math.PI / 2)
      add(new RoundedBoxGeometry(0.003, 0.012, 0.03, 3, 0.0014), chrome, W / 2 + 0.0115, y - 0.02, -0.02)
    }
    /* 옆 손잡이 (오른쪽): 납작한 그립 + 받침 2개 */
    add(new RoundedBoxGeometry(0.02, 0.13, 0.03, 10, 0.0085), cornerMat, W / 2 + 0.019, 0, 0.035)
    for (const y of [-0.072, 0.072]) add(new RoundedBoxGeometry(0.02, 0.02, 0.03, 6, 0.006), trim, W / 2 + 0.008, y, 0.035)

    /* 위 손잡이: 가는 아치 + 슬림한 받침 */
    const arch = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.06, 0, 0), new THREE.Vector3(-0.048, 0.019, 0), new THREE.Vector3(0, 0.025, 0), new THREE.Vector3(0.048, 0.019, 0), new THREE.Vector3(0.06, 0, 0)])
    add(new THREE.TubeGeometry(arch, 64, 0.0078, 20, false), cornerMat, 0, H / 2 + 0.004, 0.035)
    for (const x of [-0.06, 0.06]) add(new RoundedBoxGeometry(0.024, 0.008, 0.026, 6, 0.0035), trim, x, H / 2 + 0.003, 0.035)

    /* 끌개(트롤리) 손잡이: 완전히 집어넣은 상태 — 위쪽 납작한 받침만 보여요 */
    add(new RoundedBoxGeometry(0.17, 0.008, 0.04, 8, 0.0035), trim, 0, H / 2 + 0.003, -D / 2 + 0.034)
    // 손잡이는 완전히 집어넣은 상태라 몸통 위 납작한 받침만 보여요

    /* 바퀴 4쌍(더블 휠): 슬림한 하우징 + 둥근 고무 타이어 */
    const housing = new RoundedBoxGeometry(0.072, 0.028, 0.07, 10, 0.012)
    const fork = new RoundedBoxGeometry(0.034, 0.034, 0.022, 6, 0.008)
    const tireProfile: THREE.Vector2[] = []
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI
      tireProfile.push(new THREE.Vector2(0.0175 + Math.sin(a) * 0.0077, -Math.cos(a) * 0.0063))
    }
    const wheel = new THREE.LatheGeometry(tireProfile, 48)
    const hub = new THREE.CylinderGeometry(0.0135, 0.0135, 0.013, 32)
    const WY = -H / 2 - 0.044
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const x = sx * (W / 2 - 0.04)
        const z = sz * (D / 2 - 0.038)
        add(housing, cornerMat, x, -H / 2 - 0.004, z)
        add(fork, trim, x, -H / 2 - 0.024, z)
        for (const o of [-0.0133, 0.0133]) {
          add(wheel, rubber, x + o, WY, z, 0, 0, Math.PI / 2)
          add(hub, trim, x + o, WY, z, 0, 0, Math.PI / 2)
        }
      }

    /* 바닥: 그림자만 받는 투명 바닥 + 바퀴 아래 은은한 접촉 그림자 */
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.ShadowMaterial({ opacity: 0.06 }))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -H / 2 - 0.044 - 0.0252 + 0.04
    ground.receiveShadow = true
    const blob = (a0: number) => {
      const c = document.createElement('canvas')
      c.width = c.height = 128
      const g = c.getContext('2d')!
      const grd = g.createRadialGradient(64, 64, 2, 64, 64, 62)
      grd.addColorStop(0, `rgba(0,0,0,${a0})`)
      grd.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = grd
      g.fillRect(0, 0, 128, 128)
      return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
    }
    const soft = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.4), blob(0.12))
    soft.rotation.x = -Math.PI / 2
    soft.position.y = ground.position.y + 0.001
    if (!shotMode) scene.add(soft)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.075), blob(0.3))
        w.rotation.x = -Math.PI / 2
        w.position.set(sx * (W / 2 - 0.04), ground.position.y + 0.002, sz * (D / 2 - 0.038))
        if (!shotMode) scene.add(w)
      }

    /* ── 색: 알루미늄 은색에 여행 캐리어 색을 살짝 섞어요 ── */
    const setColor = (c: string) => {
      const base = c && c.toLowerCase() !== '#ffffff' ? mixHex('#e3e6ea', c, TINT) : new THREE.Color('#e3e6ea')
      alu.color.copy(base)
      ribAlu.color.copy(base)
    }
    setColor(color)

    /* ── 회전: 좌우로 끌기 (스티커를 잡았을 땐 회전 대신 스티커 옮기기) ── */
    let rotY = -0.03
    let target = rotY
    let dragging = false
    let lastX = 0
    /* ── 스티커(데칼) ── */
    const ray = new THREE.Raycaster()
    const decals = new THREE.Group()
    suitcaseGroup.add(decals)
    const texCache = new Map<HTMLCanvasElement, THREE.Texture>()
    const helper = new THREE.Object3D()
    const toNdc = (cx: number, cy: number) => {
      const r = renderer.domElement.getBoundingClientRect()
      return new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1)
    }
    const hit = (cx: number, cy: number): Hit | null => {
      const r = renderer.domElement.getBoundingClientRect()
      if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null
      ray.setFromCamera(toNdc(cx, cy), camera)
      const h = ray.intersectObjects(surfaces, false)[0]
      if (!h || !h.face) return null
      const p = suitcaseGroup.worldToLocal(h.point.clone())
      const n = h.face.normal.clone().applyMatrix3(new THREE.Matrix3().getNormalMatrix(h.object.matrix)).normalize()
      return { p3: [p.x, p.y, p.z, n.x, n.y, n.z], x: (p.x / W + 0.5) * 100, y: (0.5 - p.y / H) * 100 }
    }
    const surfaceFor = (n: THREE.Vector3) => (Math.abs(n.z) > Math.abs(n.x) ? (n.z > 0 ? front : back) : n.x > 0 ? right : left)
    const setStickers = (list: PlacedSticker[], tex: Map<string, HTMLCanvasElement>, lifted?: string) => {
      if (!lifted) current = { list, tex }
      for (const d of [...decals.children] as THREE.Mesh[]) {
        d.geometry.dispose()
        ;(d.material as THREE.Material).dispose()
        decals.remove(d)
      }
      // 투영은 캐리어를 돌리지 않은 상태에서 계산해요(그룹 안 좌표로 저장)
      const keep = suitcaseGroup.rotation.y
      const keepY = suitcaseGroup.position.y
      suitcaseGroup.rotation.y = 0
      suitcaseGroup.position.y = 0
      suitcaseGroup.updateMatrixWorld(true)
      list.forEach((s, i) => {
        const canvas = tex.get(keyRef.current(s))
        if (!canvas) return
        let t = texCache.get(canvas)
        if (!t) {
          // 원래 색 그대로
          const v = document.createElement('canvas')
          v.width = canvas.width
          v.height = canvas.height
          const vg = v.getContext('2d')!
          vg.drawImage(canvas, 0, 0)
          t = new THREE.CanvasTexture(v)
          t.colorSpace = THREE.SRGBColorSpace
          t.anisotropy = 4
          texCache.set(canvas, t)
        }
        const [px, py, pz, nx, ny, nz] = s.p3 ?? [(s.x / 100 - 0.5) * (W - R * 2), (0.5 - s.y / 100) * (H - R * 2), D / 2 + 0.008, 0, 0, 1]
        const pos = new THREE.Vector3(px, py, pz)
        const nor = new THREE.Vector3(nx, ny, nz)
        helper.position.copy(pos)
        helper.lookAt(pos.clone().add(nor))
        helper.rotateZ((-s.rot * Math.PI) / 180)
        const w = STICKER_W * (s.art?.t === 'text' || s.art?.t === 'ticket' ? 1.15 : 1) * (s.id === lifted ? 1.08 : 1)
        const h = (w * canvas.height) / canvas.width
        const target = surfaceFor(nor)
        const geo = new DecalGeometry(target, pos, helper.rotation, new THREE.Vector3(w, h, 0.03))
        shadeByRibs(geo, target)
        // 다이컷 두께 그림자: 같은 모양을 살짝 키워 아래로 1.2mm 내린 흐린 그림자를 스티커 밑에 깔아요
        const sGeo = new DecalGeometry(target, pos.clone().add(new THREE.Vector3(0, -0.0012, 0)), helper.rotation, new THREE.Vector3(w * 1.035, h * 1.035, 0.03))
        const sMat = new THREE.MeshBasicMaterial({ map: shadowTex(canvas), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 - i, toneMapped: false })
        const sm = new THREE.Mesh(sGeo, sMat)
        sm.renderOrder = s.id === lifted ? 98 : 9 + i * 2
        decals.add(sm)
        // 스티커: 얇은 비닐 코팅 (거칠기 0.4 · 은은한 클리어코트) — 채도는 그대로, 골 명암은 정점 색으로 스며들어요
        const mat = new THREE.MeshPhysicalMaterial({
          map: t,
          vertexColors: true,
          transparent: true,
          alphaTest: 0.02,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: s.id === lifted ? -40 : -4 - i,
          roughness: 0.4,
          metalness: 0,
          clearcoat: 0.35,
          clearcoatRoughness: 0.4,
          envMapIntensity: 0.45,
          toneMapped: false,
        })
        const m = new THREE.Mesh(geo, mat)
        m.userData.id = s.id
        m.receiveShadow = true
        m.renderOrder = s.id === lifted ? 99 : 10 + i * 2
        if (s.id === lifted) mat.emissive = new THREE.Color('#ffffff').multiplyScalar(0.06)
        decals.add(m)
      })
      suitcaseGroup.rotation.y = keep
      suitcaseGroup.position.y = keepY
      suitcaseGroup.updateMatrixWorld(true)
    }
    /* 붙인 스티커 끌어 옮기기: 잡는 순간 살짝 커지고(1.08) 떠오르며, 표면을 따라 미끄러져요 */
    let moving: { id: string; list: PlacedSticker[]; tex: Map<string, HTMLCanvasElement>; last: Hit | null } | null = null
    let current: { list: PlacedSticker[]; tex: Map<string, HTMLCanvasElement> } = { list: [], tex: new Map() }
    const onDown = (e: PointerEvent) => {
      ray.setFromCamera(toNdc(e.clientX, e.clientY), camera)
      const d = ray.intersectObjects(
        decals.children.filter((c) => c.userData.id),
        false,
      )[0]
      if (d) {
        const id = d.object.userData.id as string
        moving = { id, list: current.list, tex: current.tex, last: null }
        setStickers(current.list, current.tex, id)
        renderer.domElement.setPointerCapture?.(e.pointerId)
        return
      }
      dragging = true
      lastX = e.clientX
    }
    const onMove = (e: PointerEvent) => {
      if (moving) {
        const h = hit(e.clientX, e.clientY)
        if (!h) return
        moving.last = h
        const list = moving.list.map((s) => (s.id === moving!.id ? { ...s, p3: h.p3, x: h.x, y: h.y } : s))
        setStickers(list, moving.tex, moving.id)
        return
      }
      if (!dragging) return
      target = Math.max(-1.2, Math.min(1.2, target + (e.clientX - lastX) * 0.008))
      lastX = e.clientX
    }
    const onUp = () => {
      if (moving) {
        const m = moving
        moving = null
        if (m.last) moveRef.current?.(m.id, m.last)
        else setStickers(m.list, m.tex)
      }
      dragging = false
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    const onDbl = (e: MouseEvent) => {
      ray.setFromCamera(toNdc(e.clientX, e.clientY), camera)
      const h = ray.intersectObjects(
        decals.children.filter((d) => d.userData.id),
        false,
      )[0]
      if (h) removeRef.current?.(h.object.userData.id)
    }
    renderer.domElement.addEventListener('dblclick', onDbl)

    /* 목록 카드용 사진 찍기 (꾸미기 화면과 같은 각도, 바닥 그림자 없이) */
    const shot = (c: string, list: PlacedSticker[], tex: Map<string, HTMLCanvasElement>) => {
      setColor(c)
      setStickers(list, tex)
      suitcaseGroup.rotation.y = -0.03
      suitcaseGroup.position.y = 0.04
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/png')
    }
    api.current = { hit, setStickers, setColor, shot }

    /* ── 크기 맞추기 · 그리기 ── */
    const fit = () => {
      const w = el.clientWidth || 1
      const h = el.clientHeight || 1
      renderer.setSize(w, h, false)
      renderer.domElement.style.width = w + 'px'
      renderer.domElement.style.height = h + 'px'
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    let raf = 0
    const t0 = performance.now()
    const loop = () => {
      rotY += (target - rotY) * 0.12
      suitcaseGroup.rotation.y = rotY
      if (!reduce && !dragging) suitcaseGroup.position.y = 0.04 + Math.sin((performance.now() - t0) / 1400) * 0.0025
      renderer.render(scene, camera)
      raf = requestAnimationFrame(loop)
    }
    if (!shotMode) loop()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      renderer.dispose()
      pmrem.dispose()
      el.removeChild(renderer.domElement)
      api.current = null
    }
  }, [])

  useEffect(() => api.current?.setColor(color), [color])
  useEffect(() => api.current?.setStickers(stickers, textures), [stickers, textures])

  return <div ref={host} className={className} role="img" aria-label="3D 알루미늄 캐리어. 좌우로 끌어서 돌려 보고, 스티커를 끌어다 붙여요" />
})
