import { useSyncExternalStore } from 'react'
import { at, BEATS, LAST, stopOf, type Beat } from './beats'

/*
 * Scroll position -> a number on the timeline. Kept outside React: the 3D world reads it every frame,
 * and React only hears about it when the nearest beat changes.
 */
export const journey = {
  goal: 0,          // where the scroll position says we are
  now: 0,           // where the world is; it follows goal smoothly (world/Rig.tsx)
  active: 0,        // nearest beat, for the text and navigation
  calm: false,      // reduced motion: jump instead of gliding
  low: [] as number[],   // share of the height that text along the bottom covers, for each beat
  flight: null as null | { to: number; t: number },   // a navigation click: straight there, over the town
}

/* On wide screens the text is pinned in place and changes as the world moves; only the scene travels. */
let pinned = false
let sections: HTMLElement[] = []
let shown = -1
function show() {
  // on a flight the words wait until the camera is nearly there
  const f = journey.flight
  const i = f ? (f.t > 0.8 ? f.to : -1) : journey.active
  if (i === shown || !sections.length) return
  shown = i
  sections.forEach((el, k) => el.toggleAttribute('data-on', k === i))
}

/* The same rule as the "wide" variant in index.css: text beside the scene. Otherwise the scene sits on top. */
export const WIDE = '(min-width: 64rem), ((min-width: 40rem) and (min-aspect-ratio: 7/5))'
export const isWide = () => window.matchMedia(WIDE).matches
export const SCENE_SHARE = 0.46      // height of the scene on phones, as --scene in index.css

let centers: number[] = []
let blocks: { top: number; height: number; textTop: number; textHeight: number }[] = []
const listeners = new Set<() => void>()
let wake: () => void = () => {}

/* The world asks to be woken when something changes; it sleeps (draws nothing) while nothing moves. */
export const onWake = (fn: () => void) => { wake = fn; return () => { wake = () => {} } }
export const wakeWorld = () => wake()

const viewHeight = () => window.innerHeight
const readingLine = () => viewHeight() * (isWide() ? 0.5 : (1 + SCENE_SHARE) / 2)

export function measure() {
  const y = window.scrollY
  const found = BEATS.map((b) => document.querySelector<HTMLElement>(`[data-beat="${b}"]`))
  if (found.some((el) => !el)) return
  sections = found as HTMLElement[]
  pinned = isWide() && !!sections[0].closest('.pinned')
  shown = -1
  blocks = found.map((el) => {
    const r = el!.getBoundingClientRect()
    const text = el!.firstElementChild!.getBoundingClientRect()
    return { top: r.top + y, height: r.height, textTop: text.top + y, textHeight: text.height }
  })
  journey.low = blocks.map((b, i) => (pinned && sections[i].matches('.work, .own') ? b.textHeight / viewHeight() : 0))
  centers = blocks.map((b) => b.top + b.height / 2)
  // the very top and the very bottom of the page always reach the first and last beat
  const line = readingLine()
  const end = document.documentElement.scrollHeight - viewHeight() + line
  centers[0] = Math.max(centers[0], line)
  centers[LAST] = Math.min(centers[LAST], end - 1)
  read()
}

export function read() {
  if (!centers.length) return
  const line = window.scrollY + readingLine()
  let i = 0
  while (i < LAST && line >= centers[i + 1]) i++
  const next = Math.min(i + 1, LAST)
  const f = next === i ? 0 : Math.min(1, Math.max(0, (line - centers[i]) / (centers[next] - centers[i])))
  journey.goal = i + f
  const active = Math.round(journey.goal)
  if (active !== journey.active) {
    journey.active = active
    listeners.forEach((l) => l())
  }
  show()
  wake()
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const useActiveBeat = () => useSyncExternalStore(subscribe, () => journey.active)
export const useActiveStop = () => useSyncExternalStore(subscribe, () => stopOf(journey.active))

/* Start listening. Returns the cleanup. */
export function startJourney() {
  let queued = false
  // keyboard focus on a link whose text is not showing takes the reader to it
  const onFocus = (e: FocusEvent) => {
    const el = (e.target as HTMLElement).closest?.<HTMLElement>('[data-beat]')
    if (pinned && el && !journey.flight && !el.hasAttribute('data-on')) flyTo(el.dataset.beat as Beat)
  }
  document.addEventListener('focusin', onFocus)
  const onScroll = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => { queued = false; read() })
  }
  measure()
  const ro = new ResizeObserver(() => measure())
  ro.observe(document.body)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', measure)
  return () => {
    ro.disconnect()
    document.removeEventListener('focusin', onFocus)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', measure)
    cancelFlight()
  }
}

let frame = 0
const interrupts = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const

export function cancelFlight() {
  cancelAnimationFrame(frame)
  journey.flight = null
  show()
  interrupts.forEach((e) => window.removeEventListener(e, cancelFlight))
}

/* Fly to a beat. The page scrolls there on its own clock, and any wheel, touch or key press takes over. */
export function flyTo(beat: Beat, focus?: HTMLElement | null) {
  const i = at(beat)
  if (!blocks[i]) return
  cancelFlight()
  const wide = isWide()
  const max = document.documentElement.scrollHeight - viewHeight()
  const centred = centers[i] - readingLine()
  // never cut off the top of a tall block
  const top = blocks[i].textTop - (wide ? 84 : viewHeight() * SCENE_SHARE + 28)
  const target = i === 0 ? 0 : Math.min(max, Math.max(0, !pinned && blocks[i].textHeight > viewHeight() * (wide ? 1.02 : 0.92 - SCENE_SHARE) ? top : centred))
  const land = () => focus?.focus({ preventScroll: true })
  const from = window.scrollY
  if (journey.calm || Math.abs(target - from) < 4) {
    window.scrollTo({ top: target, behavior: 'instant' })
    land()
    return
  }
  const seconds = Math.min(2.8, 1 + 0.32 * Math.sqrt(Math.abs(i - journey.goal)))
  const start = performance.now()
  journey.flight = { to: i, t: 0 }
  // added a moment later, so the click or key that started the flight does not end it
  setTimeout(() => { if (journey.flight) interrupts.forEach((e) => window.addEventListener(e, cancelFlight, { passive: true })) }, 0)
  const step = (time: number) => {
    const t = Math.min(1, (time - start) / (seconds * 1000))
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    if (journey.flight) journey.flight.t = e
    window.scrollTo({ top: from + (target - from) * e, behavior: 'instant' })
    if (t < 1) frame = requestAnimationFrame(step)
    else { cancelFlight(); land() }
  }
  frame = requestAnimationFrame(step)
}
