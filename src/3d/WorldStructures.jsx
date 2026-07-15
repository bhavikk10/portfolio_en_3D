import { Billboard, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import NeuralFloor from './primitives/NeuralFloor'
import { TIER } from './visualTiers'

const memoryFragmentPositions = [
  [-25, 8, -20],
  [30, 5, 15],
  [-18, 12, 30],
  [35, 3, -30],
  [-40, 7, 10],
  [20, 15, 40],
  [-30, 4, -40],
  [42, 9, 20],
]

const thoughtClusterCenters = [
  [-35, 6, -15],
  [28, 10, -25],
  [-20, 4, 35],
  [38, 7, -10],
]

const deepFieldPositions = [
  [0, 30, -280],
  [-220, -10, 140],
  [210, 20, -180],
]

const glyphCharacters = ['Σ', 'Δ', 'λ', 'ψ', 'Ω', '∇', 'π', 'μ', 'α', 'β', '∞', '∂']

const glyphPositions = [
  [-22, 6, -18],
  [18, 4, -30],
  [-35, 9, 5],
  [25, 7, -8],
  [-12, 11, 28],
  [32, 3, 22],
  [-28, 5, -35],
  [15, 13, 18],
  [-8, 8, -22],
  [40, 6, -18],
  [-45, 4, 30],
  [22, 10, -45],
]

function MemoryFragments() {
  const fragmentRefs = useRef([])

  const fragments = useMemo(
    () =>
      memoryFragmentPositions.map((position, index) => ({
        position,
        size: index % 2 === 0 ? 0.4 : 0.7,
        spinX: 0.001 * (index + 1),
        spinY: 0.0007 * (index + 1),
      })),
    [],
  )

  useFrame(() => {
    fragmentRefs.current.forEach((fragment, index) => {
      if (!fragment) return
      fragment.rotation.x += fragments[index].spinX
      fragment.rotation.y += fragments[index].spinY
    })
  })

  return (
    <group name="memory-fragments">
      {fragments.map((fragment, index) => (
        <mesh
          key={`memory-fragment-${index}`}
          ref={(node) => {
            fragmentRefs.current[index] = node
          }}
          position={fragment.position}
        >
          <octahedronGeometry args={[fragment.size, 0]} />
          <meshStandardMaterial
            color="#001a11"
            emissive="#00FFCC"
            emissiveIntensity={TIER.DECOR}
            transparent
            opacity={0.7}
          />
        </mesh>
      ))}
    </group>
  )
}

function ThoughtClusters() {
  const clusterRefs = useRef([])

  const clusters = useMemo(
    () =>
      thoughtClusterCenters.map((center) => ({
        center,
        nodes: [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((angle, index) => [
          Math.cos(angle) * 0.8,
          index % 2 === 0 ? 0.2 : -0.2,
          Math.sin(angle) * 0.8,
        ]),
      })),
    [],
  )

  useFrame(() => {
    clusterRefs.current.forEach((cluster) => {
      if (!cluster) return
      cluster.rotation.y += 0.008
    })
  })

  return (
    <group name="thought-clusters">
      {clusters.map((cluster, clusterIndex) => (
        <group
          key={`thought-cluster-${clusterIndex}`}
          ref={(node) => {
            clusterRefs.current[clusterIndex] = node
          }}
          position={cluster.center}
        >
          {cluster.nodes.map((position, nodeIndex) => (
            <mesh key={`thought-cluster-${clusterIndex}-node-${nodeIndex}`} position={position}>
              <sphereGeometry args={[0.12, 6, 6]} />
              <meshStandardMaterial color="#000" emissive="#00FFCC" emissiveIntensity={TIER.DECOR} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function DeepFieldObjects() {
  const deepFieldRefs = useRef([])

  useFrame(() => {
    // Near-tectonic: distant masses this large should feel like they barely move,
    // which reads as enormous scale rather than a spinning prop.
    deepFieldRefs.current.forEach((object) => {
      if (!object) return
      object.rotation.x += 0.00005
      object.rotation.y += 0.00008
    })
  })

  return (
    <group name="deep-field-objects">
      {deepFieldPositions.map((position, index) => (
        <mesh
          key={`deep-field-object-${index}`}
          ref={(node) => {
            deepFieldRefs.current[index] = node
          }}
          position={position}
        >
          <icosahedronGeometry args={[18, 1]} />
          <meshStandardMaterial
            color="#001122"
            emissive="#002244"
            emissiveIntensity={TIER.FAINT}
            wireframe
            transparent
            opacity={0.12}
          />
        </mesh>
      ))}
    </group>
  )
}

function TemporalArcs() {
  const arcOneRef = useRef(null)
  const arcTwoRef = useRef(null)

  useFrame(() => {
    if (arcOneRef.current) arcOneRef.current.rotation.y += 0.0001
    if (arcTwoRef.current) arcTwoRef.current.rotation.y -= 0.00008
  })

  return (
    <group name="temporal-arcs">
      <mesh ref={arcOneRef} position={[0, 10, 0]} rotation={[Math.PI / 4, 0, Math.PI / 6]}>
        <torusGeometry args={[160, 0.06, 6, 128]} />
        <meshStandardMaterial
          color="#000814"
          emissive="#001133"
          emissiveIntensity={TIER.DECOR}
          transparent
          opacity={0.2}
        />
      </mesh>

      <mesh ref={arcTwoRef} position={[0, -5, 0]} rotation={[-Math.PI / 3, 0, Math.PI / 4]}>
        <torusGeometry args={[200, 0.04, 6, 128]} />
        <meshStandardMaterial
          color="#00070f"
          emissive="#001122"
          emissiveIntensity={TIER.FAINT}
          transparent
          opacity={0.15}
        />
      </mesh>
    </group>
  )
}

function AmbientBackgroundNodes() {
  const nodes = useMemo(
    () =>
      Array.from({ length: 20 }, (_, index) => {
        const angle = (index / 20) * Math.PI * 2 * 3.2
        const radius = 80 + (index % 5) * 20

        return {
          position: [Math.cos(angle) * radius, -8 + (index % 7) * 4, Math.sin(angle) * radius],
          emissiveIntensity: 0.08 + (index % 3) * 0.04,
        }
      }),
    [],
  )

  return (
    <group name="ambient-background-nodes">
      {nodes.map((node, index) => (
        <mesh key={`ambient-node-${index}`} position={node.position}>
          <sphereGeometry args={[0.15, 6, 6]} />
          <meshStandardMaterial
            color="#000"
            emissive="#00FFCC"
            emissiveIntensity={node.emissiveIntensity}
            transparent
            opacity={0.5}
          />
        </mesh>
      ))}
    </group>
  )
}

function FloatingGlyphs() {
  const glyphRefs = useRef([])

  const glyphs = useMemo(
    () =>
      glyphPositions.map((position, index) => ({
        character: glyphCharacters[index],
        position,
        baseY: position[1],
        fontSize: index % 2 === 0 ? 1.2 : 1.8,
      })),
    [],
  )

  useFrame(({ clock }) => {
    glyphRefs.current.forEach((glyph, index) => {
      if (!glyph) return
      glyph.position.y = glyphs[index].baseY + Math.sin(clock.elapsedTime * 0.15 + index * 0.8) * 1.5
    })
  })

  return (
    <group name="floating-glyphs">
      {glyphs.map((glyph, index) => (
        <Billboard
          key={`floating-glyph-${glyph.character}-${index}`}
          ref={(node) => {
            glyphRefs.current[index] = node
          }}
          position={glyph.position}
        >
          <Text
            fontSize={glyph.fontSize}
            color="#00FFCC"
            anchorX="center"
            anchorY="middle"
            font="/fonts/SpaceMono-Regular.ttf"
            fillOpacity={0.06}
          >
            {glyph.character}
          </Text>
        </Billboard>
      ))}
    </group>
  )
}

export default function WorldStructures() {
  return (
    <group name="world-structures">
      <NeuralFloor />
      <MemoryFragments />
      <ThoughtClusters />
      <DeepFieldObjects />
      <TemporalArcs />
      <AmbientBackgroundNodes />
      <FloatingGlyphs />
    </group>
  )
}
