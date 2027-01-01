import { useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group } from 'three'
import { BEATS, LAST } from '../journey/beats'
import { isWide, journey } from '../journey/journey'
import { PLACE, type Place } from './plan'
import { clamp01, lerp, smooth } from './shared'

/* Where the camera stands for each project beat; nothing for the overviews, which show every project. */
const SHOWN: (Place | undefined)[] = BEATS.map((b) => (b === 'lps-ledger' ? 'lps' : b === 'yaap-open' ? 'yaap' : b in PLACE ? (b as Place) : undefined))
const ORDER = Object.keys(PLACE) as Place[]     // in the order of the route

/* A model at its place. While the projects are read one by one, those still to come stay folded, so none stands behind the words. */
export default function Spot({ place, children }: { place: Place; children: ReactNode }) {
  const group = useRef<Group>(null)
  const size = useMemo(() => SHOWN.map((p) => (p && ORDER.indexOf(place) > ORDER.indexOf(p) ? 0 : 1)), [place])
  useFrame(() => {
    const i = Math.min(LAST - 1, Math.floor(journey.now))
    const s = isWide() ? lerp(size[i], size[i + 1], smooth(clamp01(journey.now - i))) : 1
    group.current!.visible = s > 0.01
    group.current!.scale.setScalar(Math.max(0.01, s))
  })
  return <group ref={group} position={[PLACE[place][0], 0, PLACE[place][1]]}>{children}</group>
}
