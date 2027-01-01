import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Displays from './Displays'
import Phones from './Phones'
import Rig from './Rig'
import Stack from './Stack'
import Work from './Work'

export default function World({ onLost }: { onLost: () => void }) {
  const [ready, setReady] = useState(false)
  const [show] = useState(() => () => setReady(true))
  // closing the scene also ends its graphics context; only a loss while it is in use counts
  const inUse = useRef(false)
  useEffect(() => { inUse.current = true; return () => { inUse.current = false } }, [])
  return (
    <Canvas
      flat
      shadows="percentage"
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ fov: 40, near: 1, far: 900 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => { if (inUse.current) onLost() }, { once: true })}
      style={{ opacity: ready ? 1 : 0, transition: 'opacity 900ms ease', touchAction: 'pan-y' }}
    >
      <Rig onReady={show} />
      <mesh rotation-x={-Math.PI / 2} position={[60, 0, 40]} receiveShadow>
        <planeGeometry args={[900, 900]} />
        <shadowMaterial color="#000309" opacity={0.5} />
      </mesh>
      <Stack />
      <Work />
      <Phones />
      <Suspense fallback={null}><Displays /></Suspense>
    </Canvas>
  )
}
