import { Billboard, Instance, Instances, Line, Sparkles, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { decorativeAssets, discoveries } from '../data/discoveries.config'
import useWorldStore from '../store/useWorldStore'
import { seededRandom } from '../utils/seededRandom'
import BeaconTower from './primitives/BeaconTower'
import HologramPanel from './primitives/HologramPanel'
import { DECOR_LINE_COLOR, TIER } from './visualTiers'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

// Ground cone markers reinforce the walkable routes. Standard corridors + the
// NAVIS cardinal axis only — diagonal flagships rely on their route lines to avoid
// cluttering the hub floor.
const ROUTES = [
  { color: '#00FFCC', points: [[0, 0.08, 0], [45, 0.08, 0], [100, 0.08, 0], [135, 0.08, 0]] },
  { color: '#4488FF', points: [[0, 0.1, 0], [-45, 0.1, 0], [-100, 0.1, 0], [-135, 0.1, 0]] },
  { color: '#AADDFF', points: [[0, 0.14, 0], [30, 0.14, -30], [70, 0.14, -70], [100, 0.14, -100]] },
  { color: '#38BDF8', points: [[0, 0.12, 0], [0, 0.12, 60], [0, 0.12, 120], [0, 0.12, 170]] },
]

const ANTENNA_BASES = [
  [-78, 0, -68],
  [78, 0, -74],
  [-88, 0, 44],
  [68, 0, 82],
]

function DiscoveryBeacon({ discovery }) {
  const groupRef = useRef(null)
  const coreRef = useRef(null)
  const ringRef = useRef(null)
  const shockwaveRef = useRef(null)
  const shockwaveMaterialRef = useRef(null)
  const setHoveredDiscovery = useWorldStore((state) => state.setHoveredDiscovery)
  const setActiveDiscovery = useWorldStore((state) => state.setActiveDiscovery)

  // A ring expands outward from the beacon the moment it is inspected — the world
  // acknowledges the interaction instead of only the DOM card appearing.
  useEffect(
    () =>
      useWorldStore.subscribe((state, previous) => {
        if (state.activeDiscovery === previous.activeDiscovery) return
        if (state.activeDiscovery !== discovery.id) return
        if (!shockwaveRef.current || !shockwaveMaterialRef.current) return

        gsap.killTweensOf(shockwaveRef.current.scale)
        gsap.killTweensOf(shockwaveMaterialRef.current)
        gsap.fromTo(
          shockwaveRef.current.scale,
          { x: 0.3, y: 0.3, z: 0.3 },
          { x: 4, y: 4, z: 4, duration: 1.1, ease: 'power2.out' },
        )
        gsap.fromTo(
          shockwaveMaterialRef.current,
          { opacity: 0.7 },
          { opacity: 0, duration: 1.1, ease: 'power2.out' },
        )
      }),
    [discovery.id],
  )

  useFrame(({ clock }) => {
    const pulse = 1 + Math.sin(clock.elapsedTime * 1.5) * 0.12

    if (coreRef.current) {
      coreRef.current.scale.setScalar(pulse)
      coreRef.current.material.emissiveIntensity = 0.9 + pulse * 0.25
    }

    if (ringRef.current) {
      ringRef.current.rotation.y += 0.012
      ringRef.current.rotation.z -= 0.006
    }
  })

  return (
    <group
      ref={groupRef}
      position={discovery.position}
      onPointerOver={(event) => {
        event.stopPropagation()
        document.body.style.cursor = 'pointer'
        setHoveredDiscovery(discovery.id)
      }}
      onPointerOut={(event) => {
        event.stopPropagation()
        document.body.style.cursor = 'auto'
        setHoveredDiscovery(null)
      }}
      onClick={(event) => {
        event.stopPropagation()
        setActiveDiscovery(discovery.id)
      }}
    >
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.025, 8, 64]} />
        <meshStandardMaterial
          color="#000000"
          emissive={discovery.color}
          emissiveIntensity={0.6}
          transparent
          opacity={0.45}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={shockwaveRef} rotation={[Math.PI / 2, 0, 0]} scale={0.3}>
        <torusGeometry args={[1.15, 0.05, 8, 64]} />
        <meshStandardMaterial
          ref={shockwaveMaterialRef}
          color="#000000"
          emissive={discovery.color}
          emissiveIntensity={1.6}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.34, 16, 16]} />
        <meshStandardMaterial
          color="#000000"
          emissive={discovery.color}
          emissiveIntensity={1.05}
        />
      </mesh>
      <mesh position={[0, -1.05, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 2.1, 5]} />
        <meshStandardMaterial
          color="#000000"
          emissive={discovery.color}
          emissiveIntensity={0.35}
          transparent
          opacity={0.6}
        />
      </mesh>
      <Billboard position={[0, 1.2, 0]}>
        <Text
          font={FONT_URL}
          fontSize={0.22}
          color={discovery.color}
          anchorX="center"
          fillOpacity={0.7}
        >
          {discovery.title.toUpperCase()}
        </Text>
      </Billboard>
    </group>
  )
}

function ResearchStation({ asset }) {
  const groupRef = useRef(null)
  const ringRef = useRef(null)
  const panels = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2
        return {
          position: [Math.cos(angle) * 3.6, 0.15 + (index % 2) * 0.45, Math.sin(angle) * 3.6],
          rotation: [0, -angle, 0],
        }
      }),
    [],
  )

  useFrame(() => {
    if (groupRef.current) groupRef.current.rotation.y += 0.0008
    if (ringRef.current) ringRef.current.rotation.z += 0.004
  })

  return (
    <group ref={groupRef} position={asset.position} name={`density-station-${asset.id}`}>
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[4.6, 5.4, 0.35, 8]} />
        <meshStandardMaterial color="#030811" emissive={asset.color} emissiveIntensity={0.08} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.3, 1]} />
        <meshStandardMaterial
          color="#000000"
          emissive={asset.color}
          emissiveIntensity={0.55}
          wireframe
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.4, 0.035, 8, 96]} />
        <meshStandardMaterial
          color="#000000"
          emissive={asset.color}
          emissiveIntensity={0.5}
          transparent
          opacity={0.5}
        />
      </mesh>
      {panels.map((panel, index) => (
        <mesh
          key={`${asset.id}-panel-${index}`}
          position={panel.position}
          rotation={panel.rotation}
        >
          <boxGeometry args={[1.1, 0.05, 0.72]} />
          <meshStandardMaterial
            color="#06101b"
            emissive={asset.color}
            emissiveIntensity={0.16}
            transparent
            opacity={0.74}
          />
        </mesh>
      ))}
      <Sparkles
        count={36}
        size={0.35}
        speed={0.018}
        color={asset.color}
        opacity={0.25}
        scale={[9, 5, 9]}
        noise={0.8}
      />
    </group>
  )
}

function AntennaField() {
  const antennas = useMemo(
    () =>
      ANTENNA_BASES.flatMap((base, baseIndex) =>
        Array.from({ length: 9 }, (_, index) => {
          const localX = seededRandom(`antenna-${baseIndex}-x`, index) * 22 - 11
          const localZ = seededRandom(`antenna-${baseIndex}-z`, index) * 22 - 11
          return {
            position: [base[0] + localX, 2.2, base[2] + localZ],
            height: 3 + seededRandom(`antenna-${baseIndex}-h`, index) * 7,
            color: baseIndex % 2 === 0 ? '#4488FF' : '#00FFCC',
          }
        }),
      ),
    [],
  )

  return (
    <group name="antenna-fields">
      {antennas.map((antenna, index) => (
        <BeaconTower
          key={`antenna-${index}`}
          position={antenna.position}
          height={antenna.height}
          color={antenna.color}
          intensity={TIER.DECOR}
          nodeRadius={0.14}
          base={false}
        />
      ))}
    </group>
  )
}

function RouteMarkers() {
  const markers = useMemo(
    () =>
      ROUTES.flatMap((route, routeIndex) =>
        Array.from({ length: 14 }, (_, index) => {
          const t = (index + 1) / 15
          const segment = Math.min(route.points.length - 2, Math.floor(t * (route.points.length - 1)))
          const localT = t * (route.points.length - 1) - segment
          const start = route.points[segment]
          const end = route.points[segment + 1]

          return {
            color: route.color,
            position: [
              start[0] + (end[0] - start[0]) * localT,
              0.45,
              start[2] + (end[2] - start[2]) * localT,
            ],
            rotation: [0, routeIndex === 3 ? -Math.PI / 4 : routeIndex === 1 ? Math.PI / 2 : 0, 0],
          }
        }),
      ),
    [],
  )

  return (
    <group name="route-markers">
      {/* The animated routes live in OpenWorldHub now; here we keep only the
          ground cone markers that reinforce the walkable path. */}
      {markers.map((marker, index) => (
        <mesh key={`route-marker-${index}`} position={marker.position} rotation={marker.rotation}>
          <coneGeometry args={[0.28, 0.85, 3]} />
          <meshStandardMaterial
            color="#000000"
            emissive={marker.color}
            emissiveIntensity={0.26}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
    </group>
  )
}

function CableBundles() {
  // Decorative infrastructure: neutral blue-grey, not zone colours. Colour is
  // reserved for routes and gates so it always means "this leads somewhere".
  const cables = useMemo(
    () => [
      { points: [[-72, 8, -112], [-34, 3, -58], [0, 1, 0], [92, 8, 58]] },
      { points: [[-94, 9, 70], [-42, 2, 40], [0, 1.4, 0], [78, 5, -74]] },
      { points: [[-100, 6, -18], [-30, 2, -12], [35, 2, -18], [100, 7, -40]] },
      { points: [[-50, 4, 112], [0, 2, 72], [36, 2, 34], [82, 4, 12]] },
    ],
    [],
  )

  return (
    <group name="synaptic-cable-bundles">
      {cables.map((cable, index) => (
        <Line
          key={`density-cable-${index}`}
          points={cable.points}
          color={DECOR_LINE_COLOR}
          lineWidth={0.5}
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      ))}
    </group>
  )
}

function HologramPanels() {
  const panels = useMemo(
    () =>
      Array.from({ length: 18 }, (_, index) => {
        const ring = index % 3
        const angle = seededRandom('hologram-angle', index) * Math.PI * 2
        // Kept clear of the hub so landmarks own their negative space.
        const radius = 62 + ring * 32
        return {
          position: [
            Math.cos(angle) * radius,
            3 + seededRandom('hologram-y', index) * 12,
            Math.sin(angle) * radius,
          ],
          rotation: [0, -angle + Math.PI / 2, 0],
          color: index % 3 === 0 ? '#00FFCC' : index % 3 === 1 ? '#4488FF' : '#AADDFF',
        }
      }),
    [],
  )

  return (
    <group name="hologram-panels">
      {panels.map((panel, index) => (
        <HologramPanel
          key={`hologram-panel-${index}`}
          position={panel.position}
          rotation={panel.rotation}
          width={2.8}
          height={1.4}
          color={panel.color}
          opacity={0.14}
        />
      ))}
    </group>
  )
}

function DebrisField() {
  const debris = useMemo(
    () =>
      Array.from({ length: 120 }, (_, index) => {
        const angle = seededRandom('debris-angle', index) * Math.PI * 2
        const radius = 75 + seededRandom('debris-radius', index) * 120
        return {
          position: [
            Math.cos(angle) * radius,
            -6 + seededRandom('debris-y', index) * 32,
            Math.sin(angle) * radius,
          ],
          scale: 0.28 + seededRandom('debris-scale', index) * 0.9,
          color: index % 4 === 0 ? '#00FFCC' : '#334466',
        }
      }),
    [],
  )

  return (
    <Instances limit={debris.length} name="debris-clusters">
      <octahedronGeometry args={[0.22, 0]} />
      <meshStandardMaterial color="#000000" emissive="#334466" emissiveIntensity={0.18} />
      {debris.map((piece, index) => (
        <Instance
          key={`debris-${index}`}
          position={piece.position}
          scale={piece.scale}
          color={piece.color}
        />
      ))}
    </Instances>
  )
}

export default function WorldDensity() {
  // Drop the heaviest decorative layers on mobile.
  const isMobile = useWorldStore.getState().isMobile

  return (
    <group name="world-density">
      <RouteMarkers />
      <CableBundles />
      <AntennaField />
      {!isMobile && <HologramPanels />}
      {!isMobile && <DebrisField />}
      {decorativeAssets.map((asset) => (
        <ResearchStation key={asset.id} asset={asset} />
      ))}
      {discoveries.map((discovery) => (
        <DiscoveryBeacon key={discovery.id} discovery={discovery} />
      ))}
    </group>
  )
}
