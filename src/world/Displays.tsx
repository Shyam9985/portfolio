import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { MeshBasicMaterial, SRGBColorSpace, TextureLoader } from 'three'
import { products } from '../content'
import Spot from './Spot'
import { box, C, matte, merge } from './shared'

const W = 19
/* My own live sites, on two desks. A click opens the site. */
export default function Displays() {
  const maps = useLoader(TextureLoader, products.map((p) => p.image))
  const made = useMemo(() => products.map((p, i) => {
    maps[i].colorSpace = SRGBColorSpace
    maps[i].anisotropy = 8
    maps[i].needsUpdate = true
    const h = (W * p.height) / p.width
    return {
      h, screen: new MeshBasicMaterial({ map: maps[i] }),
      solid: merge([
        box(C.plinth, 27, 0.5, 20), box(C.slate, W + 0.9, h + 0.9, 0.7, 0, 3.05, -2), box(C.steel, 2.6, 3, 0.5, 0, 0.5, -2.2), box(C.steel, 8, 0.25, 4.4, 0, 0.5, -2),
        box(C.slate, 10.5, 0.35, 3.4, -1.4, 0.5, 5), ...[0, 1, 2].map((r) => box(C.mist, 9.8, 0.12, 0.8, -1.4, 0.85, 4 + r)), box(C.mist, 1.5, 0.4, 2.4, 6.6, 0.5, 5),
      ]),
    }
  }), [maps])
  return products.map((p, i) => (
    <Spot key={p.beat} place={p.beat}>
      <mesh geometry={made[i].solid} material={matte} castShadow receiveShadow />
      <mesh position={[0, 3.5 + made[i].h / 2, -1.63]} material={made[i].screen} onClick={() => window.open(p.links![0].href, '_blank', 'noopener')}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
        <planeGeometry args={[W, made[i].h]} />
      </mesh>
    </Spot>
  ))
}
