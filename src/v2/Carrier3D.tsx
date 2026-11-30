/*
 * 3D 캐리어 (11/30 비교안 · 코드로 만든 3D)
 * 블렌더(bpy)로 직접 모델링한 캐리어(src/assets/models/suitcase.glb, 스크립트 docs/suitcase-blender.py)를 Three.js로 보여 준다.
 * 손가락으로 좌우로 끌면 돌고(관성 있음), 가만히 두면 천천히 돈다. 색이 바뀌면 살짝 통 튄다.
 * 움직임 줄이기 설정이면 자동 회전·튀기를 끈다.
 */
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import suitcaseUrl from '@/assets/models/suitcase.glb?inline' // 공개 페이지가 .glb를 못 올려서 데이터로 묶음

type Props = { color: string; className?: string; label?: string }

const H = 1.5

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
    camera.position.set(0, 0.4, 5.2)
    camera.lookAt(0, 0.02, 0)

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
    const dark = new THREE.MeshStandardMaterial({ color: 0x232326, metalness: 0.1, roughness: 0.6 })

    // 블렌더로 만든 캐리어 모델(docs/suitcase-blender.py) — 재질 이름으로 색을 갈아 끼움
    let disposed = false
    new GLTFLoader().load(suitcaseUrl, (gltf) => {
      if (disposed) return
      const model = gltf.scene
      model.traverse((o) => {
        const m = o as THREE.Mesh
        if (!m.isMesh) return
        const name = (Array.isArray(m.material) ? m.material[0] : m.material)?.name ?? ''
        m.material = name.startsWith('Shell') ? shell : name.startsWith('Metal') ? metal : dark
      })
      // 키 1.5에 맞추고 가운데 정렬
      const box = new THREE.Box3().setFromObject(model)
      const size = box.getSize(new THREE.Vector3())
      const k = (H + 0.5) / size.y
      model.scale.setScalar(k)
      const c = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3())
      model.position.sub(c)
      turn.add(model)
    })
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
    shadow.position.y = -(H + 0.5) / 2 + 0.06 - 0.01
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
      disposed = true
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
