import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, TorusGeometry } from 'three'
import { at, type Beat } from '../journey/beats'
import { journey } from '../journey/journey'
import { around, box, C, clamp01, drum, glowMap, hash, lerp, matte, merge, paint, rad, smooth } from './shared'

/* The full stack as four floors: release at the bottom, then data, services, screens. All four are lit in the opening view; then it opens up as the skills are read. */
const SIZE = 15
const floors: Beat[] = ['ops', 'data', 'api', 'ui']

const ui = () => merge([
  box(C.graphite, 12.6, 0.2, 1, 0, 0.5, -5.2), ...[0, 1, 2].map((i) => box(i ? C.steel : C.blue, 0.5, 0.1, 0.5, -5.6 + i * 0.9, 0.7, -5.2)),
  box(C.mist, 2.4, 0.25, 9.6, -5.1, 0.5, 0.6), ...[0, 1, 2, 3].map((i) => box(i === 1 ? C.blue : C.steel, 1.6, 0.12, 0.4, -5.1, 0.75, -3 + i * 1.1)),
  ...[0, 1, 2].map((i) => box(C.mist, 2.9, 0.3, 2, -1.8 + i * 3.3, 0.5, -3.2)), ...[0, 1, 2].map((i) => box(i === 2 ? C.blue : C.slate, 1.5, 0.1, 0.45, -2.3 + i * 3.3, 0.8, -3.4)),
  ...Array.from({ length: 9 }, (_, i) => box(i === 6 ? C.blue : C.sky, 0.62, 0.5 + 2.3 * hash(i + 3), 0.62, -2.8 + i * 1.02, 0.5, 0.4)),
  ...[0, 1, 2].map((i) => box(C.mist, 9.4, 0.14, 0.7, 1.4, 0.5, 2.6 + i * 1.15)),
])
const api = () => merge([
  box(C.blue, 2, 2.4, 9, -5, 0.5, 0), ...[-3, 0, 3].map((z) => box(C.white, 2.1, 0.5, 1.1, -5, 1.3, z)),
  ...[-1, 2.1, 5.2].flatMap((x, c) => [-3.8, 0, 3.8].flatMap((z, r) => [box((c + r) % 3 === 1 ? C.sky : C.mist, 2, 1.4, 2, x, 0.5, z), box(C.graphite, 1.1, 0.12, 0.24, x, 1.9, z)])),
  ...[-3.8, 0, 3.8].map((z) => box(C.steel, 9.4, 0.12, 0.2, 0.7, 0.6, z)),
])
const data = () => merge([
  ...drum(C.mist, C.blue, 2.1, -4, 0.5, -2.6, 0.85), ...drum(C.mist, C.steel, 2.1, 1.8, 0.5, -2.6, 0.85), ...drum(C.graphite, C.sky, 1.4, 5.6, 0.5, 2.6, 0.7),
  ...[0, 1, 2, 3].map((i) => box(i === 1 ? C.blue : C.mist, 7.4, 0.22, 0.7, -2.2, 0.5, 1.9 + i * 1.05)),
])
const ops = () => merge([
  ...[-5, -1.6, 1.8].flatMap((x, i) => [box(C.graphite, 2.5, 2.7, 3.2, x, 0.5, -3.4), ...[0, 1, 2].map((k) => box(k === i ? C.blue : C.steel, 1.9, 0.22, 0.1, x, 1 + k * 0.7, -1.77))]),
  // test, build, release
  ...[0, 1, 2, 3].flatMap((i) => [paint(new CylinderGeometry(0.95, 0.95, 0.4, 32).translate(-5 + i * 3.35, 0.7, 2.9), i === 3 ? C.blue : C.mist), ...(i < 3 ? [box(C.steel, 1.5, 0.14, 0.24, -3.32 + i * 3.35, 0.6, 2.9)] : [])]),
  paint(new CylinderGeometry(1.4, 1.4, 1, 6).translate(5.7, 1, -3.4), C.blue), box(C.white, 0.5, 0.15, 0.9, 5.7, 1.5, -3.4),
])

const PACKETS = 10
export default function Stack() {
  const groups = useRef<(Group | null)[]>([])
  const packets = useRef<InstancedMesh>(null)
  const posts = useRef<Group>(null)
  const halo = useRef<Group>(null)
  const made = useMemo(() => ({
    tops: [ops(), data(), api(), ui()],
    slabs: floors.map(() => new MeshLambertMaterial({ color: C.plinth })),
    white: new Color(C.plinth), blue: new Color('#3a56a6'), o: new Object3D(),
    ring: new TorusGeometry(15.5, 0.09, 8, 140, rad(252)).rotateZ(rad(-36)),
    amber: new MeshBasicMaterial({ color: C.blue, transparent: true }),
    glow: new MeshBasicMaterial({ map: glowMap(), color: '#ff9d1f', transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false }),
    cube: paint(new BoxGeometry(0.5, 0.5, 0.5), C.blue),
  }), [])
  useFrame(() => {
    const now = journey.now
    const open = around(now, 'ui', -0.9, -0.15)
    const home = smooth(clamp01(1 - now * 1.4))
    const gap = lerp(4, 5.5, Math.max(open, home))
    halo.current!.visible = home > 0
    made.amber.opacity = home
    made.glow.opacity = home * 0.5
    floors.forEach((b, i) => {
      const near = smooth(clamp01(1.25 - Math.abs(now - at(b)) * 1.5)) * open
      groups.current[i]!.position.set(near * 2.4, 0.3 + i * gap, near * 2.4)
      made.slabs[i].color.copy(made.white).lerp(made.blue, Math.max(near, home))
    })
    posts.current!.scale.y = gap * 3
    for (let i = 0; i < PACKETS; i++) {
      const t = (now * 0.9 + i / PACKETS) % 1
      made.o.position.set(i % 2 ? 6.9 : -6.9, 0.8 + (i % 2 ? t : 1 - t) * gap * 3, 6.9)
      made.o.updateMatrix()
      packets.current!.setMatrixAt(i, made.o.matrix)
    }
    packets.current!.instanceMatrix.needsUpdate = true
  })
  return (
    <group>
      <group ref={halo} position={[-7.6, 9.2, -11.7]} rotation-y={rad(33)}>
        <mesh geometry={made.ring} material={made.amber} />
        <mesh position={[0, 0, -0.5]} material={made.glow}><planeGeometry args={[56, 46]} /></mesh>
      </group>
      {floors.map((b, i) => (
        <group key={b} ref={(el) => { groups.current[i] = el }}>
          <mesh material={made.slabs[i]} position-y={0.25} castShadow receiveShadow><boxGeometry args={[SIZE, 0.5, SIZE]} /></mesh>
          <mesh geometry={made.tops[i]} material={matte} castShadow receiveShadow />
        </group>
      ))}
      <group ref={posts} position-y={0.4}>
        {[[-6.9, -6.9], [6.9, -6.9], [-6.9, 6.9], [6.9, 6.9]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.5, z]}><boxGeometry args={[0.1, 1, 0.1]} /><meshBasicMaterial color={C.steel} /></mesh>)}
      </group>
      <instancedMesh ref={packets} args={[made.cube, matte, PACKETS]} frustumCulled={false} />
    </group>
  )
}
