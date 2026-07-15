import { Billboard, Text } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import EnergyRing from './primitives/EnergyRing'
import RouteLine from './primitives/RouteLine'
import { CORE_ROUTES } from '../data/routes.config'
import { seededRandom } from '../utils/seededRandom'
import { TIER } from './visualTiers'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const PULSE_TRAVEL = 1.6 // seconds Core -> destination

/**
 * A signal firing from the Core out along one route, then a pause. Cycling these
 * across the four routes makes the hub read as a mind that is thinking, even when
 * the player stands still. Position is lerped along the route polyline each frame —
 * no per-frame allocation beyond the reused scratch vectors.
 */
function RoutePulse({ route, index }) {
  const glowRef = useRef(null)
  const materialRef = useRef(null)
  const stateRef = useRef({
    firing: false,
    t: 0,
    // Stagger starts so the four routes don't fire in lockstep.
    wait: 2 + seededRandom('pulse-start', index) * 6,
  })

  const points = useMemo(
    () => route.points.map(([x, y, z]) => new THREE.Vector3(x, y + 1.2, z)),
    [route.points],
  )
  const scratch = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    const s = stateRef.current
    const glow = glowRef.current
    if (!glow) return

    if (!s.firing) {
      s.wait -= delta
      if (s.wait <= 0) {
        s.firing = true
        s.t = 0
      } else {
        glow.visible = false
        return
      }
    }

    s.t += delta / PULSE_TRAVEL
    if (s.t >= 1) {
      s.firing = false
      s.wait = 6 + Math.random() * 8
      glow.visible = false
      return
    }

    glow.visible = true
    const span = points.length - 1
    const seg = Math.min(span - 1, Math.floor(s.t * span))
    const local = s.t * span - seg
    scratch.copy(points[seg]).lerp(points[seg + 1], local)
    glow.position.copy(scratch)

    // Bright through the middle of the run, fading at both ends.
    const envelope = Math.sin(s.t * Math.PI)
    if (materialRef.current) materialRef.current.opacity = envelope
    glow.scale.setScalar(0.5 + envelope * 0.7)
  })

  return (
    <mesh ref={glowRef} visible={false}>
      <sphereGeometry args={[0.4, 16, 16]} />
      <meshBasicMaterial
        ref={materialRef}
        color={route.color}
        transparent
        opacity={0}
        depthWrite={false}
      />
    </mesh>
  )
}

function SynapsePulses() {
  return (
    <group name="synapse-pulses">
      {CORE_ROUTES.map((route, index) => (
        <RoutePulse key={`synapse-${route.id}`} route={route} index={index} />
      ))}
    </group>
  )
}

const GATES = [
  { label: 'PDF', wing: 'PDF INTELLIGENCE', color: '#00FFCC', position: [42, 1.8, 0], rotation: [0, -Math.PI / 2, 0] },
  { label: 'RETAIL', wing: 'RETAIL ML', color: '#4488FF', position: [-42, 1.8, 0], rotation: [0, Math.PI / 2, 0] },
  { label: 'WEB', wing: 'WEB & APPS', color: '#AADDFF', position: [30, 1.8, -30], rotation: [0, -Math.PI / 4, 0] },
  // Flagship gates — farther tier, marked with ★.
  { label: 'NAVIS ★', wing: 'FLAGSHIP WING', color: '#38BDF8', position: [0, 1.8, 46], rotation: [0, Math.PI, 0] },
  { label: 'TUSZ ★', wing: 'FLAGSHIP WING', color: '#C084FC', position: [33, 1.8, 33], rotation: [0, -Math.PI * 0.75, 0] },
  { label: 'MIND ★', wing: 'THE MIND SPACE', color: '#FFD166', position: [-33, 1.8, 33], rotation: [0, Math.PI * 0.75, 0] },
  { label: '???', wing: 'UNDISCLOSED', color: '#94A3B8', position: [-33, 1.8, -33], rotation: [0, Math.PI / 4, 0] },
]

function HubGate({ gate }) {
  const { camera } = useThree()
  const wingLabelRef = useRef(null)
  const frameRef = useRef(0)
  const lastMeters = useRef(-1)

  useFrame(() => {
    // Throttled: fade the descriptive label in on approach and keep a live
    // distance readout next to it, so gates double as distance indicators.
    frameRef.current += 1
    if (frameRef.current % 8 !== 0) return

    const label = wingLabelRef.current
    if (!label?.material) return

    const dx = camera.position.x - gate.position[0]
    const dz = camera.position.z - gate.position[2]
    const distance = Math.hypot(dx, dz)

    const target = distance < 70 ? 0.85 : 0
    label.material.opacity += (target - label.material.opacity) * 0.2

    // Only re-sync the troika text when the rounded value actually changes.
    const meters = Math.round(distance)
    if (target > 0.02 && meters !== lastMeters.current) {
      lastMeters.current = meters
      label.text = `${gate.wing} · ${meters}m`
      label.sync?.()
    }
  })

  return (
    <group position={gate.position} rotation={gate.rotation}>
      <EnergyRing
        position={[0, 2, 0]}
        radius={7}
        tube={0.08}
        color={gate.color}
        intensity={TIER.NAV}
        opacity={0.55}
        spin={0.003}
      />
      <mesh position={[0, -1.25, 0]}>
        <cylinderGeometry args={[6, 7.2, 0.24, 32]} />
        <meshStandardMaterial
          color="#03060d"
          emissive={gate.color}
          emissiveIntensity={TIER.DECOR * 0.3}
          roughness={0.75}
          metalness={0.2}
          transparent
          opacity={0.88}
        />
      </mesh>
      <Billboard position={[0, 8.4, 0]}>
        <Text
          font={FONT_URL}
          fontSize={1.1}
          color={gate.color}
          anchorX="center"
          fillOpacity={0.9}
        >
          {gate.label}
        </Text>
      </Billboard>
      <Billboard position={[0, 7, 0]}>
        <Text
          ref={wingLabelRef}
          font={FONT_URL}
          fontSize={0.42}
          color={gate.color}
          anchorX="center"
          fillOpacity={1}
          material-transparent
          material-opacity={0}
        >
          {gate.wing}
        </Text>
      </Billboard>
    </group>
  )
}

function HubPlatforms() {
  const rings = useRef([])
  const satellitePlatforms = useMemo(
    () =>
      Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2
        return {
          position: [Math.cos(angle) * 18, -0.2, Math.sin(angle) * 18],
          scale: index % 2 === 0 ? 1.25 : 0.85,
        }
      }),
    [],
  )

  useFrame(() => {
    rings.current.forEach((ring, index) => {
      if (!ring) return
      ring.rotation.z += index % 2 === 0 ? 0.0015 : -0.001
    })
  })

  return (
    <group name="hub-platforms">
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[12, 14, 0.35, 48]} />
        <meshStandardMaterial color="#020713" emissive="#00FFCC" emissiveIntensity={TIER.DECOR * 0.2} />
      </mesh>
      {[9.5, 14.5, 22].map((radius, index) => (
        <mesh
          key={`hub-ring-${radius}`}
          ref={(node) => {
            rings.current[index] = node
          }}
          position={[0, -0.08 + index * 0.05, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[radius, 0.04, 8, 128]} />
          <meshStandardMaterial
            color="#000000"
            emissive={index === 1 ? '#4488FF' : '#00FFCC'}
            emissiveIntensity={TIER.DECOR}
            transparent
            opacity={0.4}
          />
        </mesh>
      ))}
      {satellitePlatforms.map((platform, index) => (
        <mesh
          key={`hub-satellite-platform-${index}`}
          position={platform.position}
          scale={[platform.scale, 1, platform.scale]}
        >
          <cylinderGeometry args={[1.4, 1.7, 0.16, 8]} />
          <meshStandardMaterial
            color="#030811"
            emissive={index % 2 === 0 ? '#00FFCC' : '#4488FF'}
            emissiveIntensity={TIER.DECOR * 0.4}
            transparent
            opacity={0.7}
          />
        </mesh>
      ))}
    </group>
  )
}

export default function OpenWorldHub() {
  return (
    <group name="open-world-hub">
      <HubPlatforms />
      {CORE_ROUTES.map((route) => (
        <RouteLine
          key={`hub-route-${route.id}`}
          points={route.points}
          color={route.color}
          lineWidth={2}
          opacity={0.6}
          speed={4}
        />
      ))}
      {GATES.map((gate, index) => (
        <HubGate key={`gate-${index}-${gate.label}`} gate={gate} />
      ))}
      <SynapsePulses />
    </group>
  )
}
