import { useRef } from 'react'
import { Billboard, Text } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const LABEL_SIZE = {
  title: 1.1,
  sub: 0.42,
  micro: 0.22,
}

/**
 * Standardised world-space label: billboarded Space Mono at one of three sizes,
 * with an optional distance fade so far-off labels don't clutter the void. Use
 * this instead of hand-rolling <Billboard><Text> so typography stays consistent.
 */
export default function FloatingLabel({
  children,
  position,
  size = 'sub',
  color = '#00FFCC',
  opacity = 0.75,
  fadeNear = null,
  fadeFar = null,
  anchorX = 'center',
}) {
  const { camera } = useThree()
  const textRef = useRef(null)
  const frame = useRef(0)
  const fontSize = typeof size === 'number' ? size : LABEL_SIZE[size] ?? LABEL_SIZE.sub

  useFrame(() => {
    if (fadeNear === null || !textRef.current?.material) return
    frame.current += 1
    if (frame.current % 8 !== 0) return

    const dx = camera.position.x - position[0]
    const dz = camera.position.z - position[2]
    const distance = Math.hypot(dx, dz)
    const far = fadeFar ?? fadeNear + 40
    // Full opacity within fadeNear, gone past `far`.
    const t = 1 - Math.min(1, Math.max(0, (distance - fadeNear) / (far - fadeNear)))
    textRef.current.material.opacity += (t * opacity - textRef.current.material.opacity) * 0.2
  })

  return (
    <Billboard position={position}>
      <Text
        ref={textRef}
        font={FONT_URL}
        fontSize={fontSize}
        color={color}
        anchorX={anchorX}
        anchorY="middle"
        fillOpacity={opacity}
        material-transparent={fadeNear !== null}
      >
        {children}
      </Text>
    </Billboard>
  )
}
