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
  top: 0,           // share of the height that the header covers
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

/* The same rule as the "wide" variant in index.css: the text is pinned. Otherwise it scrolls over the scene. */
export const WIDE = '(min-width: 64rem) and (min-height: 32.01rem), (min-width: 40rem) and (min-aspect-ratio: 7/5) and (min-height: 32.01rem)'
export const isWide = () => window.matchMedia(WIDE).matches
/* A phone held sideways: the text runs down the left, the models stand on the right. Same rule in index.css. */
const SIDE = '(max-height: 32rem) and (min-aspect-ratio: 7/5)'
export const isSide = () => window.matchMedia(SIDE).matches
export const OPEN = 0.46      // share of an upright phone kept open for the model above each text, as --open in index.css

/* The scroll positions between which the world rests at each beat. Pinned text has a single point; text that
   scrolls over the scene holds its model until the last lines are up, and then the camera moves on. */
let holds: [number, number][] = []
let blocks: { top: number; height: number; textTop: number; textHeight: number }[] = []
const listeners = new Set<() => void>()
let wake: () => void = () => {}

/* The world asks to be woken when something changes; it sleeps (draws nothing) while nothing moves. */
export const onWake = (fn: () => void) => { wake = fn; return () => { wake = () => {} } }
export const wakeWorld = () => wake()

const viewHeight = () => window.innerHeight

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
  journey.top = 64 / viewHeight()
  journey.low = blocks.map((b, i) => (pinned && sections[i].matches('.work, .own') ? b.textHeight / viewHeight() : 0))
  const vh = viewHeight()
  const max = document.documentElement.scrollHeight - vh
  holds = blocks.map((b, i) => {
    const place = placeOf(i)
    if (pinned) return [place, place]
    return [Math.min(place, b.textTop - vh * 0.62), Math.max(place, b.textTop + b.textHeight - vh * 0.8)]
  })
  // the very top and the very bottom of the page always reach the first and last beat
  holds[0][0] = Math.min(holds[0][0], 0)
  holds[LAST][0] = Math.min(holds[LAST][0], max - 1)
  read()
}

/* Whether a text that scrolls over the scene covers this point of the window. */
export const underText = (x: number, y: number) => !pinned && (isSide() ? x < window.innerWidth * 0.54 : blocks.some((b) => y > b.textTop - window.scrollY && y < b.textTop + b.textHeight - window.scrollY + 24))

export function read() {
  if (!holds.length) return
  const y = window.scrollY
  let i = 0
  while (i < LAST && y >= holds[i + 1][0]) i++
  const f = i === LAST ? 0 : Math.min(1, Math.max(0, (y - holds[i][1]) / (holds[i + 1][0] - holds[i][1])))
  journey.goal = i + f
  const active = Math.round(journey.goal)
  if (active !== journey.active) {
    journey.active = active
    listeners.forEach((l) => l())
  }
  show()
  wake()
}

/* Another window size is another layout: go back to the same place in the story, not the same pixel. */
let size = { width: 0, height: 0 }
const pageSize = () => ({ width: window.innerWidth, height: document.documentElement.scrollHeight })
function onResize() {
  const { goal, active } = journey
  const was = size
  const pinnedBefore = pinned
  measure()
  size = pageSize()
  // a phone's address bar sliding away changes neither of these
  if (journey.flight || (was.width === size.width && was.height === size.height)) return
  let to = placeOf(active)
  if (pinned && pinnedBefore && goal > 0) {
    const i = Math.min(LAST - 1, Math.floor(goal))
    to = holds[i][1] + (holds[i + 1][0] - holds[i][1]) * (goal - i)
  }
  window.scrollTo({ top: to, behavior: 'instant' })
  read()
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
  size = pageSize()
  const ro = new ResizeObserver(() => { measure(); size = pageSize() })
  ro.observe(document.body)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  return () => {
    ro.disconnect()
    document.removeEventListener('focusin', onFocus)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onResize)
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

/* Where the page stands for a beat: pinned text in the middle of its stretch, other text just below its model. */
function placeOf(i: number) {
  if (i === 0) return 0
  const vh = viewHeight()
  const b = blocks[i]
  const y = pinned ? b.top + b.height / 2 - vh / 2 : b.textTop - (isSide() ? 64 : vh * OPEN)
  return Math.min(document.documentElement.scrollHeight - vh, Math.max(0, y))
}

/* Fly to a beat. The page scrolls there on its own clock, and any wheel, touch or key press takes over. */
export function flyTo(beat: Beat, focus?: HTMLElement | null) {
  const i = at(beat)
  if (!blocks[i]) return
  cancelFlight()
  const target = placeOf(i)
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
