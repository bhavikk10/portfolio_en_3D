import { Billboard, Sparkles, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import EnergyRing from '../primitives/EnergyRing'
import ExcitableGlowNode from '../primitives/ExcitableGlowNode'
import MonumentBase from '../primitives/MonumentBase'
import { TIER } from '../visualTiers'
import { useCorridorExcitement } from '../useCorridorExcitement'
import MindspaceMonument from './monuments/MindspaceMonument'
import NavisMonument from './monuments/NavisMonument'
import TuszMonument from './monuments/TuszMonument'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const SPIRE_HEIGHT = 26 // taller than standard islands (~18) — flagship scale

// Named flagships get a specialized monument; anything else keeps the generic spire.
const VARIANTS = {
  navis: NavisMonument,
  tusz: TuszMonument,
  mindspace: MindspaceMonument,
}

// Named flagships out-scale the standard islands; placeholders stay at 1.0.
// TUSZ runs bigger still — its EEG ring reads too small at the shared scale.
const VARIANT_SCALES = {
  navis: 1.45,
  tusz: 1.7,
  mindspace: 1.45,
}

/**
 * The generic flagship body: a tall crowned spire with orbiting rings and a ground
 * beacon. Still used by the undisclosed flagships (redacted, dimmer, slow-pulsing).
 */
function GenericFlagshipCore({ color, excitementRef, undisclosed }) {
  const spireRef = useRef(null)
  const crownRef = useRef(null)
  const crownMaterialRef = useRef(null)
  const lightRef = useRef(null)
  const ringGroupRef = useRef(null)

  const rings = useMemo(
    () => [
      { y: 5, radius: 5.5, speed: 0.006 },
      { y: 11, radius: 4.4, speed: -0.004 },
      { y: 17, radius: 3.2, speed: 0.0028 },
    ],
    [],
  )

  const baseCrownIntensity = undisclosed ? 0.9 : TIER.LANDMARK
  const basePulse = undisclosed ? 0.35 : 0.9

  useFrame(({ clock }) => {
    const value = excitementRef.current.value
    const t = clock.elapsedTime

    if (spireRef.current) spireRef.current.rotation.y += 0.0015
    if (ringGroupRef.current) ringGroupRef.current.rotation.y += 0.001 + value * 0.01

    if (crownRef.current) {
      const pulse = 1 + Math.sin(t * basePulse) * (undisclosed ? 0.06 : 0.18) + value * 0.4
      crownRef.current.scale.setScalar(pulse)
    }
    if (crownMaterialRef.current) {
      crownMaterialRef.current.emissiveIntensity =
        baseCrownIntensity + Math.sin(t * basePulse) * (undisclosed ? 0.15 : 0.4) + value * 2
    }
    if (lightRef.current) lightRef.current.intensity = (undisclosed ? 1.4 : 3.2) + value * 4
  })

  return (
    <group name="generic-flagship-core">
      <mesh ref={spireRef} position={[0, SPIRE_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[0.3, 1.4, SPIRE_HEIGHT, 6]} />
        <meshStandardMaterial
          color="#05080f"
          emissive={color}
          emissiveIntensity={undisclosed ? TIER.DECOR * 0.4 : TIER.DECOR}
          roughness={0.4}
          metalness={0.7}
          transparent
          opacity={undisclosed ? 0.7 : 0.9}
        />
      </mesh>

      <group ref={ringGroupRef}>
        {rings.map((ring, index) => (
          <EnergyRing
            key={`flagship-ring-${index}`}
            position={[0, ring.y, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            radius={ring.radius}
            tube={0.06}
            color={color}
            intensity={undisclosed ? TIER.DECOR : TIER.NAV}
            opacity={undisclosed ? 0.4 : 0.7}
            inner={false}
            spin={ring.speed}
          />
        ))}
      </group>

      <mesh ref={crownRef} position={[0, SPIRE_HEIGHT + 1.5, 0]}>
        <sphereGeometry args={[0.7, 20, 20]} />
        <meshStandardMaterial ref={crownMaterialRef} color="#000000" emissive={color} emissiveIntensity={baseCrownIntensity} />
      </mesh>
      <pointLight ref={lightRef} position={[0, SPIRE_HEIGHT + 1.5, 0]} color={color} intensity={undisclosed ? 1.4 : 3.2} distance={60} decay={1.5} />

      <ExcitableGlowNode
        excitementRef={excitementRef}
        position={[0, 2.4, 0]}
        radius={0.6}
        color={color}
        intensity={undisclosed ? 1 : 1.8}
        pulse
        pulseSpeed={undisclosed ? 0.4 : 0.7}
      />

      <Sparkles
        position={[0, SPIRE_HEIGHT * 0.5, 0]}
        count={undisclosed ? 18 : 40}
        size={0.6}
        speed={0.02}
        color={color}
        opacity={undisclosed ? 0.18 : 0.4}
        scale={[10, SPIRE_HEIGHT, 10]}
        noise={1}
      />
    </group>
  )
}

/**
 * Flagship island shell: base, title/status labels, and a body that is either a
 * specialized monument (NAVIS harbor, TUSZ EEG array) or the generic spire for the
 * two undisclosed slots.
 */
export default function FlagshipIsland({ island }) {
  const { id, label, status, color, position, tagline } = island
  const excitementRef = useCorridorExcitement(id)
  const undisclosed = status === 'undisclosed'
  const Variant = VARIANTS[id]
  const bodyScale = VARIANT_SCALES[id] || 1
  const labelBase = SPIRE_HEIGHT * bodyScale

  return (
    <group name={`flagship-${id}`} position={position}>
      <group scale={bodyScale}>
        <MonumentBase radius={6.5} color={color} height={0.5} nubs={8} />

        {Variant ? (
          <Variant color={color} excitementRef={excitementRef} />
        ) : (
          <GenericFlagshipCore color={color} excitementRef={excitementRef} undisclosed={undisclosed} />
        )}
      </group>

      {/* Title + status labels (positioned for the scaled monument). */}
      <Billboard position={[0, labelBase + 4, 0]}>
        <Text
          font={FONT_URL}
          fontSize={undisclosed ? 1.4 : 1.5}
          color={undisclosed ? '#5b6472' : color}
          anchorX="center"
          anchorY="middle"
          letterSpacing={undisclosed ? 0.3 : 0.05}
        >
          {undisclosed ? '▓▓▓▓▓▓' : label}
        </Text>
      </Billboard>
      <Billboard position={[0, labelBase + 2.6, 0]}>
        <Text
          font={FONT_URL}
          fontSize={0.58}
          color={undisclosed ? '#4a5260' : color}
          anchorX="center"
          anchorY="middle"
          fillOpacity={0.8}
        >
          {undisclosed
            ? 'SIGNAL DETECTED · UNDISCLOSED'
            : tagline || 'FLAGSHIP · DOSSIER IN PREPARATION'}
        </Text>
      </Billboard>
    </group>
  )
}
