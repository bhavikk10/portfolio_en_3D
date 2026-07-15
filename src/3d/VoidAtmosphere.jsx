import { Sparkles } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { seededRandom } from '../utils/seededRandom'
import useWorldStore from '../store/useWorldStore'

const COMET_TRAVEL = 2.4 // seconds to cross

/**
 * A faint streak crossing the far upper void every ~20-30s. Rare motion at the
 * largest scale reads as vastness — the void feels alive, not empty. Seeded so the
 * paths are deterministic across renders; only one comet is active at a time.
 */
function Comet({ index }) {
  const groupRef = useRef(null)
  const materialRef = useRef(null)
  const stateRef = useRef({
    firing: false,
    t: 0,
    wait: 6 + seededRandom('comet-start', index) * 18,
  })

  const path = useMemo(() => {
    const side = seededRandom('comet-side', index) > 0.5 ? 1 : -1
    const y = 60 + seededRandom('comet-y', index) * 90
    const z = -120 + seededRandom('comet-z', index) * 240
    const from = new THREE.Vector3(side * 260, y, z)
    const to = new THREE.Vector3(-side * 260, y - 30, z + (seededRandom('comet-dz', index) - 0.5) * 120)
    return { from, to, angle: Math.atan2(to.y - from.y, to.x - from.x) }
  }, [index])

  const scratch = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    const s = stateRef.current
    const group = groupRef.current
    if (!group) return

    if (!s.firing) {
      s.wait -= delta
      if (s.wait <= 0) {
        s.firing = true
        s.t = 0
        group.rotation.z = path.angle
      } else {
        group.visible = false
        return
      }
    }

    s.t += delta / COMET_TRAVEL
    if (s.t >= 1) {
      s.firing = false
      s.wait = 20 + Math.random() * 16
      group.visible = false
      return
    }

    group.visible = true
    scratch.copy(path.from).lerp(path.to, s.t)
    group.position.copy(scratch)
    if (materialRef.current) materialRef.current.opacity = Math.sin(s.t * Math.PI) * 0.5
  })

  return (
    <group ref={groupRef} visible={false}>
      <mesh>
        <planeGeometry args={[14, 0.14]} />
        <meshBasicMaterial
          ref={materialRef}
          color="#bcd8ff"
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

export default function VoidAtmosphere() {
  // Halve particle counts on mobile — parallax reads fine at half density.
  const m = useWorldStore.getState().isMobile ? 0.5 : 1

  return (
    <group position={[0, 0, 0]} name="void-atmosphere">
      {/* Three readable depth speeds: the far shell drifts almost imperceptibly and
          sits dim/cold, the near shell moves fastest. The brain reads the speed
          gradient as infinite space. */}
      <Sparkles
        count={Math.round(1200 * m)}
        size={0.08}
        speed={0.0012}
        color="#556699"
        opacity={0.32}
        scale={[500, 300, 500]}
        noise={0}
      />

      <Sparkles
        count={Math.round(400 * m)}
        size={0.25}
        speed={0.008}
        color="#334466"
        opacity={0.35}
        scale={[250, 150, 250]}
        noise={0.1}
      />

      <Sparkles
        count={Math.round(200 * m)}
        size={0.5}
        speed={0.02}
        color="#223344"
        opacity={0.3}
        scale={[120, 80, 120]}
        noise={0.4}
      />

      <Sparkles
        count={Math.round(100 * m)}
        size={0.7}
        speed={0.04}
        color="#00FFCC"
        opacity={0.12}
        scale={[60, 40, 60]}
        noise={0.8}
      />

      <Sparkles
        count={Math.round(30 * m)}
        size={1.0}
        speed={0.07}
        color="#00FFCC"
        opacity={0.2}
        scale={[20, 12, 20]}
        noise={1.0}
      />

      <Comet index={0} />
      <Comet index={1} />
    </group>
  )
}
