/*
 * The journey is one timeline. Every text block on the page marked data-beat is a moment on it, in this
 * order. The scroll position between two blocks becomes a number (3.4 = 40% of the way from beat 3 to
 * beat 4), and the whole 3D world is a function of that number: scroll back and it runs backwards.
 */
export const BEATS = [
  'home', 'about', 'ui', 'api', 'data', 'ops',
  'experience', 'lps', 'lps-ledger', 'parishkaram', 'registry', 'temples', 'investors', 'networks',
  'products', 'yaap', 'yaap-open', 'milk', 'kala',
  'contact',
] as const

export type Beat = (typeof BEATS)[number]
export const LAST = BEATS.length - 1

const index = new Map<string, number>(BEATS.map((b, i) => [b, i]))
export const at = (b: Beat) => index.get(b)!

/* The stops of the navigation: the section's id on the page is the beat it opens on. */
export const STOPS: { beat: Beat; label: string; sub?: boolean }[] = [
  { beat: 'home', label: 'Home' },
  { beat: 'about', label: 'About' },
  { beat: 'ui', label: 'Skills' },
  { beat: 'experience', label: 'Experience' },
  { beat: 'lps', label: 'Land pooling', sub: true },
  { beat: 'parishkaram', label: 'Parishkaram', sub: true },
  { beat: 'registry', label: 'Grievance registry', sub: true },
  { beat: 'temples', label: 'Temple works', sub: true },
  { beat: 'investors', label: 'Investors portal', sub: true },
  { beat: 'networks', label: 'APSFL and SGSS', sub: true },
  { beat: 'products', label: 'Projects' },
  { beat: 'contact', label: 'Contact' },
]

export const stopOf = (beat: number) => {
  let s = 0
  STOPS.forEach((stop, i) => { if (beat >= at(stop.beat)) s = i })
  return s
}
