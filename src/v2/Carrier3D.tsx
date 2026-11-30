/*
 * 3D 캐리어 (11/30 비교안 · 코드로 만든 3D)
 * Three.js로 몸통·세로 줄무늬·가운데 이음새·손잡이·바퀴를 직접 만든다. 외부 모델 파일 없음.
 * 손가락으로 좌우로 끌면 돌고(관성 있음), 가만히 두면 천천히 돈다. 색이 바뀌면 살짝 통 튄다.
 * 움직임 줄이기 설정이면 자동 회전·튀기를 끈다.
 */
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

type Props = { color: string; className?: string; label?: string }

const W = 1.0
const H = 1.5
const D = 0.52

export function Carrier3D({ color, className, label = '3D 캐리어, 좌우로 끌어서 돌려 보기' }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const api = useRef<{ setColor: (c: string) => void } | null>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NeutralToneMapping
    renderer.toneMappingExposure = 1
    el.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.touchAction = 'pan-y'

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.6

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50)
    camera.position.set(0, 0.35, 4.6)
    camera.lookAt(0, 0.05, 0)

    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 0.6))
    const key = new THREE.DirectionalLight(0xffffff, 1.4)
    key.position.set(2.5, 3, 3)
    scene.add(key)

    // ── 캐리어 만들기 ──
    const rig = new THREE.Group() // 튀기(위아래)
    const turn = new THREE.Group() // 돌리기(좌우)
    rig.add(turn)
    scene.add(rig)

    const shell = new THREE.MeshPhysicalMaterial({ color, metalness: 0.15, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 })
    const metal = new THREE.MeshStandardMaterial({ color: 0xbfc1c6, metalness: 0.9, roughness: 0.28 })
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: 0.2, roughness: 0.6 })

    const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 6, 0.09), shell)
    turn.add(body)

    // 세로 줄무늬(앞·뒤): 살짝 튀어나온 가는 막대
    const ribGeo = new RoundedBoxGeometry(0.045, H * 0.86, 0.02, 2, 0.01)
    for (let i = 0; i < 9; i++) {
      const x = -W / 2 + 0.14 + i * ((W - 0.28) / 8)
      for (const z of [D / 2 + 0.004, -D / 2 - 0.004]) {
        const rib = new THREE.Mesh(ribGeo, shell)
        rib.position.set(x, 0, z)
        turn.add(rib)
      }
    }
    // 가운데 이음새(옆을 한 바퀴)
    const seam = new THREE.Mesh(new RoundedBoxGeometry(W + 0.012, H + 0.012, 0.035, 4, 0.09), dark)
    turn.add(seam)

    // 위 손잡이(끌 손잡이 + 들 손잡이)
    for (const x of [-0.22, 0.22]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 12), metal)
      pole.position.set(x, H / 2 + 0.08, -0.12)
      turn.add(pole)
    }
    const bar = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.05, 0.06, 3, 0.02), dark)
    bar.position.set(0, H / 2 + 0.17, -0.12)
    turn.add(bar)
    const carry = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 10, 24, Math.PI), dark)
    carry.rotation.set(0, Math.PI / 2, 0)
    carry.position.set(0, H / 2 + 0.005, 0.1)
    turn.add(carry)

    // 바퀴 4개
    const wheelGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 20)
    const hubGeo = new RoundedBoxGeometry(0.1, 0.08, 0.1, 2, 0.02)
    for (const x of [-W / 2 + 0.1, W / 2 - 0.1])
      for (const z of [-D / 2 + 0.09, D / 2 - 0.09]) {
        const hub = new THREE.Mesh(hubGeo, dark)
        hub.position.set(x, -H / 2 - 0.02, z)
        turn.add(hub)
        const wheel = new THREE.Mesh(wheelGeo, dark)
        wheel.rotation.z = Math.PI / 2
        wheel.position.set(x, -H / 2 - 0.09, z)
        turn.add(wheel)
      }
    rig.position.y = 0.06

    // 바닥 그림자(흐린 원)
    const sh = document.createElement('canvas')
    sh.width = sh.height = 128
    const g = sh.getContext('2d')!
    const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64)
    grd.addColorStop(0, 'rgba(0,0,0,0.28)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 128, 128)
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }))
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = -H / 2 - 0.16 + 0.06
    scene.add(shadow)

    // ── 크기 맞추기 ──
    const fit = () => {
      const w = el.clientWidth || 1
      const h = el.clientHeight || 1
      renderer.setSize(w, h, false)
      renderer.domElement.style.width = `${w}px`
      renderer.domElement.style.height = `${h}px`
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)

    // ── 돌리기(끌기 + 관성 + 자동 회전) ──
    let angle = -0.45
    let vel = 0
    let dragging = false
    let lastX = 0
    let idleAt = performance.now()
    const down = (e: PointerEvent) => {
      dragging = true
      lastX = e.clientX
      vel = 0
      renderer.domElement.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      angle += dx * 0.012
      vel = dx * 0.012
    }
    const up = () => {
      dragging = false
      idleAt = performance.now()
    }
    renderer.domElement.addEventListener('pointerdown', down)
    renderer.domElement.addEventListener('pointermove', move)
    renderer.domElement.addEventListener('pointerup', up)
    renderer.domElement.addEventListener('pointercancel', up)

    // ── 색 바꾸기 + 통 튀기(작은 스프링) ──
    let hopY = 0
    let hopV = 0
    let first = true
    api.current = {
      setColor: (c: string) => {
        shell.color.set(c)
        if (!reduce && !first) hopV = 2.4
        first = false
      },
    }

    let raf = 0
    let prev = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      if (!dragging) {
        angle += vel
        vel *= 0.92
        if (!reduce && Math.abs(vel) < 0.001 && now - idleAt > 1200) angle += dt * 0.5
      }
      turn.rotation.y = angle
      // 스프링: 위로 튀었다가 제자리로
      hopV += (-hopY * 180 - hopV * 14) * dt
      hopY += hopV * dt
      rig.position.y = 0.06 + hopY
      shadow.scale.setScalar(1 - Math.min(0.25, Math.max(0, hopY) * 2))
      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', down)
      renderer.domElement.removeEventListener('pointermove', move)
      renderer.domElement.removeEventListener('pointerup', up)
      renderer.domElement.removeEventListener('pointercancel', up)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.geometry) m.geometry.dispose()
      })
      shell.dispose()
      metal.dispose()
      dark.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      api.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    api.current?.setColor(color)
  }, [color])

  return <div ref={host} role="img" aria-label={label} className={className} />
}
