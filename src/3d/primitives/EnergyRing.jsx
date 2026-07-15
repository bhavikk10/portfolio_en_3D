import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { TIER } from '../visualTiers'

/**
 * A glowing ring with a fainter counter-rotating inner companion. Standardises the
 * dozens of one-off tori across the world (hub gates, gateway silhouettes, beacon
 * halos, monument rings) into one layered, consistent shape.
 */
export default function EnergyRing({
  radius = 3,
  tube = 0.06,
  color = '#00FFCC',
  intensity = TIER.NAV,
  opacity = 0.55,
  spin = 0.004,
  inner = true,
  verticalScale = 1,
  ...groupProps
}) {
  const mainRef = useRef(null)
  const innerRef = useRef(null)

  useFrame(() => {
    if (mainRef.current) mainRef.current.rotation.z += spin
    if (innerRef.current) innerRef.current.rotation.z -= spin * 1.4
  })

  return (
    <group scale={[1, verticalScale, 1]} {...groupProps}>
      <mesh ref={mainRef}>
        <torusGeometry args={[radius, tube, 10, 128]} />
        <meshStandardMaterial
          color="#000000"
          emissive={color}
          emissiveIntensity={intensity}
          transparent
          opacity={opacity}
          depthWrite={false}
        />
      </mesh>
      {inner && (
        <mesh ref={innerRef}>
          <torusGeometry args={[radius * 0.82, tube * 0.6, 8, 96]} />
          <meshStandardMaterial
            color="#000000"
            emissive={color}
            emissiveIntensity={intensity * 0.5}
            transparent
            opacity={opacity * 0.5}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}
