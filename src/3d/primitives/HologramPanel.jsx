import { useEffect, useRef } from 'react'
import { Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

/**
 * A layered holographic panel: faint face + bright edge frame + optional header
 * strip and label, with a subtle brightness flicker. Replaces the flat single-plane
 * panels used for world holograms, corridor wall screens, and app windows so they
 * read as constructed surfaces rather than bare quads.
 */
export default function HologramPanel({
  width = 2.8,
  height = 1.4,
  color = '#00FFCC',
  label = null,
  opacity = 0.12,
  flicker = true,
  ...groupProps
}) {
  const faceRef = useRef(null)
  const seed = useRef(0)
  // Randomise the flicker phase after mount so it's not computed during render.
  useEffect(() => {
    seed.current = Math.random() * 6.28
  }, [])

  useFrame(({ clock }) => {
    if (!flicker || !faceRef.current) return
    const f = 0.85 + Math.sin(clock.elapsedTime * 3 + seed.current) * 0.12
    faceRef.current.material.opacity = opacity * f
  })

  const half = { w: width / 2, h: height / 2 }

  return (
    <group {...groupProps}>
      {/* Face. */}
      <mesh ref={faceRef}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Edge frame: four thin bars. */}
      {[
        { pos: [0, half.h, 0], size: [width, 0.03, 0.01] },
        { pos: [0, -half.h, 0], size: [width, 0.03, 0.01] },
        { pos: [-half.w, 0, 0], size: [0.03, height, 0.01] },
        { pos: [half.w, 0, 0], size: [0.03, height, 0.01] },
      ].map((bar, index) => (
        <mesh key={`frame-${index}`} position={bar.pos}>
          <boxGeometry args={bar.size} />
          <meshBasicMaterial color={color} transparent opacity={0.6} depthWrite={false} />
        </mesh>
      ))}

      {/* Header strip. */}
      <mesh position={[0, half.h - 0.14, 0.002]}>
        <planeGeometry args={[width, 0.12]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} depthWrite={false} />
      </mesh>

      {label && (
        <Text
          position={[0, 0, 0.01]}
          font={FONT_URL}
          fontSize={Math.min(0.22, height * 0.2)}
          color={color}
          anchorX="center"
          anchorY="middle"
          fillOpacity={0.8}
        >
          {label}
        </Text>
      )}
    </group>
  )
}
