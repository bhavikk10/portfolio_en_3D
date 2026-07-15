import { useRef } from 'react'
import { Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

/**
 * A navigation route drawn as dashes that flow toward the destination.
 *
 * drei's <Line> exposes the underlying LineMaterial, so animating `dashOffset`
 * gives directional motion for free — no per-frame geometry work. Negative speed
 * runs the flow from the first point toward the last.
 */
export default function RouteLine({
  points,
  color = '#00FFCC',
  lineWidth = 2,
  opacity = 0.7,
  dashSize = 1.6,
  gapSize = 2.4,
  speed = 4,
  ...rest
}) {
  const lineRef = useRef(null)

  useFrame((_, delta) => {
    const material = lineRef.current?.material
    if (material) material.dashOffset -= delta * speed
  })

  return (
    <Line
      ref={lineRef}
      points={points}
      color={color}
      lineWidth={lineWidth}
      transparent
      opacity={opacity}
      depthWrite={false}
      dashed
      dashSize={dashSize}
      gapSize={gapSize}
      {...rest}
    />
  )
}
