import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { AdditiveBlending, Color, DirectionalLight, Fog, Mesh, MeshBasicMaterial, PerspectiveCamera, Vector3 } from 'three'
import { isSide, isWide, journey, onWake, OPEN } from '../journey/journey'
import { placeNotes } from './notes'
import { poseInFlight, poseOn, type Pose } from './route'
import { C, glowMap, lerp, rad } from './shared'

const empty = (): Pose => ({ az: 36, el: 20, dist: 50, x: 0, y: 8, z: 0, shift: 0, slide: 0 })
const toward = (az: number, el: number, out: Vector3) =>
  out.set(Math.sin(rad(az)) * Math.cos(rad(el)), Math.sin(rad(el)), Math.cos(rad(az)) * Math.cos(rad(el)))

/*
 * Runs first in every frame: moves the journey on, then the camera and the light.
 * The canvas only draws when asked, and this keeps asking until everything has come to rest.
 */
export default function Rig({ onReady }: { onReady: () => void }) {
  const { invalidate, scene } = useThree()
  const sun = useRef<DirectionalLight>(null)
  const pool = useRef<Mesh>(null)
  const poolMaterial = useMemo(() => new MeshBasicMaterial({ map: glowMap(), color: '#26408c', transparent: true, opacity: 0.75, blending: AdditiveBlending, depthWrite: false, fog: false }), [])
  const cam = useRef<Pose | null>(null)
  const from = useRef<Pose | null>(null)
  const goal = useMemo(empty, [])
  const v = useMemo(() => ({ dir: new Vector3(), aim: new Vector3(), sun: new Vector3() }), [])
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  const speed = useRef({ slow: 0, frames: 0, moving: false, step: 0 })
  const layout = useRef({ wide: isWide(), side: isSide() })

  useEffect(() => {
    scene.fog = new Fog(C.paper, 80, 215)
    scene.background = new Color(C.paper)
    const stop = onWake(() => invalidate())
    const resize = () => { layout.current = { wide: isWide(), side: isSide() }; invalidate() }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || journey.calm) return
      pointer.current.tx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.ty = (e.clientY / window.innerHeight) * 2 - 1
      invalidate()
    }
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    invalidate()
    onReady()
    return () => {
      stop()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [invalidate, onReady, scene])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20)
    const camera = state.camera as PerspectiveCamera
    const follow = (rate: number) => (journey.calm ? 1 : 1 - Math.exp(-rate * dt))

    // 1. the journey glides after the scroll position
    journey.now += (journey.goal - journey.now) * follow(7)
    if (Math.abs(journey.goal - journey.now) < 0.0004) journey.now = journey.goal

    // 2. the camera glides after the journey, or flies straight to a stop
    if (journey.flight && !from.current) from.current = { ...(cam.current ?? empty()) }
    if (!journey.flight) from.current = null
    if (journey.flight && from.current) poseInFlight(from.current, journey.flight.to, journey.flight.t, goal)
    else poseOn(journey.now, goal)

    if (!cam.current) cam.current = { ...goal, dist: goal.dist + 14, el: goal.el + 6, az: goal.az + 14 }     // the opening move
    const c = cam.current
    const k = follow(journey.flight ? 14 : 6)
    let rest = Math.abs(journey.goal - journey.now)
    for (const key of ['az', 'el', 'dist', 'x', 'y', 'z', 'shift', 'slide'] as const) {
      const d = goal[key] - c[key]
      c[key] += d * k
      rest += Math.abs(d) * 0.02
    }
    const p = pointer.current
    p.x += (p.tx - p.x) * follow(4)
    p.y += (p.ty - p.y) * follow(4)
    rest += (Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y)) * 0.05

    toward(c.az - p.x * 1.6, Math.max(3, c.el + p.y * 1.1), v.dir)
    v.aim.set(c.x, c.y, c.z)
    camera.position.copy(v.aim).addScaledVector(v.dir, c.dist)
    camera.lookAt(v.aim)
    const { width: w, height: h } = state.size
    if (layout.current.wide) camera.setViewOffset(w, h, -c.slide * w, -c.shift * h, w, h)
    else if (layout.current.side) camera.setViewOffset(w, h, -0.25 * w, -0.06 * h, w, h)
    else camera.setViewOffset(w, h * OPEN, 0, 0, w, h)      // framed for the open part at the top; the floor runs on below it
    camera.updateMatrixWorld()

    // 3. the light follows, so shadows stay sharp wherever the camera is
    const fog = scene.fog as Fog | null
    if (fog) { fog.near = c.dist * 1.15; fog.far = c.dist * 2.1 + 40 }
    pool.current?.position.set(c.x, 0.01, c.z)
    pool.current?.scale.setScalar(c.dist * 2.1)
    if (sun.current) {
      const s = sun.current
      s.target.position.copy(v.aim)
      s.position.copy(v.aim).add(v.sun.set(-38, 84, 46))
      s.target.updateMatrixWorld()
      const reach = Math.min(100, Math.max(26, c.dist * 0.62))
      const sc = s.shadow.camera
      if (Math.abs(sc.right - reach) > 0.5) {
        sc.left = sc.bottom = -reach
        sc.right = sc.top = reach
        sc.updateProjectionMatrix()
      }
    }
    placeNotes(camera, w, h)

    // 4. slow machine: draw fewer pixels first, then drop the shadows
    const q = speed.current
    if (q.moving && delta < 0.25) {
      q.slow = lerp(q.slow, delta, 0.06)
      if (++q.frames > 45 && q.slow > 1 / 34 && q.step < 3) {
        q.step++
        q.frames = 0
        q.slow = 0
        if (q.step === 1) state.setDpr(Math.min(1.25, window.devicePixelRatio))
        if (q.step === 2) state.setDpr(1)
        if (q.step === 3 && sun.current) sun.current.castShadow = false
      }
    }
    q.moving = rest > 0.0006 || !!journey.flight
    if (q.moving) invalidate()
    document.documentElement.dataset.world = q.moving ? 'moving' : 'still'
  }, -1)

  return (
    <>
      <mesh ref={pool} rotation-x={-Math.PI / 2} material={poolMaterial} renderOrder={-1}><planeGeometry args={[1, 1]} /></mesh>
      <hemisphereLight args={['#b9c9f2', '#26335c', 1.9]} />
      <directionalLight ref={sun} color="#ffe9c9" intensity={2.5} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-near={20} shadow-camera-far={260} shadow-bias={-0.0006} shadow-normalBias={0.06} />
    </>
  )
}
