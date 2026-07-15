import { Billboard, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import BeaconTower from './primitives/BeaconTower'
import RouteLine from './primitives/RouteLine'
import { TIER } from './visualTiers'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const PATH_POINTS = [
  [0, 0.35, -160],
  [0, 0.35, -128],
  [0, 0.35, -96],
  [0, 0.35, -64],
  [0, 0.35, -32],
  [0, 0.35, 0],
]

const BEACONS = [
  { position: [0, 1.2, -136], label: 'SIGNAL 01' },
  { position: [0, 1.2, -104], label: 'SIGNAL 02' },
  { position: [0, 1.2, -72], label: 'SIGNAL 03' },
  { position: [0, 1.2, -40], label: 'SIGNAL 04' },
  { position: [0, 1.2, -12], label: 'CORE SIGNAL' },
]

const PYLON_SPACING = 24
const PYLON_OFFSET_X = 7
const PYLON_HEIGHT = 6

function RouteBeacon({ beacon, index }) {
  const ringRef = useRef(null)
  const coreRef = useRef(null)

  useFrame(({ clock }) => {
    const pulse = 1 + Math.sin(clock.elapsedTime * 1.1 + index * 0.7) * 0.18

    if (ringRef.current) {
      ringRef.current.rotation.z += 0.01
      ringRef.current.scale.setScalar(pulse)
    }

    if (coreRef.current) {
      coreRef.current.material.emissiveIntensity = TIER.NAV + pulse * 0.5
    }
  })

  return (
    <group position={beacon.position}>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.035, 8, 64]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#00FFCC"
          emissiveIntensity={TIER.NAV}
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color="#000000" emissive="#00FFCC" emissiveIntensity={TIER.NAV} />
      </mesh>
      <Billboard position={[0, 0.95, 0]}>
        <Text
          font={FONT_URL}
          fontSize={0.22}
          color="#00FFCC"
          anchorX="center"
          fillOpacity={0.55}
        >
          {beacon.label}
        </Text>
      </Billboard>
    </group>
  )
}

/**
 * Emissive markers flanking the approach. Their real job is to guarantee something
 * is on screen during the long Entry -> Core traversal, which used to render as
 * several seconds of pure black.
 */
function RoutePylons() {
  const pylons = useMemo(() => {
    const startZ = PATH_POINTS[0][2]
    const endZ = PATH_POINTS[PATH_POINTS.length - 1][2]
    const count = Math.floor((endZ - startZ) / PYLON_SPACING)

    return Array.from({ length: count }, (_, index) => {
      const z = startZ + (index + 1) * PYLON_SPACING
      // Brighten as the player nears the Core.
      const proximity = (z - startZ) / (endZ - startZ)
      return { z, intensity: TIER.DECOR + proximity * (TIER.NAV - TIER.DECOR) }
    })
  }, [])

  return (
    <group name="route-pylons">
      {pylons.flatMap(({ z, intensity }) =>
        [-PYLON_OFFSET_X, PYLON_OFFSET_X].map((x) => (
          <BeaconTower
            key={`pylon-${z}-${x}`}
            position={[x, 0, z]}
            height={PYLON_HEIGHT}
            color="#00FFCC"
            intensity={intensity}
            nodeRadius={0.22}
          />
        )),
      )}
    </group>
  )
}

export default function NavigationPath() {
  const elevatedPath = useMemo(
    () => PATH_POINTS.map(([x, y, z]) => [x, y + 0.12, z]),
    [],
  )

  return (
    <group name="navigation-path">
      <RouteLine points={PATH_POINTS} color="#00FFCC" lineWidth={2.5} opacity={0.75} speed={5} />
      <RouteLine
        points={elevatedPath}
        color="#AADDFF"
        lineWidth={1}
        opacity={0.3}
        dashSize={0.8}
        gapSize={3.2}
        speed={2.5}
      />

      <RoutePylons />

      {BEACONS.map((beacon, index) => (
        <RouteBeacon key={beacon.label} beacon={beacon} index={index} />
      ))}

      <Billboard position={[0, 3.4, -82]}>
        <Text
          font={FONT_URL}
          fontSize={0.44}
          color="#00FFCC"
          anchorX="center"
          fillOpacity={0.6}
        >
          FOLLOW THE CYAN SIGNAL TO THE CORE
        </Text>
      </Billboard>
    </group>
  )
}
