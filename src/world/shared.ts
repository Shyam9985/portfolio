import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, MeshLambertMaterial } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { at, type Beat } from '../journey/beats'

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const range = (x: number, a: number, b: number) => clamp01((x - a) / (b - a))
export const smooth = (t: number) => t * t * (3 - 2 * t)
export const rad = (deg: number) => (deg * Math.PI) / 180

/* Repeatable "random" numbers: the world is the same on every visit. */
export const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

/* Eased progress 0..1 around a beat; the offsets are parts of a beat. */
export const around = (now: number, b: Beat, from: number, to: number) => smooth(range(now, at(b) + from, at(b) + to))

/* Midnight and Amber. blue is the accent (amber), sky the second accent (soft blue). */
export const C = {
  paper: '#0e1525', plinth: '#1d2a4a', panel: '#131d36', card: '#2c3c69', white: '#f4f1ea', mist: '#b6c2dd', steel: '#7485b0', slate: '#52649a', graphite: '#3b4d80',
  blue: '#ffb224', sky: '#5b8cff', red: '#f0573d',
}

/* A soft round light, used for the glow behind and under things */
let glow: CanvasTexture | undefined
export const glowMap = () => {
  if (glow) return glow
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const g = canvas.getContext('2d')!
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (let i = 0; i <= 10; i++) r.addColorStop(i / 10, `rgba(255,255,255,${(Math.pow(1 - i / 10, 2.2) * 0.9).toFixed(3)})`)
  g.fillStyle = r
  g.fillRect(0, 0, 256, 256)
  return (glow = new CanvasTexture(canvas))
}

/* One colour for a whole piece, so pieces can be merged into a single mesh. */
export function paint(geometry: BufferGeometry, hex: string) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry
  const c = new Color(hex)
  const n = g.attributes.position.count
  const a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
  g.setAttribute('color', new BufferAttribute(a, 3))
  g.deleteAttribute('uv')
  return g
}
export const merge = (parts: BufferGeometry[]) => mergeGeometries(parts)!

/* A painted box standing on y: width, height, depth, then the middle of its foot. */
export const box = (hex: string, w: number, h: number, d: number, x = 0, y = 0, z = 0) => paint(new BoxGeometry(w, h, d).translate(x, y + h / 2, z), hex)
/* A database: three drums */
export const drum = (body: string, band: string, r: number, x: number, y: number, z: number, h = 1.5) =>
  [0, 1, 2].flatMap((i) => [paint(new CylinderGeometry(r, r, h, 40).translate(x, y + h / 2 + i * (h + 0.22), z), body), paint(new CylinderGeometry(r * 0.93, r * 0.93, 0.22, 40).translate(x, y + h + 0.11 + i * (h + 0.22), z), band)])

export const matte = new MeshLambertMaterial({ vertexColors: true })
export const block = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new BoxGeometry(w, h, d).translate(x, y + h / 2, z)
