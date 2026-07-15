import { TIER } from '../visualTiers'

/**
 * A tapered shaft topped with a glowing node, with an optional halo ring and base
 * nub. Standardises the route pylons, antenna masts, and beacon poles scattered
 * through the world into one readable vertical marker.
 */
export default function BeaconTower({
  height = 6,
  color = '#00FFCC',
  intensity = TIER.NAV,
  nodeRadius = 0.22,
  base = true,
  ...groupProps
}) {
  return (
    <group {...groupProps}>
      {base && (
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.28, 0.36, 0.16, 8]} />
          <meshStandardMaterial
            color="#050a12"
            emissive={color}
            emissiveIntensity={TIER.DECOR * 0.4}
            roughness={0.8}
            metalness={0.1}
          />
        </mesh>
      )}

      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.05, 0.1, height, 6]} />
        <meshStandardMaterial
          color="#03070f"
          emissive={color}
          emissiveIntensity={intensity * 0.4}
          roughness={0.4}
          metalness={0.7}
          transparent
          opacity={0.9}
        />
      </mesh>

      <mesh position={[0, height, 0]}>
        <sphereGeometry args={[nodeRadius, 12, 12]} />
        <meshStandardMaterial color="#000000" emissive={color} emissiveIntensity={intensity} />
      </mesh>
    </group>
  )
}
