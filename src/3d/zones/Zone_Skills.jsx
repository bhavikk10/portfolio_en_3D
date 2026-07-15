import { Billboard, Line, Sparkles, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { useMemo, useRef } from 'react'
import { clusterOffsets, connections, skills } from '../../data/skills.config'
import useWorldStore from '../../store/useWorldStore'
import { seededRandom } from '../../utils/seededRandom'
import { pulseArrival, useZoneArrival } from '../useZoneArrival'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const CLUSTER_COLORS = {
  aiml: '#00FFCC',
  data: '#4488FF',
  web: '#AADDFF',
  tools: '#888888',
}

const CLUSTER_LABELS = [
  { key: 'aiml', label: 'AI / ML', color: '#00FFCC' },
  { key: 'data', label: 'DATA', color: '#4488FF' },
  { key: 'web', label: 'WEB', color: '#AADDFF' },
  { key: 'tools', label: 'TOOLS', color: '#888888' },
]

function SkillArrivalPlatform() {
  const ringRef = useRef(null)
  const anchorRef = useRef(null)
  const lightRef = useRef(null)
  const pillars = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2
        return [Math.cos(angle) * 7, -3, Math.sin(angle) * 7]
      }),
    [],
  )

  useZoneArrival('skills', () =>
    pulseArrival({ light: lightRef, ring: ringRef, intensity: 2.2 }),
  )

  useFrame(() => {
    if (ringRef.current) {
      ringRef.current.rotation.z += 0.002
    }

    if (anchorRef.current) {
      anchorRef.current.rotation.y += 0.004
      anchorRef.current.rotation.x += 0.002
    }
  })

  return (
    <group name="skill-arrival-platform">
      <mesh position={[0, -8, 0]}>
        <cylinderGeometry args={[8, 10, 0.5, 32]} />
        <meshStandardMaterial
          color="#000814"
          emissive="#ffffff"
          emissiveIntensity={0.08}
        />
      </mesh>

      <mesh ref={ringRef} position={[0, -7.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[8.5, 0.06, 8, 64]} />
        <meshStandardMaterial
          color="#000814"
          emissive="#4488FF"
          emissiveIntensity={0.4}
        />
      </mesh>

      {pillars.map((pillarPosition, index) => (
        <mesh key={`skill-platform-pillar-${index}`} position={pillarPosition}>
          <cylinderGeometry args={[0.06, 0.06, 8, 6]} />
          <meshStandardMaterial
            color="#000000"
            emissive="#4488FF"
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}

      <mesh ref={anchorRef} position={[0, -6, 0]}>
        <icosahedronGeometry args={[1.2, 1]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#4488FF"
          emissiveIntensity={0.5}
          wireframe
        />
      </mesh>

      <pointLight ref={lightRef} position={[0, -7, 0]} color="#4488FF" intensity={2} distance={25} decay={1.5} />

      {/* Portrait squashes these onto the cluster labels — the zone label +
          tour caption already name the place on mobile, so skip them there. */}
      {!useWorldStore.getState().isMobile && (
        <>
          <Billboard position={[0, -4, 0]}>
            <Text
              fontSize={0.6}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
              font={FONT_URL}
              fillOpacity={0.5}
            >
              SKILL CONSTELLATION
            </Text>
          </Billboard>

          <Billboard position={[0, -5, 0]}>
            <Text
              fontSize={0.3}
              color="#4488FF"
              anchorX="center"
              anchorY="middle"
              font={FONT_URL}
              fillOpacity={0.35}
            >
              YOUR KNOWLEDGE GRAPH
            </Text>
          </Billboard>
        </>
      )}

      <Sparkles
        count={200}
        size={0.2}
        speed={0.005}
        color="#4488FF"
        opacity={0.25}
        scale={[60, 40, 60]}
        noise={0}
      />
    </group>
  )
}

function offsetToPosition(offset, addition = [0, 0, 0]) {
  return [offset.x + addition[0], offset.y + addition[1], offset.z + addition[2]]
}

function SkillStar({ skill, position }) {
  const groupRef = useRef(null)
  const materialRef = useRef(null)
  const setHoveredSkill = useWorldStore((state) => state.setHoveredSkill)
  const phase = useMemo(() => seededRandom(skill.name, 3) * Math.PI * 2, [skill.name])
  const color = CLUSTER_COLORS[skill.cluster] || '#00FFCC'
  const radius = 0.2 + skill.proficiency * 0.6

  useFrame(({ clock }) => {
    if (!materialRef.current) return
    materialRef.current.emissiveIntensity =
      0.5 + Math.sin(clock.elapsedTime * 1.1 + phase) * 0.3
  })

  const handlePointerOver = (event) => {
    event.stopPropagation()
    document.body.style.cursor = 'pointer'
    setHoveredSkill(skill.name)
    gsap.killTweensOf(groupRef.current.scale)
    gsap.to(groupRef.current.scale, {
      x: 1.8,
      y: 1.8,
      z: 1.8,
      duration: 0.25,
      ease: 'power2.out',
    })
  }

  const handlePointerOut = (event) => {
    event.stopPropagation()
    document.body.style.cursor = 'auto'
    setHoveredSkill(null)
    gsap.killTweensOf(groupRef.current.scale)
    gsap.to(groupRef.current.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.25,
      ease: 'power2.out',
    })
  }

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <mesh>
        <sphereGeometry args={[radius, 16, 16]} />
        <meshStandardMaterial
          ref={materialRef}
          color="#000000"
          emissive={color}
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  )
}

export default function Zone_Skills({ position = [0, 80, 0] }) {
  const skillPositions = useMemo(() => {
    const positions = new Map()

    skills.forEach((skill) => {
      const base = clusterOffsets[skill.cluster]
      positions.set(skill.name, [
        base.x + (seededRandom(skill.name, 0) * 10 - 5),
        base.y + (seededRandom(skill.name, 1) * 10 - 5),
        base.z + (seededRandom(skill.name, 2) * 10 - 5),
      ])
    })

    return positions
  }, [])

  const constellationLines = useMemo(
    () =>
      connections
        .map(([a, b]) => {
          const start = skillPositions.get(a)
          const end = skillPositions.get(b)
          return start && end ? { a, b, start, end } : null
        })
        .filter(Boolean),
    [skillPositions],
  )

  return (
    <group name="zone-skills" position={position}>
      <hemisphereLight skyColor="#001122" groundColor="#000000" intensity={0.6} />
      <pointLight position={[0, 0, 0]} color="#4488FF" intensity={1.5} distance={50} decay={2} />
      <SkillArrivalPlatform />

      {skills.map((skill) => (
        <SkillStar
          key={skill.name}
          skill={skill}
          position={skillPositions.get(skill.name)}
        />
      ))}

      {constellationLines.map((line) => (
        <Line
          key={`${line.a}-${line.b}`}
          points={[line.start, line.end]}
          color="#ffffff"
          lineWidth={0.5}
          transparent
          opacity={0.1}
          depthWrite={false}
        />
      ))}

      {CLUSTER_LABELS.map((cluster) => (
        <Billboard
          key={cluster.key}
          position={offsetToPosition(clusterOffsets[cluster.key], [0, 7, 0])}
        >
          <Text
            fontSize={0.7}
            color={cluster.color}
            anchorX="center"
            anchorY="middle"
            font={FONT_URL}
            fillOpacity={0.35}
          >
            {cluster.label}
          </Text>
        </Billboard>
      ))}
    </group>
  )
}
