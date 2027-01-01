import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, Color, Group, InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, SphereGeometry, TorusGeometry, type Mesh } from 'three'
import { journey } from '../journey/journey'
import { PLACE, type Place } from './plan'
import Spot from './Spot'
import { around, box, C, clamp01, drum, hash, lerp, matte, merge, paint, smooth } from './shared'

const Station = ({ place, size = [29, 22], dz = 0, children }: { place: Place; size?: [number, number]; dz?: number; children: ReactNode }) => (
  <Spot place={place}>
    <mesh position={[0, 0.25, dz]} receiveShadow castShadow><boxGeometry args={[size[0], 0.5, size[1]]} /><meshLambertMaterial color={C.plinth} /></mesh>
    <group position-y={0.5}>{children}</group>
  </Spot>
)
const Solid = ({ make }: { make: () => ReturnType<typeof merge> }) => {
  const g = useMemo(make, [make])
  return <mesh geometry={g} material={matte} castShadow receiveShadow />
}
const lambert = () => new MeshLambertMaterial()
const unit = new BoxGeometry(1, 1, 1)

/* A request passes the checks, reaches one port, one of five apps, then the database. */
const gate = (x: number, c: string) => [box(c, 0.6, 5, 0.6, x, 0, -2.6), box(c, 0.6, 5, 0.6, x, 0, 2.6), box(c, 0.6, 0.6, 5.8, x, 5, 0)]
const APPS = [-5.2, -2.6, 0, 2.6, 5.2]
const lpsShape = () => merge([
  ...gate(-10.5, C.steel), ...gate(-6.5, C.graphite), ...gate(-2.5, C.blue),
  box(C.card, 14, 0.08, 1.6, -6, 0, 0),
  box(C.graphite, 0.7, 3.2, 12.6, 1, 0, 0), box(C.white, 0.74, 1.2, 1.6, 1, 0.1, 0),
  ...APPS.flatMap((z, i) => [box(i === 2 ? C.blue : C.mist, 2.8, 3.4, 1.9, 4.6, 0, z), box(i === 2 ? C.white : C.slate, 0.1, 0.25, 1.1, 6.05, 2.5, z), box(C.steel, 3, 0.12, 0.16, 7.4, 0.1, z * 0.75)]),
  ...drum(C.mist, C.blue, 2.5, 11, 0, 0),
])
const BLOCKS = 6, WRONG = 3
function Lps() {
  const requests = useRef<InstancedMesh>(null)
  const ledger = useRef<(Group | null)[]>([])
  const o = useMemo(() => new Object3D(), [])
  const cube = useMemo(() => paint(new BoxGeometry(0.8, 0.8, 0.8), C.blue), [])
  const blocks = useMemo(() => Array.from({ length: BLOCKS }, (_, i) => merge([
    box(i === WRONG ? C.red : C.graphite, 2.6, 2.6, 2.6), ...[0, 1, 2].map((k) => box(k ? C.steel : C.white, k ? 1.7 : 1.2, 0.2, 0.06, 0, 1.9 - k * 0.55, 1.32)),
    ...(i < BLOCKS - 1 && i !== WRONG && i !== WRONG - 1 ? [box(C.blue, 1.7, 0.4, 0.4, 2.1, 1.1, 0)] : []),
  ])), [])
  useFrame(() => {
    for (let i = 0; i < 5; i++) {
      const t = (journey.now * 1.4 + i / 5) % 1
      o.position.set(lerp(-13.5, 8.2, t), 0.6, t > 0.68 ? 0 : 0)
      o.scale.setScalar(Math.min(1, t * 8, (1 - t) * 8))
      o.updateMatrix()
      requests.current!.setMatrixAt(i, o.matrix)
    }
    requests.current!.instanceMatrix.needsUpdate = true
    ledger.current.forEach((g, i) => {
      const t = around(journey.now, 'lps-ledger', -0.85 + i * 0.07, -0.5 + i * 0.07)
      const broken = i === WRONG ? around(journey.now, 'lps-ledger', -0.3, -0.05) : 0
      g!.visible = t > 0.001
      g!.scale.setScalar(Math.max(0.001, t))
      g!.position.set(-12.6 + i * 4.2, broken * 1.5, 11)
      g!.rotation.y = broken * 0.5
    })
  })
  return (
    <Station place="lps" size={[32, 29]} dz={3}>
      <Solid make={lpsShape} />
      <instancedMesh ref={requests} args={[cube, matte, 5]} frustumCulled={false} castShadow />
      {blocks.map((g, i) => <group key={i} ref={(el) => { ledger.current[i] = el }}><mesh geometry={g} material={matte} castShadow receiveShadow /></group>)}
    </Station>
  )
}

/* A dashboard on a wall, and the two load times on the floor in front of it. */
const wallShape = () => merge([
  box(C.graphite, 22, 12.4, 0.8, 0, 0.6, -4), box(C.panel, 21, 11.4, 0.1, 0, 1.1, -3.58), box(C.graphite, 9, 0.6, 3, 0, 0, -4),
  box(C.card, 21, 1, 0.06, 0, 11.5, -3.5), box(C.blue, 3, 0.4, 0.06, -8.6, 11.8, -3.44),
  ...[0, 1, 2, 3].flatMap((i) => [box(i === 3 ? C.blue : C.card, 4.6, 2.2, 0.1, -7.8 + i * 5.2, 8.7, -3.5), box(i === 3 ? C.paper : C.white, 1.9, 0.6, 0.06, -8.7 + i * 5.2, 9.7, -3.42), box(i === 3 ? C.paper : C.steel, 2.8, 0.22, 0.06, -8.3 + i * 5.2, 9.15, -3.42)]),
  box(C.steel, 12.4, 0.08, 0.1, -3.9, 2, -3.5),
  paint(new TorusGeometry(1.9, 0.55, 10, 40).translate(6.8, 4.9, -3.4), C.card), paint(new TorusGeometry(1.9, 0.58, 10, 40, Math.PI * 1.25).rotateZ(Math.PI / 2).translate(6.8, 4.9, -3.38), C.blue),
  box(C.steel, 18.4, 0.9, 1.6, 0, 0, 7.2),
])
function Parishkaram() {
  const bars = useRef<(Mesh | null)[]>([])
  const now5 = useRef<Mesh>(null)
  useFrame(() => {
    bars.current.forEach((b, i) => {
      const h = 0.05 + around(journey.now, 'parishkaram', -0.8 + i * 0.03, -0.3 + i * 0.03) * (1.2 + hash(i + 11) * 4.2)
      b!.scale.y = h
      b!.position.y = 2.1 + h / 2
    })
    const w = lerp(18.4, 18.4 / 6, around(journey.now, 'parishkaram', -0.4, -0.03))
    now5.current!.scale.x = w
    now5.current!.position.x = -9.2 + w / 2
  })
  return (
    <Station place="parishkaram" dz={2.5} size={[29, 23]}>
      <Solid make={wallShape} />
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} ref={(el) => { bars.current[i] = el }} position={[-9.3 + i * 1.2, 2, -3.4]}><boxGeometry args={[0.72, 1, 0.3]} /><meshLambertMaterial color={i === 7 ? C.blue : C.sky} /></mesh>)}
      <mesh ref={now5} position={[0, 0.45, 10.2]} castShadow><boxGeometry args={[1, 0.9, 1.6]} /><meshLambertMaterial color={C.blue} /></mesh>
    </Station>
  )
}

/* Tickets move from Created to Resolved. */
const LANES = [-9.6, -3.2, 3.2, 9.6]
const lanesShape = () => merge(LANES.flatMap((x, i) => [box(C.card, 5.6, 0.3, 14.4, x, 0, -0.4), box(i === 3 ? C.blue : C.graphite, 5.6, 0.5, 0.7, x, 0, 7.2)]))
const tickets = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1]]
function Registry() {
  const cards = useRef<(Group | null)[]>([])
  const made = useMemo(() => ({
    card: merge([box(C.white, 4.4, 0.5, 2.5), box(C.slate, 2.2, 0.06, 0.28, -0.8, 0.5, -0.6), box(C.steel, 3.2, 0.06, 0.2, -0.3, 0.5, 0), box(C.steel, 2.6, 0.06, 0.2, -0.6, 0.5, 0.5)]),
    done: merge([box(C.blue, 4.4, 0.5, 2.5), box(C.paper, 2.2, 0.06, 0.28, -0.8, 0.5, -0.6), box('#a8690a', 3.2, 0.06, 0.2, -0.3, 0.5, 0), box('#a8690a', 2.6, 0.06, 0.2, -0.6, 0.5, 0.5)]),
  }), [])
  useFrame(() => {
    // on the way in, one ticket of each column moves one column on
    tickets.forEach(([c, r], i) => {
      const moves = r === (c === 0 ? 3 : 2) && c < 3
      const t = moves ? around(journey.now, 'registry', -0.75 + (2 - c) * 0.2, -0.4 + (2 - c) * 0.2) : 0
      const toRow = c === 2 ? 2 : c === 1 ? 2 : 2
      const g = cards.current[i]!
      g.position.set(lerp(LANES[c], LANES[Math.min(3, c + 1)], t), 0.3 + Math.sin(Math.PI * t) * 3, -5.8 + lerp(r, toRow, t) * 3.2)
      g.children[0].visible = !(c === 3 || (c === 2 && moves && t > 0.5))
      g.children[1].visible = !g.children[0].visible
    })
  })
  return (
    <Station place="registry">
      <Solid make={lanesShape} />
      {tickets.map((_, i) => <group key={i} ref={(el) => { cards.current[i] = el }}><mesh geometry={made.card} material={matte} castShadow receiveShadow /><mesh geometry={made.done} material={matte} castShadow receiveShadow /></group>)}
    </Station>
  )
}

/* One block for each of the 1,788 temples on the sanctioned list. They turn blue as the list is checked. */
const TEMPLES = 1788, ACROSS = 50
function Temples() {
  const ref = useRef<InstancedMesh>(null)
  const shown = useRef(-1)
  const made = useMemo(() => ({ m: lambert(), o: new Object3D(), c: new Color(), from: new Color(C.graphite), to: [new Color(C.sky), new Color('#3f68d0'), new Color('#86a9ff'), new Color(C.blue)] }), [])
  const paintAll = (p: number) => {
    const { o, c } = made
    for (let i = 0; i < TEMPLES; i++) {
      const x = i % ACROSS, z = Math.floor(i / ACROSS)
      const t = smooth(clamp01(p * 1.5 - (x / ACROSS) * 0.45 - hash(i) * 0.05))
      const hill = 0.5 + 0.5 * Math.sin(x * 0.21 + 1) * Math.cos(z * 0.24 + 0.4)
      const h = 0.35 + hill * 2.7 + hash(i + 0.5) * 0.7 + Math.sin(Math.PI * t) * 0.9
      o.position.set((x - (ACROSS - 1) / 2) * 0.52, h / 2, (z - 17.5) * 0.52)
      o.scale.set(0.4, h, 0.4)
      o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
      ref.current!.setColorAt(i, c.copy(made.from).lerp(made.to[hash(i + 0.7) > 0.94 ? 3 : Math.floor(hash(i + 0.7) * 3.19)], t))
    }
    ref.current!.instanceMatrix.needsUpdate = true
    ref.current!.instanceColor!.needsUpdate = true
  }
  useLayoutEffect(() => { paintAll(0) }, [])   // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(() => {
    const p = around(journey.now, 'temples', -0.8, -0.05)
    if (p === shown.current) return
    shown.current = p
    paintAll(p)
  })
  return <Station place="temples"><instancedMesh ref={ref} args={[unit, made.m, TEMPLES]} frustumCulled={false} castShadow receiveShadow /></Station>
}

/* Queries and rows cross from one database to the other, through a check. */
const dbShape = () => merge([
  ...drum(C.steel, C.slate, 3.3, -8.5, 0, 0, 2.3), ...drum(C.white, C.blue, 3.3, 8.5, 0, 0, 2.3),
  box(C.graphite, 0.8, 7.4, 0.8, 0, 0, -2.6), box(C.graphite, 0.8, 7.4, 0.8, 0, 0, 2.6), box(C.graphite, 0.8, 0.8, 6, 0, 7.4, 0),
  box(C.card, 9, 0.1, 2, 0, 0, 0),
])
const ROWS = 9
function Investors() {
  const ref = useRef<InstancedMesh>(null)
  const made = useMemo(() => ({ m: lambert(), o: new Object3D(), old: new Color(C.slate), fresh: new Color(C.blue) }), [])
  const set = () => {
    for (let i = 0; i < ROWS; i++) {
      const t = (journey.now * 1.1 + i / ROWS) % 1
      made.o.position.set(lerp(-5, 5, t), 3.4 + Math.sin(Math.PI * t) * 2, 0)
      made.o.scale.setScalar(Math.max(0.001, Math.min(1, t * 9, (1 - t) * 9)))
      made.o.updateMatrix()
      ref.current!.setMatrixAt(i, made.o.matrix)
      ref.current!.setColorAt(i, t > 0.5 ? made.fresh : made.old)
    }
    ref.current!.instanceMatrix.needsUpdate = true
    ref.current!.instanceColor!.needsUpdate = true
  }
  useLayoutEffect(set, [])   // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(set)
  const card = useMemo(() => new BoxGeometry(0.85, 0.3, 2.6), [])
  return <Station place="investors"><Solid make={dbShape} /><instancedMesh ref={ref} args={[card, made.m, ROWS]} frustumCulled={false} castShadow /></Station>
}

/* Business support, middleware and set-top box, with the network mast behind; report sheets for SGSS. */
const networkShape = () => merge([
  box(C.mist, 6, 3.8, 4.4, -9.5, 0, 3), ...[0, 1, 2].map((i) => box(i ? C.steel : C.blue, 4.2, 0.35, 0.1, -9.5, 2.9 - i * 0.8, 5.23)),
  box(C.blue, 5, 3.8, 4.4, -1.5, 0, 3), ...[0, 1, 2].map((i) => box(C.white, 1, 1, 0.1, -3 + i * 1.5, 1.4, 5.23)),
  box(C.graphite, 7, 1.5, 4.4, 7, 0, 3), box(C.sky, 1.4, 0.3, 0.1, 9, 0.6, 5.23), box(C.steel, 2.6, 0.2, 0.1, 5.6, 0.65, 5.23),
  box(C.steel, 3, 0.25, 0.25, -5.3, 1.2, 3), box(C.steel, 3, 0.25, 0.25, 2.4, 0.7, 3),
  ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => box(C.slate, 0.24, 13.4, 0.24).rotateZ(x * 0.06).rotateX(-z * 0.06).translate(1 + x, 0, -5 + z)),
  ...[0, 1, 2, 3, 4, 5].map((i) => box(C.slate, 2.5 - i * 0.28, 0.16, 2.5 - i * 0.28, 1, 1.5 + i * 2.1, -5)),
  ...[[8.5, 1.2], [11, 0.9]].map(([y, r]) => paint(new SphereGeometry(r, 20, 8, 0, 7, 0, 1.05).translate(0, -r * 0.3, 0).rotateX(Math.PI / 2).translate(1, y, -3.9), C.white)),
  box(C.blue, 0.16, 2, 0.16, 1, 13, -5),
  ...[0, 1, 2].flatMap((i) => [box(C.mist, 3.4, 4.6, 0.14, 7.6 + i * 1.5, 0, -6.5 + i * 1.5), ...[0, 1, 2, 3].map((k) => box(k ? C.steel : C.blue, k ? 2.4 : 1.6, 0.2, 0.06, 7.6 + i * 1.5 - (k ? 0 : 0.4), 3.7 - k * 0.8, -6.4 + i * 1.5))]),
])
const Networks = () => <Station place="networks"><Solid make={networkShape} /></Station>

/* ---- the route on the floor: blue up to where the visitor is ---- */
const PATH: Place[] = ['stack', 'lps', 'parishkaram', 'registry', 'temples', 'investors', 'networks', 'yaap', 'milk', 'kala']
const STEPS = [0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 4, 5, 6, 6, 7, 7, 8, 9, 9]   // the leg reached at each beat
function Route() {
  const legs = useRef<(Mesh | null)[]>([])
  const made = useMemo(() => ({ off: new MeshBasicMaterial({ color: '#2a3a66' }), on: new MeshBasicMaterial({ color: C.blue }) }), [])
  useFrame(() => {
    const i = Math.floor(journey.now)
    const reached = lerp(STEPS[i], STEPS[Math.min(STEPS.length - 1, i + 1)], journey.now - i)
    legs.current.forEach((m, k) => {
      const t = clamp01(reached - k)
      const a = PLACE[PATH[k]], b = PLACE[PATH[k + 1]]
      m!.visible = t > 0
      m!.position.set(lerp(a[0], b[0], t / 2), 0.05, lerp(a[1], b[1], t / 2))
      m!.scale.set(Math.abs(b[0] - a[0]) * t + 0.5, 0.06, Math.abs(b[1] - a[1]) * t + 0.5)
    })
  })
  return PATH.slice(1).map((p, k) => {
    const a = PLACE[PATH[k]], b = PLACE[p]
    return (
      <group key={p}>
        <mesh geometry={unit} material={made.off} position={[(a[0] + b[0]) / 2, 0.03, (a[1] + b[1]) / 2]} scale={[Math.abs(b[0] - a[0]) + 0.5, 0.04, Math.abs(b[1] - a[1]) + 0.5]} />
        <mesh ref={(el) => { legs.current[k] = el }} geometry={unit} material={made.on} />
      </group>
    )
  })
}

export default function Work() {
  return <><Route /><Lps /><Parishkaram /><Registry /><Temples /><Investors /><Networks /></>
}
