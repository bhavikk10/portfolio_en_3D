import { Billboard, Instance, Instances, Sparkles, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import ExcitableGlowNode from '../primitives/ExcitableGlowNode'
import MonumentBase from '../primitives/MonumentBase'
import { useCorridorExcitement } from '../useCorridorExcitement'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

// Path the query pulse travels: pedestal → BM25+DENSE gate → RE-RANK gate → spire.
const PEDESTAL = [-7, 1.1, 3]
const GATE1 = [-4.6, 2.2, 1.9]
const GATE2 = [-2.3, 2.2, 0.9]
const SPIRE_CORE = [0, 2, 0]
const QUERY_PATH = [PEDESTAL, GATE1, GATE2, SPIRE_CORE].map((p) => new THREE.Vector3(...p))

const SPIRAL_COUNT = 8
const IDLE_T = 3.5
const PULSE_T = 2.2
const ANSWER_T = 1.6

function lerpPath(path, t, out) {
  const span = path.length - 1
  const seg = Math.min(span - 1, Math.floor(t * span))
  const local = t * span - seg
  return out.copy(path[seg]).lerp(path[seg + 1], local)
}

/**
 * The Retrieval Reactor: documents spiral down into the archive spire (ingestion),
 * and on a loop a query pulse fires from the pedestal, flashes the two retrieval
 * gates in sequence (BM25+dense → re-rank), reaches the spire, and one document
 * flares white and lifts out as the answer. The 2-stage hybrid pipeline, enacted.
 */
function RetrievalReactor({ excitementRef }) {
  const pulseRef = useRef(null)
  const pulseMatRef = useRef(null)
  const gate1MatRef = useRef(null)
  const gate2MatRef = useRef(null)
  const slabRefs = useRef([])
  const state = useRef({ phase: 'idle', t: 0, cycle: 0, flash1: 0, flash2: 0 })
  const scratch = useRef(new THREE.Vector3())

  const slabBaseColor = useMemo(() => new THREE.Color('#0a3d33'), [])
  const slabDeepColor = useMemo(() => new THREE.Color('#001a14'), [])
  const answerColor = useMemo(() => new THREE.Color('#EAFFF9'), [])
  const tmpColor = useMemo(() => new THREE.Color(), [])

  useFrame((_, delta) => {
    const value = excitementRef.current.value
    const speed = 1 + value
    const s = state.current
    const clockScaled = performance.now() / 1000

    // --- Ingestion spiral: 8 slabs descending into the index ---
    const answerActive = s.phase === 'answer'
    const answerIndex = s.cycle % SPIRAL_COUNT
    for (let i = 0; i < SPIRAL_COUNT; i += 1) {
      const slab = slabRefs.current[i]
      if (!slab) continue
      const p = (clockScaled * 0.04 * speed + i / SPIRAL_COUNT) % 1
      const angle = p * Math.PI * 4 + i
      const radius = 5.5 - p * 4.3
      const y = 7 - p * 6.2
      const isAnswer = answerActive && i === answerIndex
      if (isAnswer) {
        // Retrieved: rise out of the spiral and flare.
        const lift = Math.sin((s.t / ANSWER_T) * Math.PI)
        slab.position.set(0, 2 + lift * 3.2, 0)
        slab.scale.setScalar(1 + lift * 0.8)
        tmpColor.copy(slabBaseColor).lerp(answerColor, lift)
        slab.color.copy(tmpColor)
      } else {
        slab.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
        slab.scale.setScalar(1)
        tmpColor.copy(slabBaseColor).lerp(slabDeepColor, p)
        slab.color.copy(tmpColor)
      }
      slab.rotation.set(0, -angle, 0.3)
    }

    // --- Query loop state machine ---
    s.t += delta * speed
    if (s.phase === 'idle' && s.t >= IDLE_T) {
      s.phase = 'pulse'
      s.t = 0
    } else if (s.phase === 'pulse' && s.t >= PULSE_T) {
      s.phase = 'answer'
      s.t = 0
    } else if (s.phase === 'answer' && s.t >= ANSWER_T) {
      s.phase = 'idle'
      s.t = 0
      s.cycle += 1
    }

    // Pulse sphere travels the path; crossing a gate triggers its flash.
    if (pulseRef.current && pulseMatRef.current) {
      if (s.phase === 'pulse') {
        const pt = s.t / PULSE_T
        lerpPath(QUERY_PATH, pt, scratch.current)
        pulseRef.current.visible = true
        pulseRef.current.position.copy(scratch.current)
        pulseMatRef.current.opacity = Math.sin(pt * Math.PI)
        if (pt >= 0.33 && s.flash1 === 0) s.flash1 = 2.6
        if (pt >= 0.66 && s.flash2 === 0) s.flash2 = 2.6
      } else {
        pulseRef.current.visible = false
        if (s.phase === 'idle') {
          s.flash1 = 0
          s.flash2 = 0
        }
      }
    }

    // Decay gate flashes into their emissive glow.
    s.flash1 *= 0.9
    s.flash2 *= 0.9
    if (gate1MatRef.current) gate1MatRef.current.emissiveIntensity = 0.5 + value + s.flash1
    if (gate2MatRef.current) gate2MatRef.current.emissiveIntensity = 0.5 + value + s.flash2
  })

  return (
    <group name="rag-retrieval-reactor">
      {/* Query pedestal */}
      <mesh position={[PEDESTAL[0], 0.4, PEDESTAL[2]]}>
        <cylinderGeometry args={[0.5, 0.65, 0.8, 8]} />
        <meshStandardMaterial color="#04120e" emissive="#00FFCC" emissiveIntensity={0.2} roughness={0.35} metalness={0.7} />
      </mesh>
      <mesh position={PEDESTAL}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color="#000000" emissive="#00FFCC" emissiveIntensity={1.8} />
      </mesh>

      {/* Retrieval gates (pulse flies through along +x) */}
      <mesh position={GATE1} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[2.2, 0.06, 8, 64]} />
        <meshStandardMaterial ref={gate1MatRef} color="#000000" emissive="#00FFCC" emissiveIntensity={0.5} transparent opacity={0.7} depthWrite={false} />
      </mesh>
      <mesh position={GATE2} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[1.4, 0.05, 8, 64]} />
        <meshStandardMaterial ref={gate2MatRef} color="#000000" emissive="#00FFCC" emissiveIntensity={0.5} transparent opacity={0.7} depthWrite={false} />
      </mesh>

      {/* Query pulse */}
      <mesh ref={pulseRef} visible={false}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshBasicMaterial ref={pulseMatRef} color="#AEFFF2" transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Ingestion spiral (instanced document slabs) */}
      <Instances limit={SPIRAL_COUNT} name="rag-ingestion-spiral">
        <planeGeometry args={[0.9, 1.2]} />
        <meshStandardMaterial emissive="#00FFCC" emissiveIntensity={0.4} transparent opacity={0.85} side={THREE.DoubleSide} />
        {Array.from({ length: SPIRAL_COUNT }, (_, i) => (
          <Instance
            key={`spiral-slab-${i}`}
            ref={(node) => {
              slabRefs.current[i] = node
            }}
          />
        ))}
      </Instances>

      {/* Micro-labels (static; islands are 120u apart so these read only up close) */}
      <Billboard position={[PEDESTAL[0], 2, PEDESTAL[2]]}>
        <Text font={FONT_URL} fontSize={0.24} color="#00FFCC" anchorX="center" fillOpacity={0.6}>QUERY</Text>
      </Billboard>
      <Billboard position={[GATE1[0], 4.9, GATE1[2]]}>
        <Text font={FONT_URL} fontSize={0.22} color="#00FFCC" anchorX="center" fillOpacity={0.55}>BM25 + DENSE</Text>
      </Billboard>
      <Billboard position={[GATE2[0], 3.9, GATE2[2]]}>
        <Text font={FONT_URL} fontSize={0.22} color="#00FFCC" anchorX="center" fillOpacity={0.55}>RE-RANK</Text>
      </Billboard>
      <Billboard position={[3.2, 6.6, 4]}>
        <Text font={FONT_URL} fontSize={0.22} color="#00FFCC" anchorX="center" fillOpacity={0.5}>INGEST</Text>
      </Billboard>
      <Billboard position={[0, 4, 0]}>
        <Text font={FONT_URL} fontSize={0.22} color="#EAFFF9" anchorX="center" fillOpacity={0.5}>SUMMARY</Text>
      </Billboard>
    </group>
  )
}

function ArchiveSpireMonument({ excitementRef }) {
  const ringRefs = useRef([])
  const ringMaterialRefs = useRef([])
  const apexRef = useRef(null)
  const apexMaterialRef = useRef(null)
  const lightRef = useRef(null)
  const scanGroupRef = useRef(null)

  const rings = useMemo(
    () => [
      { y: 3, intensity: 0.6, speed: 0.008 },
      { y: 7, intensity: 0.4, speed: -0.005 },
      { y: 11, intensity: 0.25, speed: 0.003 },
    ],
    [],
  )

  useFrame(({ clock }) => {
    const value = excitementRef.current.value

    ringRefs.current.forEach((ring, index) => {
      if (!ring) return
      ring.rotation.z += rings[index].speed * (1 + value * 2.5)
      const material = ringMaterialRefs.current[index]
      if (material) material.emissiveIntensity = rings[index].intensity + value * 1.4
    })

    if (apexRef.current) {
      apexRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 1.8) * 0.15 + value * 0.4)
    }
    if (apexMaterialRef.current) apexMaterialRef.current.emissiveIntensity = 2.5 + value * 2.5
    if (lightRef.current) lightRef.current.intensity = 3 + value * 5
    if (scanGroupRef.current) scanGroupRef.current.rotation.y += 0.025 + value * 0.05
  })

  return (
    <group name="rag-archive-spire">
      <MonumentBase radius={3.3} color="#00FFCC" height={0.4} />

      <mesh position={[0, 9, 0]}>
        <cylinderGeometry args={[0.2, 0.8, 18, 6]} />
        <meshStandardMaterial color="#001a11" emissive="#00FFCC" emissiveIntensity={0.4} transparent opacity={0.85} />
      </mesh>

      {rings.map((ring, index) => (
        <mesh
          key={`rag-spire-ring-${ring.y}`}
          ref={(node) => {
            ringRefs.current[index] = node
          }}
          position={[0, ring.y, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[2.5, 0.06, 6, 6]} />
          <meshStandardMaterial
            ref={(node) => {
              ringMaterialRefs.current[index] = node
            }}
            color="#000000"
            emissive="#00FFCC"
            emissiveIntensity={ring.intensity}
            transparent
            opacity={0.75}
          />
        </mesh>
      ))}

      <mesh ref={apexRef} position={[0, 18.5, 0]}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshStandardMaterial ref={apexMaterialRef} color="#000000" emissive="#00FFCC" emissiveIntensity={2.5} />
      </mesh>

      <pointLight ref={lightRef} position={[0, 18, 0]} color="#00FFCC" intensity={3} distance={40} decay={1.5} />
      <pointLight position={[0, 10, -6]} color="#1133AA" intensity={0.8} distance={22} decay={2} />

      <group ref={scanGroupRef}>
        <mesh position={[3, 6, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 6, 4]} />
          <meshStandardMaterial color="#000000" emissive="#00FFCC" emissiveIntensity={0.8} transparent opacity={0.5} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

export default function ProjectIsland_RAG({ position = [120, 0, 0] }) {
  const excitementRef = useCorridorExcitement('rag')

  return (
    <group name="project-island-rag" position={position}>
      <ArchiveSpireMonument excitementRef={excitementRef} />
      <RetrievalReactor excitementRef={excitementRef} />

      <ExcitableGlowNode
        excitementRef={excitementRef}
        position={[0, 2, 0]}
        radius={0.5}
        color="#00FFCC"
        intensity={1.8}
        pulse
        pulseSpeed={0.7}
      />

      <Billboard position={[0, 2.85, 0]}>
        <Text font={FONT_URL} fontSize={0.28} color="#00FFCC" anchorX="center" anchorY="middle">
          VECTOR STORE
        </Text>
      </Billboard>

      <Sparkles position={[0, 2, 0]} count={16} size={0.5} speed={0.04} color="#00FFCC" opacity={0.35} scale={[8, 6, 8]} noise={1} />
    </group>
  )
}
