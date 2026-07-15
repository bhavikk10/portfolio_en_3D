import { useMemo } from 'react'
import EnergyRing from './EnergyRing'
import { TIER } from '../visualTiers'

/**
 * A layered platform base: a wide low plinth, an inset darker tier, a glowing rim
 * ring, and edge nubs. The stacking reads as a bevelled, machined structure rather
 * than a single raw cylinder — the cheap way to kill the "primitive geometry" look
 * under a landmark.
 */
export default function MonumentBase({
  radius = 3.4,
  color = '#00FFCC',
  height = 0.35,
  nubs = 6,
  ...groupProps
}) {
  const nubPositions = useMemo(
    () =>
      Array.from({ length: nubs }, (_, index) => {
        const angle = (index / nubs) * Math.PI * 2
        return [Math.cos(angle) * radius * 0.92, height * 0.5, Math.sin(angle) * radius * 0.92]
      }),
    [nubs, radius, height],
  )

  return (
    <group {...groupProps}>
      {/* Wide matte plinth. */}
      <mesh position={[0, -height * 0.5, 0]}>
        <cylinderGeometry args={[radius, radius * 1.12, height, 48]} />
        <meshStandardMaterial
          color="#050a12"
          emissive={color}
          emissiveIntensity={TIER.DECOR * 0.2}
          roughness={0.8}
          metalness={0.1}
        />
      </mesh>

      {/* Inset machined tier. */}
      <mesh position={[0, height * 0.25, 0]}>
        <cylinderGeometry args={[radius * 0.7, radius * 0.82, height * 0.7, 32]} />
        <meshStandardMaterial
          color="#0a1420"
          emissive={color}
          emissiveIntensity={TIER.DECOR * 0.4}
          roughness={0.35}
          metalness={0.7}
        />
      </mesh>

      {/* Glowing rim. */}
      <EnergyRing
        position={[0, height * 0.6, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        radius={radius * 0.95}
        tube={0.04}
        color={color}
        intensity={TIER.NAV}
        opacity={0.5}
        inner={false}
        spin={0.0015}
      />

      {nubPositions.map((position, index) => (
        <mesh key={`monument-nub-${index}`} position={position}>
          <boxGeometry args={[0.16, height * 1.4, 0.16]} />
          <meshStandardMaterial
            color="#000000"
            emissive={color}
            emissiveIntensity={TIER.NAV * 0.7}
          />
        </mesh>
      ))}
    </group>
  )
}
