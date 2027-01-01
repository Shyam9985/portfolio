import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, MeshLambertMaterial, Object3D, type BufferGeometry } from 'three'
import { journey } from '../journey/journey'
import { around, box, C, clamp01, matte, merge, paint, smooth } from './shared'

/* The 45-day campaign: a wall calendar that fills up day by day, a row for each week, and the weekly events in front of it. */
const DAYS = 45, WEEK = 7, EVENT = 5       // the event falls on the sixth day of each week
const wallShape = () => merge([
  box(C.graphite, 17.4, 12.6, 0.8, 0, 0.5, 0), box(C.panel, 16.6, 11.8, 0.1, 0, 0.9, 0.42),
  box(C.blue, 4.6, 0.5, 0.08, -5.6, 11.6, 0.5), box(C.steel, 2.2, 0.3, 0.08, 6.6, 11.7, 0.5),
  box(C.graphite, 1, 0.5, 3.4, -6.5), box(C.graphite, 1, 0.5, 3.4, 6.5),
])
/* An event stall: four posts, a counter, a striped canopy and a pennant */
const stallShape = (main: string) => {
  const parts: BufferGeometry[] = [box(C.card, 5.4, 0.16, 4.6), box(C.mist, 3.8, 1.1, 0.9, 0, 0.16, 1.2), box(main, 3.8, 0.25, 1.1, 0, 1.26, 1.2)]
  for (const x of [-2.2, 2.2]) for (const z of [-1.7, 1.7]) parts.push(box(C.steel, 0.16, 3, 0.16, x, 0.16, z))
  for (let i = 0; i < 6; i++) parts.push(box(i % 2 ? C.white : main, 0.85, 0.5, 4.5, -2.125 + i * 0.85, 2.9, 0))
  parts.push(paint(new ConeGeometry(3.3, 1.5, 4).rotateY(Math.PI / 4).scale(1, 1, 0.84).translate(0, 4.15, 0), main))
  parts.push(paint(new CylinderGeometry(0.05, 0.05, 1.3, 8).translate(0, 5.4, 0), C.steel), box(C.white, 0.9, 0.45, 0.05, 0.47, 5.5, 0))
  return merge(parts)
}

export default function Campaign() {
  const days = useRef<InstancedMesh>(null)
  const stalls = useRef<(Group | null)[]>([])
  const shown = useRef(-1)
  const made = useMemo(() => ({
    wall: wallShape(), stalls: [stallShape(C.sky), stallShape(C.blue), stallShape(C.sky)],
    tile: new BoxGeometry(1.75, 1.15, 0.3), m: new MeshLambertMaterial(), o: new Object3D(), c: new Color(),
    off: new Color(C.card), day: new Color(C.sky), event: new Color(C.blue),
  }), [])
  useFrame(() => {
    const now = journey.now
    const whole = 1 - around(now, 'lps', -1, -0.5)      // complete in the overview
    stalls.current.forEach((g, i) => g!.scale.setScalar(Math.max(0.01, whole, around(now, 'sgss', -0.5 + i * 0.12, -0.28 + i * 0.12))))
    const p = Math.max(whole, around(now, 'sgss', -0.7, -0.03))
    if (p === shown.current) return
    shown.current = p
    for (let i = 0; i < DAYS; i++) {
      const t = smooth(clamp01((p * (DAYS + 5) - i) / 5))
      made.o.position.set(((i % WEEK) - 3) * 2.15, 10.3 - Math.floor(i / WEEK) * 1.5, 0.55 + Math.sin(Math.PI * t) * 1.2)
      made.o.updateMatrix()
      days.current!.setMatrixAt(i, made.o.matrix)
      days.current!.setColorAt(i, made.c.copy(made.off).lerp(i % WEEK === EVENT ? made.event : made.day, t))
    }
    days.current!.instanceMatrix.needsUpdate = true
    days.current!.instanceColor!.needsUpdate = true
  })
  return (
    <>
      <group position={[0, 0, -5.5]}>
        <mesh geometry={made.wall} material={matte} castShadow receiveShadow />
        <instancedMesh ref={days} args={[made.tile, made.m, DAYS]} frustumCulled={false} castShadow />
      </group>
      {made.stalls.map((g, i) => <group key={i} ref={(el) => { stalls.current[i] = el }} position={[(i - 1) * 9, 0, 5.2]}><mesh geometry={g} material={matte} castShadow receiveShadow /></group>)}
    </>
  )
}
