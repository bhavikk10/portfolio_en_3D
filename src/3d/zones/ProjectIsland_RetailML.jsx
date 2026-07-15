import { Billboard, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import ExcitableGlowNode from '../primitives/ExcitableGlowNode'
import { TIER } from '../visualTiers'
import { useCorridorExcitement } from '../useCorridorExcitement'
import { seededRandom } from '../../utils/seededRandom'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

// Orbiting spheres now carry the project's modeling features (orb size still hints
// at emphasis). The dataset/build context lives on the static panels below.
const SEGMENTS = [
  { id: 'clv', orbR: 1.1, orbitR: 5.5, y: 4.5, speed: 0.25, color: '#FFB454', label: 'CLV MODEL' },
  { id: 'shap', orbR: 0.7, orbitR: 7.0, y: 3.5, speed: 0.18, color: '#4488FF', label: 'SHAP' },
  { id: 'retention', orbR: 0.55, orbitR: 8.2, y: 2.8, speed: 0.13, color: '#B85C6E', label: 'RETENTION' },
  { id: 'timeseries', orbR: 0.4, orbitR: 9.2, y: 2.2, speed: 0.22, color: '#DDE8F0', label: 'TIME-SERIES' },
]

// Cumulative revenue captured by predicted decile — the lift curve shape.
const DECILE_CAPTURE = [0.57, 0.68, 0.75, 0.8, 0.85, 0.89, 0.93, 0.96, 0.98, 1.0]

// Static panels now carry dataset + build context (orbs carry the features).
const METRIC_PANELS = [
  { position: [-4.5, 3, 0], text: 'UCI ONLINE\nRETAIL II' },
  { position: [4.5, 3, 0], text: '541K\nINVOICES' },
  { position: [0, 3, -4.5], text: 'KMEANS\nSEGMENTATION' },
  { position: [0, 3, 4.5], text: 'REACT\nDASHBOARD' },
]

function SegmentOrb({ segment, excitementRef }) {
  const groupRef = useRef(null)
  const trailRefs = useRef([])
  const phase = useRef(seededRandom(segment.id, 0) * Math.PI * 2)

  useFrame(({ clock }) => {
    const value = excitementRef.current.value
    const angle = phase.current + clock.elapsedTime * segment.speed * (1 + value * 1.5)
    if (groupRef.current) {
      groupRef.current.position.set(
        Math.cos(angle) * segment.orbitR,
        segment.y,
        Math.sin(angle) * segment.orbitR,
      )
    }
    // Customer dots trail behind the orb along its orbit.
    trailRefs.current.forEach((dot, k) => {
      if (!dot) return
      const a = angle - (k + 1) * 0.06
      dot.position.set(Math.cos(a) * segment.orbitR, segment.y, Math.sin(a) * segment.orbitR)
    })
  })

  return (
    <group>
      <group ref={groupRef}>
        <mesh>
          <sphereGeometry args={[segment.orbR, 24, 24]} />
          <meshStandardMaterial color="#000000" emissive={segment.color} emissiveIntensity={1.1} />
        </mesh>
        <Billboard position={[0, segment.orbR + 0.5, 0]}>
          <Text font={FONT_URL} fontSize={0.26} color={segment.color} anchorX="center" fillOpacity={0.7}>
            {segment.label}
          </Text>
        </Billboard>
      </group>
      {Array.from({ length: 6 }, (_, k) => (
        <mesh
          key={`${segment.id}-cust-${k}`}
          ref={(node) => {
            trailRefs.current[k] = node
          }}
        >
          <sphereGeometry args={[0.1, 6, 6]} />
          <meshStandardMaterial color="#000000" emissive={segment.color} emissiveIntensity={0.6} transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  )
}

function TowerSection({ args, position, intensity }) {
  const edgeGeometry = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(...args)), [args])
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={args} />
        <meshStandardMaterial color="#000811" emissive="#4488FF" emissiveIntensity={intensity} transparent opacity={0.7} />
      </mesh>
      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial color="#4488FF" transparent opacity={0.45} />
      </lineSegments>
    </group>
  )
}

/** Ten bars spiralling up the tower — the cumulative revenue-capture (lift) curve. */
function DecileStaircase({ excitementRef }) {
  const matRefs = useRef([])

  useFrame(() => {
    const value = excitementRef.current.value
    matRefs.current.forEach((m, i) => {
      if (!m) return
      const base = i === 0 ? TIER.LANDMARK : TIER.NAV - i * 0.08
      m.emissiveIntensity = Math.max(0.1, base) + value
    })
  })

  return (
    <group name="retail-decile-staircase">
      {DECILE_CAPTURE.map((capture, i) => {
        const height = capture * 2.2
        const angle = i * 0.75
        const radius = 2.6
        return (
          <mesh
            key={`decile-${i}`}
            position={[Math.cos(angle) * radius, 0.6 + i * 1.05 + height / 2, Math.sin(angle) * radius]}
          >
            <boxGeometry args={[0.28, height, 0.28]} />
            <meshStandardMaterial
              ref={(node) => {
                matRefs.current[i] = node
              }}
              color="#000000"
              emissive={i === 0 ? '#FFB454' : '#4488FF'}
              emissiveIntensity={i === 0 ? TIER.LANDMARK : 0.6}
            />
          </mesh>
        )
      })}
      <Billboard position={[Math.cos(0.75 * 9) * 2.6, 0.6 + 9 * 1.05 + 1.3, Math.sin(0.75 * 9) * 2.6]}>
        <Text font={FONT_URL} fontSize={0.24} color="#FFB454" anchorX="center" fillOpacity={0.7}>DECILE LIFT CURVE</Text>
      </Billboard>
    </group>
  )
}

/** SHAP crown: radial blue/orange spokes of varying length at the apex. */
function ShapCrown({ excitementRef }) {
  const groupRef = useRef(null)
  const spokes = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const len = 0.6 + seededRandom('shap', i) * 1.8
        return { angle: (i / 10) * Math.PI * 2, len, color: i % 2 === 0 ? '#4488FF' : '#FF8844', thick: len > 1.9 ? 0.1 : 0.06 }
      }),
    [],
  )

  useFrame(() => {
    if (groupRef.current) groupRef.current.rotation.y += 0.003 * (1 + excitementRef.current.value * 2)
  })

  return (
    <group ref={groupRef} position={[0, 12.5, 0]} name="retail-shap-crown">
      {spokes.map((spoke, i) => (
        <mesh
          key={`shap-spoke-${i}`}
          position={[Math.cos(spoke.angle) * (spoke.len / 2 + 0.4), 0, Math.sin(spoke.angle) * (spoke.len / 2 + 0.4)]}
          rotation={[0, -spoke.angle, 0]}
        >
          <boxGeometry args={[spoke.len, spoke.thick, spoke.thick]} />
          <meshStandardMaterial color="#000000" emissive={spoke.color} emissiveIntensity={1.2} />
        </mesh>
      ))}
    </group>
  )
}

function AnalyticsTowerMonument({ excitementRef }) {
  const apexRef = useRef(null)
  const lightRef = useRef(null)

  useFrame(() => {
    const value = excitementRef.current.value
    if (apexRef.current) apexRef.current.material.emissiveIntensity = 2 + value * 2
    if (lightRef.current) lightRef.current.intensity = 2.5 + value * 4
  })

  return (
    <group name="retail-analytics-tower">
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[2.5, 3, 0.3, 4]} />
        <meshStandardMaterial color="#000000" emissive="#4488FF" emissiveIntensity={0.3} />
      </mesh>

      <TowerSection args={[3, 4, 3]} position={[0, 2, 0]} intensity={0.15} />
      <TowerSection args={[2, 4, 2]} position={[0, 6, 0]} intensity={0.2} />
      <TowerSection args={[1, 4, 1]} position={[0, 10, 0]} intensity={0.3} />

      <mesh ref={apexRef} position={[0, 12.5, 0]}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial color="#000000" emissive="#4488FF" emissiveIntensity={2} />
      </mesh>

      <ShapCrown excitementRef={excitementRef} />

      <pointLight ref={lightRef} position={[0, 12, 0]} color="#4488FF" intensity={2.5} distance={35} />
    </group>
  )
}

function TransactionStream() {
  const positionAttributeRef = useRef(null)

  const positions = useMemo(() => {
    const buffer = new Float32Array(50 * 3)
    for (let index = 0; index < 50; index += 1) {
      const offset = index * 3
      buffer[offset] = seededRandom('retail-stream', index) * 0.4 - 0.2
      buffer[offset + 1] = (index / 50) * 8
      buffer[offset + 2] = seededRandom('retail-stream-z', index) * 0.4 - 0.2
    }
    return buffer
  }, [])

  useFrame(() => {
    const attribute = positionAttributeRef.current
    if (!attribute) return
    for (let index = 1; index < attribute.array.length; index += 3) {
      attribute.array[index] += 0.018
      if (attribute.array[index] > 8) attribute.array[index] = 0
    }
    attribute.needsUpdate = true
  })

  return (
    <points name="retail-transaction-stream">
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} ref={positionAttributeRef} />
      </bufferGeometry>
      <pointsMaterial color="#4488FF" size={0.06} transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  )
}

function RFMRings() {
  const ringRefs = useRef([])
  const rings = useMemo(
    () => [
      { radius: 1.5, tube: 0.03, intensity: 0.4, speed: 0.006 },
      { radius: 2.5, tube: 0.025, intensity: 0.25, speed: -0.004 },
      { radius: 3.5, tube: 0.02, intensity: 0.15, speed: 0.002 },
    ],
    [],
  )

  useFrame(() => {
    ringRefs.current.forEach((ring, index) => {
      if (ring) ring.rotation.z += rings[index].speed
    })
  })

  return (
    <group name="retail-rfm-rings" position={[0, 1, 0]}>
      {rings.map((ring, index) => (
        <mesh
          key={`retail-rfm-ring-${ring.radius}`}
          ref={(node) => {
            ringRefs.current[index] = node
          }}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[ring.radius, ring.tube, 6, 48]} />
          <meshStandardMaterial color="#000000" emissive="#4488FF" emissiveIntensity={ring.intensity} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  )
}

export default function ProjectIsland_RetailML({ position = [-120, 0, 0] }) {
  const excitementRef = useCorridorExcitement('retail_ml')

  return (
    <group name="project-island-retail-ml" position={position}>
      <AnalyticsTowerMonument excitementRef={excitementRef} />
      <DecileStaircase excitementRef={excitementRef} />
      {SEGMENTS.map((segment) => (
        <SegmentOrb key={segment.id} segment={segment} excitementRef={excitementRef} />
      ))}
      <TransactionStream />
      <RFMRings />

      <ExcitableGlowNode
        excitementRef={excitementRef}
        position={[0, 2, 0]}
        radius={0.45}
        color="#4488FF"
        intensity={1.5}
        pulse
      />
      {/* Warm-orange kicker to complement the blue analytics tower. */}
      <pointLight position={[0, 5, -5]} color="#FF8844" intensity={0.55} distance={18} decay={2} />

      <Billboard position={[0, 2.82, 0]}>
        <Text font={FONT_URL} fontSize={0.3} color="#4488FF" anchorX="center" anchorY="middle">
          SEGMENTATION OBSERVATORY
        </Text>
      </Billboard>

      {METRIC_PANELS.map((panel) => (
        <Billboard key={panel.text} position={panel.position}>
          <Text font={FONT_URL} fontSize={0.3} color="#4488FF" anchorX="center" anchorY="middle" lineHeight={1.4}>
            {panel.text}
          </Text>
        </Billboard>
      ))}
    </group>
  )
}
