import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ConeGeometry, CylinderGeometry, Group, SphereGeometry, type BufferGeometry } from 'three'
import { journey } from '../journey/journey'
import { around, box, C, matte, merge, paint } from './shared'

/*
 * A gopuram, the tower over a South Indian temple gate. It rises storey by storey as the camera arrives.
 * In front of it, one village temple at each stage of the programme: proposal, sanction, construction, completed.
 */
const STONE = '#c9cfe2', TRIM = '#8795c4', SHADE = '#33436f'
const STOREYS = 6, BACK = -4.5

/* A kalasam, the finial on the roof */
const finial = (x: number, y: number, z: number, s = 1) => [
  paint(new SphereGeometry(0.34 * s, 14, 10).translate(x, y + 0.3 * s, z), C.blue),
  paint(new ConeGeometry(0.15 * s, 0.8 * s, 10).translate(x, y + 0.95 * s, z), C.blue),
]
/* A small shrine with a rounded roof, repeated along every storey */
const shrine = (x: number, y: number, z: number, w: number, h: number, body: string, roof: string) => [
  box(body, w, h * 0.66, 0.5, x, y, z), box(SHADE, w * 0.45, h * 0.42, 0.06, x, y + h * 0.08, z + 0.27),
  paint(new CylinderGeometry(w * 0.5, w * 0.5, 0.56, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, -0.62, 1).translate(x, y + h * 0.66, z), roof),
]

const baseShape = () => merge([
  box(TRIM, 15.4, 0.5, 8.6), box(STONE, 14.6, 0.4, 7.9, 0, 0.5, 0),
  box(STONE, 5, 4.4, 6.8, -4.4, 0.9, 0), box(STONE, 5, 4.4, 6.8, 4.4, 0.9, 0), box(STONE, 4, 1, 6.8, 0, 4.3, 0),
  box('#0b1122', 3.8, 3.4, 0.2, 0, 0.9, -1.5),
  box(C.blue, 0.35, 3.5, 0.3, -1.95, 0.9, 3.5), box(C.blue, 0.35, 3.5, 0.3, 1.95, 0.9, 3.5), box(C.blue, 4.5, 0.4, 0.3, 0, 4.3, 3.5),
  ...[-6.5, -5.1, -3.7, 3.7, 5.1, 6.5].flatMap((x) => [box(TRIM, 0.45, 3.9, 0.3, x, 0.9, 3.5), box(SHADE, 0.62, 0.3, 0.42, x, 4.7, 3.5)]),
  ...[-2.2, 0, 2.2].map((z) => box(TRIM, 0.3, 3.9, 0.45, 7, 0.9, z)),
  box(TRIM, 15, 0.45, 7.8, 0, 5.3, 0),
  // the steps up to the gate
  ...[0, 1, 2].map((i) => box(i % 2 ? TRIM : STONE, 4.6, 0.3 + i * 0.3, 0.7, 0, 0, 6.3 - i * 0.7)),
])
const size = (i: number) => ({ w: 12.4 - i * 1.35, d: 6 - i * 0.55, h: 1.72 - i * 0.1 })
const storeyShape = (i: number) => () => {
  const { w, d, h } = size(i)
  const n = 7 - Math.floor(i / 1.5) + (Math.floor(i / 1.5) % 2)
  const parts: BufferGeometry[] = [box(STONE, w, h, d), box(TRIM, w + 0.7, 0.26, d + 0.7, 0, h, 0)]
  for (let k = 0; k < n; k++) {
    const x = (k - (n - 1) / 2) * (w / n)
    if (Math.abs(x) < 0.1) continue
    parts.push(...shrine(x, 0, d / 2 + 0.16, (w / n) * 0.74, h * 0.94, k % 2 ? STONE : TRIM, k % 2 ? TRIM : C.sky))
  }
  // the opening in the middle of each storey, and the shrines on the side
  parts.push(box(C.blue, 1.5 - i * 0.1, h * 0.86, 0.5, 0, 0, d / 2 + 0.2), box('#0b1122', 1 - i * 0.07, h * 0.68, 0.1, 0, 0, d / 2 + 0.44))
  for (const z of [-0.28, 0.28]) parts.push(box(TRIM, 0.5, h * 0.7, d * 0.3, w / 2 + 0.1, 0, z * d), box(C.sky, 0.56, h * 0.16, d * 0.34, w / 2 + 0.1, h * 0.7, z * d))
  return merge(parts)
}
/* The barrel roof, with its row of finials */
const roofShape = () => {
  const arch = (r: number, l: number, hex: string, x = 0) => paint(new CylinderGeometry(r, r, l, 28).rotateZ(Math.PI / 2).scale(1, 1.05, 0.95).translate(x, 1, 0), hex)
  return merge([
    box(STONE, 5, 0.9, 2.5), arch(1.5, 5.2, TRIM), arch(1.68, 0.3, C.blue, -2.65), arch(1.68, 0.3, C.blue, 2.65), arch(1.55, 0.24, C.sky, -0.9), arch(1.55, 0.24, C.sky, 0.9),
    ...[-2, -1, 0, 1, 2].flatMap((x) => finial(x, 2.5, 0, 0.95)),
  ])
}

/* The four village temples */
const plot = [box(C.card, 5, 0.16, 4.6)]
const STAGES: (() => BufferGeometry)[] = [
  () => merge([...plot, ...[[-2, -1.8], [2, -1.8], [-2, 1.8], [2, 1.8]].map(([x, z]) => box(C.white, 0.16, 1.1, 0.16, x, 0.16, z)),
    box(C.sky, 4, 0.07, 0.07, 0, 0.95, 1.8), box(C.sky, 4, 0.07, 0.07, 0, 0.95, -1.8), box(C.sky, 0.07, 0.07, 3.6, -2, 0.95, 0), box(C.sky, 0.07, 0.07, 3.6, 2, 0.95, 0)]),
  () => merge([...plot, box(TRIM, 3.8, 0.5, 3.4, 0, 0.16, 0), ...[-1.4, 1.4].flatMap((x) => [-1.2, 1.2].map((z) => box(STONE, 0.4, 0.8, 0.4, x, 0.66, z)))]),
  () => merge([...plot, box(TRIM, 3.8, 0.5, 3.4, 0, 0.16, 0), box(STONE, 2.9, 1.5, 2.5, 0, 0.66, 0), box('#0b1122', 0.8, 1.1, 0.1, 0, 0.66, 1.26), box(TRIM, 2, 0.5, 1.7, 0, 2.16, 0),
    ...[-1.9, 0, 1.9].map((x) => box(C.blue, 0.12, 3.5, 0.12, x, 0.16, 1.85)), ...[1.2, 2.3, 3.4].map((y) => box(C.blue, 4, 0.1, 0.12, 0, y, 1.85))]),
  () => merge([...plot, box(TRIM, 3.8, 0.5, 3.4, 0, 0.16, 0), box(STONE, 2.9, 1.5, 2.5, 0, 0.66, 0), box(C.blue, 1, 1.25, 0.08, 0, 0.66, 1.25), box('#0b1122', 0.7, 1.05, 0.1, 0, 0.66, 1.28), box(TRIM, 3.3, 0.22, 2.9, 0, 2.16, 0),
    box(STONE, 2.2, 0.6, 1.9, 0, 2.38, 0), box(TRIM, 2.4, 0.14, 2.1, 0, 2.98, 0), box(STONE, 1.6, 0.55, 1.4, 0, 3.12, 0), paint(new SphereGeometry(0.72, 20, 12).scale(1, 0.8, 1).translate(0, 3.85, 0), C.sky), ...finial(0, 4.35, 0, 0.7)]),
]
/* The flag post in front of the gate */
const postShape = () => merge([box(TRIM, 1.3, 0.5, 1.3), paint(new CylinderGeometry(0.13, 0.17, 9, 14).translate(0, 5, 0), C.blue), ...[0, 1, 2].map((i) => box(C.blue, 1.1 - i * 0.2, 0.12, 0.2, 0.35, 8.3 + i * 0.4, 0)), ...finial(0, 9.4, 0, 0.6)])

export const STAGE_X = [-11.2, -4.4, 4.4, 11.2]
export default function Temple() {
  const levels = useRef<(Group | null)[]>([])
  const stages = useRef<(Group | null)[]>([])
  const made = useMemo(() => {
    let y = 5.75
    const storeys = Array.from({ length: STOREYS }, (_, i) => { const at = y; y += size(i).h + 0.26; return { at, shape: storeyShape(i)() } })
    return { base: baseShape(), levels: [...storeys, { at: y, shape: roofShape() }], stages: STAGES.map((f) => f()), post: postShape() }
  }, [])
  useFrame(() => {
    const now = journey.now
    const whole = 1 - around(now, 'lps', -1, -0.5)      // complete in the overview, before the projects are read one by one
    levels.current.forEach((g, i) => {
      const t = Math.max(whole, around(now, 'temples', -0.6 + i * 0.06, -0.36 + i * 0.05))
      g!.visible = t > 0.01
      g!.position.y = made.levels[i].at + (1 - t) * 4
      g!.scale.setScalar(Math.max(0.01, 0.5 + t * 0.5))
    })
    stages.current.forEach((g, i) => g!.scale.setScalar(Math.max(0.01, whole, around(now, 'temples', -0.45 + i * 0.08, -0.25 + i * 0.08))))
  })
  return (
    <>
      <group position={[0, 0, BACK]} scale={0.74}>
        <mesh geometry={made.base} material={matte} castShadow receiveShadow />
        {made.levels.map((l, i) => <group key={i} ref={(el) => { levels.current[i] = el }}><mesh geometry={l.shape} material={matte} castShadow receiveShadow /></group>)}
      </group>
      <mesh geometry={made.post} material={matte} position={[-8, 0, -1.5]} scale={0.8} castShadow />
      {made.stages.map((g, i) => <group key={i} ref={(el) => { stages.current[i] = el }} position={[STAGE_X[i], 0, 7]}><mesh geometry={g} material={matte} castShadow receiveShadow /></group>)}
    </>
  )
}
