import { useMemo, useRef } from 'react'
import { Billboard, Sparkles, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { personal } from '../../data/personal.config'
import { TIER } from '../visualTiers'
import { pulseArrival, useZoneArrival } from '../useZoneArrival'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const DIRECTION_LABELS = [
  {
    text: '→ PDF INTELLIGENCE',
    position: [50, 5.5, 0],
    color: '#00FFCC',
    opacity: 0.85,
  },
  {
    text: '← RETAIL ML',
    position: [-50, 5.5, 0],
    color: '#4488FF',
    opacity: 0.85,
  },
  {
    text: '↗ WEB & APPS',
    position: [36, 5.5, -36],
    color: '#AADDFF',
    opacity: 0.85,
  },
  {
    text: '↓ NAVIS ★',
    position: [0, 5.5, 50],
    color: '#38BDF8',
    opacity: 0.85,
  },
  {
    text: '↘ TUSZ ★',
    position: [40, 5.5, 40],
    color: '#C084FC',
    opacity: 0.85,
  },
  {
    text: '↑ SKILLS',
    position: [0, 35, 0],
    color: '#ffffff',
    opacity: 0.7,
  },
  {
    text: '↓ CONTACT',
    position: [0, -12, 0],
    color: '#FFF5E0',
    opacity: 0.7,
  },
]

function OrbitNode({ config, index }) {
  const groupRef = useRef()
  const nodeRef = useRef()

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const angle = clock.elapsedTime * config.speed + config.angle
    groupRef.current.position.set(
      Math.cos(angle) * config.r,
      config.y,
      Math.sin(angle) * config.r,
    )
  })

  const handlePointerOver = (event) => {
    if (!config.url) return
    event.stopPropagation()
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = () => {
    if (!config.url) return
    document.body.style.cursor = 'auto'
  }

  const handleClick = (event) => {
    if (!config.url) return
    event.stopPropagation()
    window.open(config.url, '_blank')
  }

  return (
    <group
      ref={groupRef}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <mesh ref={nodeRef}>
        <sphereGeometry args={[config.nodeR, 24, 24]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#00FFCC"
          emissiveIntensity={index === 0 ? TIER.LANDMARK : TIER.NAV}
        />
      </mesh>
      <Billboard position={[0, config.nodeR + 0.6, 0]}>
        <Text
          font={FONT_URL}
          fontSize={0.56}
          color="#00FFCC"
          anchorX="center"
        >
          {config.label}
        </Text>
      </Billboard>
    </group>
  )
}

export default function Zone_Core({ position }) {
  const innerRef = useRef()
  const innerMaterialRef = useRef()
  const outerRef = useRef()
  const secondShellRef = useRef()
  const largeRingRef = useRef()
  const tiltedRingRef = useRef()
  const verticalRingRef = useRef()
  const pulseLightRef = useRef()

  // Only actionable link chips orbit the core — identity (name/role/location)
  // lives in the DOM badge, and duplicating it here overprinted these labels.
  const orbitNodes = useMemo(
    () => [
      {
        r: 11.5,
        speed: 0.18,
        y: 0.8,
        angle: 4,
        label: 'GITHUB ↗',
        nodeR: 0.38,
        url: personal.github,
      },
      {
        r: 7.4,
        speed: 0.45,
        y: -0.8,
        angle: 5.2,
        label: 'EMAIL ↗',
        nodeR: 0.38,
        url: personal.email ? `mailto:${personal.email}` : '',
      },
    ],
    [],
  )

  useZoneArrival('core', () =>
    pulseArrival({ light: pulseLightRef, ring: largeRingRef }),
  )

  useFrame(({ clock }) => {
    if (innerRef.current) {
      innerRef.current.rotation.y += 0.003
    }
    if (innerMaterialRef.current) {
      // Slow breathing: the nucleus should look alive, not lit.
      innerMaterialRef.current.emissiveIntensity =
        TIER.LANDMARK + Math.sin(clock.elapsedTime * 0.7) * 0.45
    }
    if (outerRef.current) {
      outerRef.current.rotation.y -= 0.001
    }
    if (secondShellRef.current) {
      secondShellRef.current.rotation.y += 0.0005
      secondShellRef.current.rotation.z += 0.0003
    }
    if (largeRingRef.current) {
      largeRingRef.current.rotation.z += 0.0008
    }
    if (tiltedRingRef.current) {
      tiltedRingRef.current.rotation.z -= 0.0005
    }
    if (verticalRingRef.current) {
      verticalRingRef.current.rotation.y += 0.001
    }
    if (pulseLightRef.current) {
      pulseLightRef.current.intensity =
        0.8 + Math.sin(clock.elapsedTime * 0.5) * 0.4
    }
  })

  return (
    <group position={position} name="core-zone">
      <Sparkles
        count={60}
        size={0.6}
        speed={0.02}
        color="#00FFCC"
        opacity={0.45}
        scale={[26, 26, 26]}
        noise={1}
      />

      <mesh ref={innerRef} position={[0, 0, 0]}>
        <sphereGeometry args={[3.5, 48, 48]} />
        <meshStandardMaterial
          ref={innerMaterialRef}
          color="#00201a"
          emissive="#00FFCC"
          emissiveIntensity={TIER.LANDMARK}
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>

      <mesh ref={outerRef} position={[0, 0, 0]} rotation={[0.4, 0, 0]}>
        <sphereGeometry args={[4.6, 32, 32]} />
        <meshStandardMaterial
          color="#00FFCC"
          wireframe
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </mesh>

      <mesh ref={secondShellRef} position={[0, 0, 0]}>
        <sphereGeometry args={[5.8, 16, 16]} />
        <meshStandardMaterial
          color="#00FFCC"
          wireframe
          transparent
          opacity={0.05}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Vertical axis beam: marks the Core on the skyline and hints at the
          Skills zone above / Contact zone below. */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 190, 8]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#AAFFEE"
          emissiveIntensity={TIER.NAV}
          transparent
          opacity={0.32}
          depthWrite={false}
        />
      </mesh>

      <pointLight
        position={[0, 0, 0]}
        color="#00FFCC"
        intensity={5}
        distance={70}
        decay={2}
      />
      <pointLight
        ref={pulseLightRef}
        position={[0, 0, 0]}
        color="#4488FF"
        intensity={0.8}
        distance={90}
        decay={2}
      />

      <mesh ref={largeRingRef} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[11, 0.05, 8, 128]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#00FFCC"
          emissiveIntensity={TIER.NAV}
        />
      </mesh>

      <mesh ref={tiltedRingRef} position={[0, 0, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[15, 0.035, 8, 128]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#4488FF"
          emissiveIntensity={TIER.NAV * 0.8}
        />
      </mesh>

      <mesh ref={verticalRingRef} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[9, 0.04, 8, 128]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#00FFCC"
          emissiveIntensity={TIER.NAV * 0.7}
        />
      </mesh>

      {orbitNodes.map((config, index) => (
        <OrbitNode key={config.label} config={config} index={index} />
      ))}

      <Billboard position={[0, 9.4, 0]}>
        <Text
          font={FONT_URL}
          fontSize={1.6}
          color="#ffffff"
          anchorX="center"
        >
          {personal.name.toUpperCase()}
        </Text>
      </Billboard>

      <Billboard position={[0, 7.4, 0]}>
        <Text
          font={FONT_URL}
          fontSize={0.62}
          color="#00FFCC"
          anchorX="center"
        >
          {personal.tagline}
        </Text>
      </Billboard>

      {DIRECTION_LABELS.map((label) => (
        <Billboard key={label.text} position={label.position}>
          <Text
            font={FONT_URL}
            fontSize={0.8}
            color={label.color}
            fillOpacity={label.opacity}
            anchorX="center"
          >
            {label.text}
          </Text>
        </Billboard>
      ))}
    </group>
  )
}
