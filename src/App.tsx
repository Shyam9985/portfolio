import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { ArrowRight, ChartNoAxesCombined, DatabaseZap, Download, Landmark, Mail, MapPinned, MessageCircle, RadioTower, TicketCheck } from 'lucide-react'
import { about, cards, contact, hero, job, layers, own, person, products, work, yaap, type Screen } from './content'
import { STOPS, type Beat } from './journey/beats'
import { flyTo, journey, read, startJourney, useActiveStop } from './journey/journey'
import { logos } from './logos'
import { noteElements } from './world/noteElements'
import { NOTES } from './world/plan'

const World = lazy(() => import('./world/World'))

/* The page is complete without the 3D scene, so if it cannot run the text simply stands alone. */
class Optional extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

/* Fly to a stop, put the keyboard focus on its heading and keep the address in step. */
function visit(beat: Beat) {
  flyTo(beat, document.querySelector<HTMLElement>(`#${beat} [data-heading]`))
  history.replaceState(null, '', `#${beat}`)
}
const visitLink = (beat: Beat) => ({
  href: `#${beat}`,
  onClick: (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    visit(beat)
  },
})

const Heading = ({ children, big }: { children: ReactNode; big?: boolean }) =>
  <h2 data-heading tabIndex={-1} className={`font-bold outline-none ${big ? 'text-4xl wide:text-6xl' : 'text-3xl wide:text-[2.1rem]'}`}>{children}</h2>
const Out = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noreferrer" className="link py-1">{children}</a>

/* A moment of the journey: its text, level with the scene that goes with it. look decides where the text lies on wide screens. */
type Look = 'hero' | 'top' | 'center' | 'deck' | 'work' | 'own'
function Moment({ beat, look, children }: { beat: Beat; look: Look; children: ReactNode }) {
  return <section id={beat} data-beat={beat} className={`moment ${look}`}><div className="text">{children}</div></section>
}

/* One project: who it is for on the left, then a column for each technical point. */
function Case({ item, look }: { item: Screen; look: 'work' | 'own' }) {
  return (
    <Moment beat={item.beat as Beat} look={look}>
      <div className="case">
        <div>
          <Heading>{item.title}</Heading>
          {item.meta && <p className="quiet mt-3">{item.meta}</p>}
          {item.intro && <p className="mt-3">{item.intro}</p>}
          {item.links && <p className="mt-3 flex flex-wrap gap-x-7">{item.links.map((l) => <Out key={l.href} href={l.href}>{l.label}</Out>)}</p>}
        </div>
        <div>
          <dl className="points">
            {item.points.map((p) => <div key={p.title}><dt className="font-semibold">{p.title}</dt><dd className="quiet mt-1">{p.text}</dd></div>)}
          </dl>
          {item.stack && <p className="rule mt-5 border-t pt-4 font-semibold">{item.stack}</p>}
        </div>
      </div>
    </Moment>
  )
}

const Mark = () => <svg viewBox="5 4 22 24" aria-hidden="true" className="h-8 w-8 fill-accent"><path d="M25 6H13a6 6 0 0 0-6 6c0 2.600 1.700 4 4 4h9l3-5H13l1-1h8zM7 26h12a6 6 0 0 0 6-6c0-2.600-1.700-4-4-4h-9l-3 5h10l-1 1h-8z" /></svg>

/* Cards that fly to a project */
const ICONS = { lps: MapPinned, parishkaram: ChartNoAxesCombined, registry: TicketCheck, temples: Landmark, investors: DatabaseZap, networks: RadioTower }

function Header() {
  const [open, setOpen] = useState(false)
  const active = useActiveStop()
  // a project belongs to the main stop before it
  let main = active
  while (STOPS[main].sub) main--
  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-line bg-paper">
      <div className="flex h-16 items-center justify-between gap-4 px-5 wide:px-[6vw]">
        <a {...visitLink('home')} aria-label="Syam Kundrapu, home" className="flex items-center gap-2.5 font-display text-xl font-semibold"><Mark />Syam</a>
        <nav aria-label="Main" className="hidden gap-[2.2vw] wide:flex">
          {STOPS.map((s, i) => !s.sub && (
            <a key={s.beat} {...visitLink(s.beat)} aria-current={i === main ? 'true' : undefined} className={`border-b-2 py-1 hover:text-ink ${i === main ? 'border-accent text-ink' : 'border-transparent text-soft'}`}>{s.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {person.resume && <a href={person.resume} download className="button button-line max-wide-hide">Download Resume <Download size="1.1em" aria-hidden="true" /></a>}
          <button type="button" aria-expanded={open} aria-controls="stops" onClick={() => setOpen(!open)} className="rounded-full bg-ink px-4 py-1.5 font-semibold text-paper wide:hidden">{open ? 'Close' : 'Menu'}</button>
        </div>
      </div>
      {open && (
        <nav id="stops" aria-label="Sections" className="max-h-[80svh] overflow-y-auto border-t border-line px-5 py-3 wide:hidden">
          <ul>
            {STOPS.map((s, i) => {
              const link = visitLink(s.beat)
              return <li key={s.beat}><a href={link.href} aria-current={i === active ? 'true' : undefined} onClick={(e) => { setOpen(false); link.onClick(e) }} className={`block py-1.5 ${s.sub ? 'pl-5 text-soft' : ''} ${i === active ? 'font-semibold text-accent' : ''}`}>{s.label}</a></li>
            })}
          </ul>
          {person.resume && <a href={person.resume} download className="button button-line mt-3 mb-1">Download Resume <Download size="1.1em" aria-hidden="true" /></a>}
        </nav>
      )}
    </header>
  )
}

/* Short notes that point at parts of the models. Everything they say is also in the text. */
function Notes() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {NOTES.map((n, i) => {
        return <span key={i} ref={(el) => { noteElements[i] = el }} className={`note ${n.strong ? 'bg-accent text-paper' : 'bg-ink text-paper'}`}>{n.text}</span>
      })}
    </div>
  )
}

export default function App() {
  const [lost, setLost] = useState(false)
  const [scene, setScene] = useState(0)
  const losses = useRef<number[]>([])
  // The computer can take the graphics away for a moment (sleep, a driver restart): start the scene again.
  // If that keeps failing there is no 3D here, and the text stands alone.
  const gone = useCallback(() => {
    const now = Date.now()
    losses.current = [...losses.current.filter((t) => now - t < 30000), now]
    if (losses.current.length > 3) setLost(true)
    else setTimeout(() => setScene((n) => n + 1), 700)
  }, [])
  useEffect(() => {
    journey.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const stop = startJourney()
    const asked = STOPS.find((s) => s.beat === window.location.hash.slice(1))
    if (asked) {
      const calm = journey.calm
      journey.calm = true
      flyTo(asked.beat)
      journey.calm = calm
      read()
    }
    journey.now = journey.goal    // open where the page is, do not travel there
    return stop
  }, [])

  return (
    <>
      <Header />
      <div className="scene">
        {!lost && <><div aria-hidden="true" className="absolute inset-0"><Optional key={scene} onFail={gone}><Suspense fallback={null}><World onLost={gone} /></Suspense></Optional></div><Notes /></>}
      </div>
      <main className={`journey ${lost ? '' : 'pinned'}`}>
        <Moment beat="home" look="hero">
          <div className="lead">
            <p className="text-xl text-soft">Hello, I'm</p>
            <h1 data-heading tabIndex={-1} className="mt-2 text-[2.3rem] font-bold outline-none wide:text-[min(5vw,11svh)]">Syam Vara Prasad <span className="text-accent">Kundrapu</span></h1>
            <p className="mt-4 font-display text-2xl font-semibold wide:text-3xl">{hero.role}</p>
            <p className="mt-3 text-lg text-soft wide:max-w-[32rem]">{hero.text}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a {...visitLink('experience')} className="button button-solid">Explore my work <ArrowRight size="1.1em" aria-hidden="true" /></a>
              <a href={`mailto:${person.email}`} className="button button-line">Get in touch <Mail size="1.1em" aria-hidden="true" /></a>
            </div>
          </div>
          <ul className="logos" aria-label="Main technologies">
            {logos.map((l) => <li key={l.name}><svg viewBox="0 0 24 24" fill={l.color} aria-hidden="true"><path d={l.path} /></svg>{l.name}</li>)}
            <li className="justify-center"><a {...visitLink('ui')} className="font-semibold text-accent hover:underline">+ More</a></li>
          </ul>
        </Moment>

        <Moment beat="about" look="top">
          <h2 data-heading tabIndex={-1} className="text-3xl font-bold outline-none wide:text-[min(4.6vw,10svh)]">{about.title}</h2>
          <div className="mt-4 wide:mt-0">
            <p className="text-lg">{about.text}</p>
            <p className="mt-3 text-soft">{about.more}</p>
          </div>
        </Moment>

        {layers.map((l) => (
          <Moment key={l.id} beat={l.id} look="top">
            <h2 data-heading tabIndex={-1} className="text-3xl font-bold outline-none wide:text-[min(4.6vw,10svh)]">{l.title}</h2>
            <div className="mt-4 wide:mt-0">
              <p className="text-lg">{l.text}</p>
              <p className="mt-4 font-semibold text-accent">{l.tools}</p>
            </div>
          </Moment>
        ))}

        <Moment beat="experience" look="deck">
          <div className="lead">
            <Heading big>{job.title}</Heading>
            <p className="mt-3 text-xl font-semibold">{job.company}</p>
            <p className="text-soft">{job.role}</p>
            <p className="mt-3">{job.text}</p>
          </div>
          <ul className="cards">
            {cards.map((c) => {
              const Icon = ICONS[c.beat]
              return <li key={c.beat}><a {...visitLink(c.beat)} className="card"><Icon size={30} strokeWidth={1.6} className="text-accent" aria-hidden="true" /><span className="mt-3 block font-semibold">{c.title}</span><span className="block text-sm text-soft">{c.text}</span></a></li>
            })}
          </ul>
        </Moment>
        {work.map((w) => <Case key={w.beat} item={w} look="work" />)}

        <Moment beat="products" look="deck">
          <div className="lead">
            <Heading big>{own.title}</Heading>
            <p className="mt-3 text-lg text-soft">{own.text}</p>
          </div>
          <ul className="cards cards-wide">
            {own.cards.map((c) => {
              const image = products.find((p) => p.beat === c.beat)?.image
              return (
                <li key={c.beat}><a {...visitLink(c.beat)} className="card flex items-center gap-4">
                  {image ? <img src={image} alt="" width={96} height={60} className="h-14 w-20 shrink-0 rounded object-cover object-top" /> : <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded bg-[#00795f]"><MessageCircle size={28} aria-hidden="true" /></span>}
                  <span className="grow"><span className="block font-semibold">{c.title}</span><span className="block text-sm text-soft">{c.text}</span></span>
                  <ArrowRight size={20} className="shrink-0 text-accent" aria-hidden="true" />
                </a></li>
              )
            })}
          </ul>
        </Moment>
        {[...yaap, ...products].map((w) => <Case key={w.beat} item={w} look="own" />)}

        <Moment beat="contact" look="center">
          <Heading big>Open to new <span className="whitespace-nowrap">full-stack</span> opportunities</Heading>
          <p className="mt-4 text-xl"><a href={`mailto:${person.email}`} className="link break-words">{person.email}</a></p>
          <p className="mt-3 flex flex-wrap gap-x-7 gap-y-2 wide:justify-center">
            <Out href={person.linkedin}>LinkedIn</Out>
            <Out href={person.github}>GitHub</Out>
            {person.resume && <a href={person.resume} download className="link py-1">Resume</a>}
          </p>
          <p className="mt-4 text-soft">{contact.education}</p>
        </Moment>
      </main>
    </>
  )
}
