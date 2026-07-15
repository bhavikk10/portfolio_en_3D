import { Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'

const columnPositions = [
  [40, 0, 40],
  [-40, 0, 55],
  [70, 0, -30],
  [-55, 0, -40],
  [30, 0, -70],
  [-65, 0, 25],
]

const bridgePairs = [
  [0, 4],
  [3, 9],
  [6, 12],
  [10, 16],
  [2, null],
]

function ambientNodePosition(index) {
  const angle = (index / 20) * Math.PI * 2 * 3.2
  const radius = 80 + (index % 5) * 20

  return [Math.cos(angle) * radius, -8 + (index % 7) * 4, Math.sin(angle) * radius]
}

function deterministicOffset(columnIndex, particleIndex, axis) {
  const seed = Math.sin((columnIndex + 1) * 37.17 + (particleIndex + 1) * 19.91 + axis * 11.73)
  return (seed - Math.floor(seed) - 0.5) * 0.6
}

function SignalPulses() {
  const ringRefs = useRef([])
  const starts = useMemo(() => [0, 1.3, 2.6], [])

  useFrame(({ clock }) => {
    const elapsed = clock.elapsedTime

    ringRefs.current.forEach((ring, index) => {
      if (!ring) return

      const age = (elapsed - starts[index] + 4) % 4
      const active = age <= 3

      if (!active) {
        ring.scale.setScalar(0.1)
        ring.material.opacity = 0
        return
      }

      const progress = age / 3
      const scale = 0.1 + progress * 24.9
      ring.scale.setScalar(scale)
      ring.material.opacity = Math.max(0, 0.5 * (1 - progress))
    })
  })

  return (
    <group name="signal-pulses">
      {starts.map((_, index) => (
        <mesh
          key={`signal-pulse-${index}`}
          ref={(node) => {
            ringRefs.current[index] = node
          }}
          position={[0, 0.5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={0.1}
        >
          <torusGeometry args={[1, 0.025, 6, 64]} />
          <meshStandardMaterial
            color="#001a11"
            emissive="#00FFCC"
            emissiveIntensity={0.8}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

function DataStreamColumns() {
  const positionAttributes = useRef([])

  const columns = useMemo(
    () =>
      columnPositions.map((columnPosition, columnIndex) => {
        const positions = new Float32Array(50 * 3)

        for (let particleIndex = 0; particleIndex < 50; particleIndex += 1) {
          const offset = particleIndex * 3
          positions[offset] = columnPosition[0] + deterministicOffset(columnIndex, particleIndex, 0)
          positions[offset + 1] = (particleIndex / 50) * 30
          positions[offset + 2] = columnPosition[2] + deterministicOffset(columnIndex, particleIndex, 1)
        }

        return positions
      }),
    [],
  )

  useFrame(() => {
    positionAttributes.current.forEach((attribute) => {
      if (!attribute) return

      for (let index = 1; index < attribute.array.length; index += 3) {
        attribute.array[index] += 0.02
        if (attribute.array[index] > 30) attribute.array[index] = 0
      }

      attribute.needsUpdate = true
    })
  })

  return (
    <group name="data-stream-columns">
      {columns.map((positions, index) => (
        <points key={`data-stream-column-${index}`}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
              ref={(attribute) => {
                positionAttributes.current[index] = attribute
              }}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#00FFCC"
            size={0.08}
            transparent
            opacity={0.4}
            sizeAttenuation
            depthWrite={false}
          />
        </points>
      ))}
    </group>
  )
}

function SynapticBridges() {
  const bridges = useMemo(
    () =>
      bridgePairs.map(([startIndex, endIndex]) => ({
        start: ambientNodePosition(startIndex),
        end: endIndex === null ? [0, 0, 0] : ambientNodePosition(endIndex),
      })),
    [],
  )

  return (
    <group name="synaptic-bridges">
      {bridges.map((bridge, index) => (
        <Line
          key={`synaptic-bridge-${index}`}
          points={[bridge.start, bridge.end]}
          color="#00FFCC"
          lineWidth={0.5}
          transparent
          opacity={0.1}
          depthWrite={false}
        />
      ))}
    </group>
  )
}

export default function WorldAnimations() {
  return (
    <group name="world-animations">
      <SignalPulses />
      <DataStreamColumns />
      <SynapticBridges />
    </group>
  )
}
