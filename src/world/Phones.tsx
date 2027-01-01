import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, Group, LinearFilter, MeshBasicMaterial, SRGBColorSpace } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { journey } from '../journey/journey'
import Spot from './Spot'
import { around, block, hash, lerp, matte, merge, paint } from './shared'

const FONT = '"Instrument Sans Variable", system-ui, sans-serif'
const texture = (w: number, h: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  t.minFilter = LinearFilter
  t.generateMipmaps = false
  return { t, ctx: canvas.getContext('2d')! }
}
const MESSAGE = 'Meet at the station at 6'

/* YaapZone's own dark colours (mobile/src/theme/palette.js) */
type Mark = '' | 'sent' | 'delivered' | 'seen'
function chat(g: CanvasRenderingContext2D, mine: boolean, arrived: boolean, mark: Mark) {
  const W = 360, H = 740
  g.fillStyle = '#0B141A'; g.fillRect(0, 0, W, H)
  g.fillStyle = '#202C33'; g.fillRect(0, 0, W, 92)
  g.fillStyle = '#00A884'; g.beginPath(); g.arc(50, 50, 24, 0, 7); g.fill()
  g.fillStyle = '#fff'; for (const x of [41, 50, 59]) { g.beginPath(); g.arc(x, 50, 3.4, 0, 7); g.fill() }
  g.textBaseline = 'middle'
  g.fillStyle = '#E9EDEF'; g.font = `600 25px ${FONT}`; g.fillText('Cousins', 88, 41)
  g.fillStyle = '#8696A0'; g.font = `17px ${FONT}`; g.fillText('3 members', 88, 67)
  let y = 120
  const bubble = (text: string, own: boolean, lines: string[], ticks: Mark = '') => {
    g.font = `21px ${FONT}`
    const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 36 + (ticks ? 26 : 0)
    const h = 26 + lines.length * 28
    const x = own ? W - w - 18 : 18
    g.fillStyle = own ? '#005C4B' : '#202C33'
    g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill()
    g.fillStyle = '#E9EDEF'
    lines.forEach((l, i) => g.fillText(l, x + 18, y + 27 + i * 28))
    if (ticks) {
      g.strokeStyle = ticks === 'seen' ? '#53BDEB' : '#a9bab2'; g.lineWidth = 2.6
      for (const d of ticks === 'sent' ? [0] : [0, 7]) { g.beginPath(); g.moveTo(x + w - 34 + d, y + h - 16); g.lineTo(x + w - 29 + d, y + h - 11); g.lineTo(x + w - 19 + d, y + h - 23); g.stroke() }
    }
    y += h + 14
    return text
  }
  bubble('a', !mine, ['Who is coming', 'on Sunday?'])
  bubble('b', mine, ['I am!'])
  bubble('c', false, ['Me too'])
  if (arrived) bubble('d', mine, ['Meet at the', 'station at 6'], mark)
  g.fillStyle = '#202C33'; g.beginPath(); g.roundRect(18, H - 76, W - 100, 54, 27); g.fill()
  g.fillStyle = mine && !arrived ? '#E9EDEF' : '#8696A0'; g.font = `20px ${FONT}`
  g.fillText(mine && !arrived ? MESSAGE : 'Message', 42, H - 48)
  g.fillStyle = '#00A884'; g.beginPath(); g.arc(W - 46, H - 49, 27, 0, 7); g.fill()
}

function card(g: CanvasRenderingContext2D, locked: boolean) {
  const W = 420, H = 240
  g.fillStyle = locked ? '#ffb224' : '#00795f'; g.fillRect(0, 0, W, H)
  g.textAlign = 'center'; g.textBaseline = 'middle'
  if (!locked) {
    g.fillStyle = '#fff'; g.font = `600 48px ${FONT}`
    g.fillText('Meet at the', W / 2, 90); g.fillText('station at 6', W / 2, 150)
    return
  }
  g.strokeStyle = '#0e1525'; g.lineWidth = 15
  g.beginPath(); g.arc(W / 2, 92, 34, Math.PI, 0); g.lineTo(W / 2 + 34, 118); g.moveTo(W / 2 - 34, 92); g.lineTo(W / 2 - 34, 118); g.stroke()
  g.fillStyle = '#0e1525'; g.beginPath(); g.roundRect(W / 2 - 58, 110, 116, 86, 14); g.fill()
  g.fillStyle = '#ffb224'; g.beginPath(); g.arc(W / 2, 148, 11, 0, 7); g.fill(); g.fillRect(W / 2 - 5, 150, 10, 24)
}

/* what the server sees */
function scrambled(g: CanvasRenderingContext2D) {
  const W = 300, H = 440, letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz0123456789+/'
  g.fillStyle = '#0a1020'; g.fillRect(0, 0, W, H)
  g.font = '24px ui-monospace, Consolas, monospace'; g.textBaseline = 'middle'
  for (let r = 0; r < 12; r++) {
    let s = ''
    for (let k = 0; k < 17; k++) s += letters[Math.floor(hash(r * 31 + k) * letters.length)]
    g.fillStyle = r === 5 || r === 6 ? '#ffb224' : '#7485b0'
    g.fillText(s, 26, 34 + r * 34)
  }
}

const SENDER = -10.5
const MEMBERS = [7, 13.4]
const body = new RoundedBoxGeometry(5.5, 10.9, 0.7, 3, 0.34)

export default function Phones() {
  const cards = useRef<(Group | null)[]>([])
  const bits = useRef<(Group | null)[]>([])
  const drawn = useRef('')
  const made = useMemo(() => {
    const sender = texture(360, 740), member = texture(360, 740), open = texture(420, 240), shut = texture(420, 240), server = texture(300, 440)
    const basic = (t: CanvasTexture) => new MeshBasicMaterial({ map: t })
    return {
      sender, member, open, shut, server,
      m: { sender: basic(sender.t), member: basic(member.t), open: basic(open.t), shut: basic(shut.t), server: basic(server.t) },
      shell: paint(body.clone(), '#4a5d96'),
      base: merge([paint(block(34, 0.5, 11, 1.5, 0, 0), '#1d2a4a'), ...[SENDER, ...MEMBERS].map((x) => paint(block(6.4, 0.6, 2.4, x, 0.5, 0), '#2c3c69')), paint(block(7, 0.6, 4, -1.8, 0.5, -1.5), '#2c3c69')]),
      rack: merge([paint(block(5.6, 9, 3, -1.8, 1.1, -1.5), '#4a5d96'), ...[0, 1, 2, 3].map((i) => paint(block(4.9, 0.1, 0.1, -1.8, 1.5 + i * 0.28, 0.02), '#5b8cff'))]),
      edge: paint(new RoundedBoxGeometry(3.5, 2.05, 0.3, 2, 0.12), '#1d2a4a'),
      chip: paint(block(0.95, 0.5, 0.25), '#5b8cff'),
    }
  }, [])

  useEffect(() => {
    const all = () => { card(made.open.ctx, false); card(made.shut.ctx, true); scrambled(made.server.ctx); made.open.t.needsUpdate = made.shut.t.needsUpdate = made.server.t.needsUpdate = true; drawn.current = '' }
    all()
    document.fonts?.ready.then(all)
  }, [made])

  useFrame(() => {
    const now = journey.now
    const t = (b: 'yaap' | 'yaap-open', from: number, to: number) => around(now, b, from, to)
    const out = t('yaap', -0.75, -0.5)            // leaves the phone
    const lock = t('yaap', -0.55, -0.35)          // turns over, locked
    const store = t('yaap', -0.35, -0.08)         // to the server
    const snap = t('yaap', -0.12, 0)              // receipts click on
    const push = t('yaap-open', -0.8, -0.45)      // one copy per member
    const unlock = t('yaap-open', -0.45, -0.2)
    const into = t('yaap-open', -0.2, -0.02)

    const mark: Mark = into > 0.9 ? 'seen' : push > 0.9 ? 'delivered' : store > 0.9 ? 'sent' : ''
    const state = `${out > 0.05}${into > 0.6}${mark}`
    if (state !== drawn.current) {
      drawn.current = state
      chat(made.sender.ctx, true, out > 0.05, mark)
      chat(made.member.ctx, false, into > 0.6, '')
      made.sender.t.needsUpdate = made.member.t.needsUpdate = true
    }
    cards.current.forEach((c, i) => {
      if (!c) return
      const size = out * (1 - into)
      c.visible = size > 0.01 && (i === 0 || push > 0)
      c.scale.setScalar(Math.max(0.001, size))
      const hop = Math.sin(Math.PI * store) * 2.5 + Math.sin(Math.PI * push) * (3 + i)
      c.position.set(
        lerp(lerp(SENDER + out * 1.2, -1.8, store), MEMBERS[i], push),
        lerp(lerp(3.4 + out * 3, 6.6, store), 6.2 - into * 1.4, push) + hop,
        lerp(lerp(0.5 + out * 2.8, 1.9, store), 2.6 - into * 1.9, push))
      c.rotation.y = Math.PI * (lock + unlock)
    })
    bits.current.forEach((b, i) => {
      if (!b) return
      const t = snap * (1 - around(now, 'yaap-open', -0.9, -0.75))
      b.visible = t > 0.01
      b.position.set(-3.1 + i * 1.3, lerp(1.5, 5.1, snap), lerp(6, 1.95, snap))
      b.scale.setScalar(Math.max(0.001, t))
    })
  })

  return (
    <Spot place="yaap"><group position-y={0.1} scale={0.72}>
      <mesh geometry={made.base} material={matte} castShadow receiveShadow />
      <mesh geometry={made.rack} material={matte} castShadow />
      <mesh material={made.m.server} position={[-1.8, 6.5, 0.03]}><planeGeometry args={[4.5, 6.6]} /></mesh>
      {[SENDER, ...MEMBERS].map((x, i) => (
        <group key={x} position={[x, 6.5, 0]}>
          <mesh geometry={made.shell} material={matte} castShadow />
          <mesh material={i ? made.m.member : made.m.sender} position={[0, 0, 0.37]}><planeGeometry args={[4.95, 10.17]} /></mesh>
        </group>
      ))}
      {MEMBERS.map((x, i) => (
        <group key={x} ref={(el) => { cards.current[i] = el }}>
          <mesh geometry={made.edge} material={matte} castShadow />
          <mesh material={made.m.open} position-z={0.16}><planeGeometry args={[3.25, 1.82]} /></mesh>
          <mesh material={made.m.shut} position-z={-0.16} rotation-y={Math.PI}><planeGeometry args={[3.25, 1.82]} /></mesh>
        </group>
      ))}
      {[0, 1, 2].map((i) => <group key={i} ref={(el) => { bits.current[i] = el }}><mesh geometry={made.chip} material={matte} /></group>)}
    </group></Spot>
  )
}

