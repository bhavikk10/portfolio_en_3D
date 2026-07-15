import { useEffect, useRef } from 'react'
import { Billboard, Sparkles, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import useWorldStore from '../../store/useWorldStore'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const ENTRY_RINGS = [
  {
    position: [0, 0.05, 20],
    emissiveIntensity: 0.3,
    opacity: 0.4,
  },
  {
    position: [0, 0.05, 35],
    emissiveIntensity: 0.2,
    opacity: 0.25,
  },
  {
    position: [0, 0.05, 50],
    emissiveIntensity: 0.15,
    opacity: 0.15,
  },
]

export default function Zone_Entry({ position }) {
  const attractNodeRef = useRef()
  const entryTextRef = useRef()
  const subTextRef = useRef()
  const ringRefs = useRef([])

  // Threshold moment: the first time the player leaves the Entry void, the portal
  // rings flare and expand outward — a one-shot "you have entered the mind" beat.
  useEffect(() => {
    let fired = false
    return useWorldStore.subscribe((state, previous) => {
      if (fired) return
      if (previous.currentZone !== 'entry' || state.currentZone === 'entry') return
      fired = true
      ringRefs.current.forEach((ring, index) => {
        if (!ring) return
        gsap.killTweensOf(ring.scale)
        gsap.fromTo(
          ring.scale,
          { x: 1, y: 1, z: 1 },
          { x: 2.4, y: 2.4, z: 2.4, duration: 1.6 + index * 0.2, ease: 'power2.out' },
        )
        if (ring.material) {
          gsap.fromTo(
            ring.material,
            { emissiveIntensity: 2.4, opacity: 0.8 },
            { emissiveIntensity: 0.2, opacity: 0, duration: 1.8 + index * 0.2, ease: 'power2.out' },
          )
        }
      })
    })
  }, [])

  useEffect(() => {
    const tweens = []

    if (entryTextRef.current?.material) {
      entryTextRef.current.material.transparent = true
      entryTextRef.current.material.opacity = 0
      tweens.push(
        gsap.to(entryTextRef.current.material, {
          opacity: 1,
          delay: 2,
          duration: 1.5,
          ease: 'power2.out',
        }),
      )
    }

    if (subTextRef.current?.material) {
      subTextRef.current.material.transparent = true
      subTextRef.current.material.opacity = 0
      tweens.push(
        gsap.to(subTextRef.current.material, {
          opacity: 0.7,
          delay: 3.5,
          duration: 1,
          ease: 'power2.out',
        }),
      )
    }

    return () => tweens.forEach((tween) => tween.kill())
  }, [])

  useFrame(({ clock }) => {
    if (!attractNodeRef.current) return
    const scale = 1 + Math.sin(clock.elapsedTime * 0.8) * 0.12
    attractNodeRef.current.scale.setScalar(scale)
  })

  return (
    <group position={position} name="entry-zone">
      <Sparkles
        count={80}
        size={0.3}
        speed={0.04}
        color="#99AABB"
        scale={[70, 40, 70]}
      />

      <mesh ref={attractNodeRef} position={[0, 1.7, 50]}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#00FFCC"
          emissiveIntensity={1.8}
        />
      </mesh>
      <pointLight
        position={[0, 1.7, 50]}
        color="#00FFCC"
        intensity={1.5}
        distance={25}
        decay={2}
      />
      <pointLight
        position={[0, 0, 60]}
        color="#00FFCC"
        intensity={0.6}
        distance={80}
        decay={1.5}
      />

      <Sparkles
        position={[0, 1.7, 50]}
        count={12}
        size={0.8}
        speed={0.03}
        color="#00FFCC"
        opacity={0.5}
        scale={[4, 4, 4]}
        noise={1}
      />

      {ENTRY_RINGS.map((ring, index) => (
        <mesh
          key={ring.position[2]}
          ref={(node) => {
            ringRefs.current[index] = node
          }}
          position={ring.position}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[3, 0.02, 6, 64]} />
          <meshStandardMaterial
            color="#000000"
            emissive="#00FFCC"
            emissiveIntensity={ring.emissiveIntensity}
            transparent
            opacity={ring.opacity}
          />
        </mesh>
      ))}

      <Billboard position={[0, 4.5, 50]}>
        <Text
          ref={entryTextRef}
          font={FONT_URL}
          fontSize={1.2}
          color="#ffffff"
          anchorX="center"
        >
          Enter the Mind.
        </Text>
      </Billboard>

      <Billboard position={[0, 2.8, 50]}>
        <Text
          ref={subTextRef}
          font={FONT_URL}
          fontSize={0.38}
          color="#445566"
          anchorX="center"
        >
          WASD  ·  MOUSE LOOK  ·  SPACE TO FLY
        </Text>
      </Billboard>
    </group>
  )
}
