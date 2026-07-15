import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

export default function SkyVoid() {
  const { scene } = useThree()

  useEffect(() => {
    // SRS mandate: a pure black void. Darkness is the content — vastness comes
    // from isolated lights, scale contrast, and parallax, not from a lit sky.
    scene.background = new THREE.Color('#000000')
    scene.fog = new THREE.FogExp2('#000000', 0.004)

    return () => {
      scene.fog = null
    }
  }, [scene])

  return null
}
