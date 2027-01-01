import { BEATS, LAST, type Beat } from '../journey/beats'
import { journey } from '../journey/journey'
import { PLACE, type Place } from './plan'
import { clamp01, lerp, smooth } from './shared'

/* Where the camera is at each beat: azimuth, elevation and distance around the point it looks at. */
export type Pose = { az: number; el: number; dist: number; x: number; y: number; z: number; shift: number; slide: number }
const near = (place: Place, az: number, el: number, dist: number, y: number, shift: number, dx = 0, dz = 0, slide = 0): Pose => ({ az, el, dist, x: PLACE[place][0] + dx, y, z: PLACE[place][1] + dz, shift, slide })
/* On wide screens the text lies across the top or the bottom, so the scene moves the other way (share of the height). */
const LOW = 0.2
const HIGH = -0.17

const POSES: Record<Beat, Pose> = {
  'home': near('stack', 33, 17, 62, 9.6, -0.03, 0, 0, 0.2),
  'about': near('stack', 38, 18, 49, 8, 0.19),
  'ui': near('stack', 44, 30, 46, 15, 0.12),
  'api': near('stack', 38, 25, 44, 11.5, LOW),
  'data': near('stack', 32, 20, 54, 8.5, LOW),
  'ops': near('stack', 26, 17, 62, 9, 0.18),
  'experience': { az: 20, el: 35, dist: 190, x: 92, y: 0, z: 22, shift: 0.02, slide: 0 },
  'lps': near('lps', 20, 23, 46, 2.5, HIGH),
  'lps-ledger': near('lps', -16, 31, 35, 1, HIGH, -2, 8),
  'parishkaram': near('parishkaram', 16, 13, 52, 5.2, HIGH, 0, 2),
  'registry': near('registry', -16, 30, 46, 0.5, HIGH, 0, 1),
  'temples': near('temples', 18, 14, 60, 7.4, HIGH),
  'investors': near('investors', -12, 14, 46, 4, HIGH),
  'sgss': near('sgss', 20, 15, 54, 6.4, HIGH),
  'products': { az: 8, el: 24, dist: 104, x: 92, y: 2, z: 84, shift: 0.03, slide: 0 },
  'yaap': near('yaap', 10, 11, 46, 4.6, HIGH),
  'yaap-open': near('yaap', -14, 11, 44, 4.6, HIGH, 2),
  'milk': near('milk', 14, 9, 47, 6.4, HIGH),
  'kala': near('kala', -12, 9, 47, 6.4, HIGH),
  'contact': { az: 30, el: 32, dist: 168, x: 82, y: 0, z: 42, shift: 0.17, slide: 0 },
}
const list = BEATS.map((b) => POSES[b])
/* A project stands in the open space above its text, however tall the text is on this screen. */
const fitted = list.map((p) => ({ ...p }))
const fit = (i: number) => {
  const low = journey.low[i]
  const p = Object.assign(fitted[i], list[i])
  if (low) {
    const open = Math.max(0.24, 1 - low - Math.max(0, journey.top - 0.05))
    p.shift = Math.max(-0.38, journey.top / 2 - 0.016 - low / 2)
    p.dist *= Math.min(2.4, Math.max(1, 0.65 / open))
  }
  return p
}
const KEYS = ['az', 'el', 'dist', 'x', 'y', 'z', 'shift', 'slide'] as const

/* Between two places the camera rises a little, so it passes over the models and not through them. */
const travel = (a: Pose, b: Pose, t: number, out: Pose) => {
  for (const k of KEYS) out[k] = lerp(a[k], b[k], t)
  const far = Math.min(1, Math.hypot(b.x - a.x, b.z - a.z) / 90)
  const arc = Math.sin(Math.PI * t) * far
  out.dist += arc * 40
  out.el += arc * 16
  return out
}

/* It lingers at each beat, where there is text to read. */
export function poseOn(now: number, out: Pose) {
  const i = Math.min(LAST - 1, Math.floor(now))
  const f = clamp01(now - i)
  return travel(fit(i), fit(i + 1), lerp(f, smooth(f), 0.75), out)
}
export const poseInFlight = (from: Pose, to: number, t: number, out: Pose) => travel(from, fit(to), t, out)
