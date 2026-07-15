import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import GlowNode from './GlowNode'

/**
 * A GlowNode that swells with a corridor/island's excitement level (see
 * useCorridorExcitement). The scale is driven per-frame from the ref so opening a
 * project's panel visibly energises its centrepiece without any re-render.
 */
export default function ExcitableGlowNode({ excitementRef, swell = 0.5, ...glowNodeProps }) {
  const groupRef = useRef(null)

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.scale.setScalar(1 + excitementRef.current.value * swell)
    }
  })

  return (
    <group ref={groupRef}>
      <GlowNode {...glowNodeProps} />
    </group>
  )
}
