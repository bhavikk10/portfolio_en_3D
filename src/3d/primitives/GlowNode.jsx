import { useEffect, useRef } from 'react'
import { Billboard, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

export default function GlowNode({
  position,
  radius = 0.4,
  color = '#00FFCC',
  intensity = 1.0,
  pulse = false,
  pulseSpeed = 1.0,
  pulseAmount = 0.1,
  onClick = null,
  onHover = null,
  label = null,
  labelOffset = [0, 0.8, 0],
}) {
  const meshRef = useRef()

  useFrame(({ clock }) => {
    if (!pulse || !meshRef.current) return

    const scale =
      1.0 + Math.sin(clock.elapsedTime * pulseSpeed) * pulseAmount
    meshRef.current.scale.setScalar(scale)
  })

  useEffect(
    () => () => {
      document.body.style.cursor = 'auto'
    },
    [],
  )

  const handlePointerOver = () => {
    document.body.style.cursor = 'pointer'
    if (onHover) onHover()
  }

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto'
  }

  const handleClick = (event) => {
    if (onClick) onClick(event)
  }

  return (
    <group position={position}>
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[radius, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={intensity}
        />
      </mesh>
      {label && (
        <Billboard position={labelOffset}>
          <Text
            font={FONT_URL}
            fontSize={0.35}
            color={color}
            anchorX="center"
          >
            {label}
          </Text>
        </Billboard>
      )}
    </group>
  )
}
