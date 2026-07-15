import { useMemo, useRef } from 'react'
import { Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function SynapticLine({
  start,
  end,
  color = '#00FFCC',
  opacity = 0.4,
  animated = false,
}) {
  const lineRef = useRef()
  const points = useMemo(
    () => [new THREE.Vector3(...start), new THREE.Vector3(...end)],
    [end, start],
  )

  useFrame(({ clock }) => {
    if (!animated || !lineRef.current?.material) return
    lineRef.current.material.opacity =
      Math.sin(clock.elapsedTime * 1.2) * 0.15 + opacity
  })

  return (
    <Line
      ref={lineRef}
      points={points}
      color={color}
      lineWidth={1}
      transparent
      opacity={opacity}
    />
  )
}
