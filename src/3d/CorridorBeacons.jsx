import { Billboard, Text } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import useWorldStore from '../store/useWorldStore'

const beacons = [
  { id: 'rag', pos: [110, 0, 0], color: '#00FFCC', label: 'PDF INTELLIGENCE' },
  { id: 'retail_ml', pos: [-110, 0, 0], color: '#4488FF', label: 'RETAIL ML' },
  { id: 'web', pos: [75, 0, -75], color: '#AADDFF', label: 'WEB & APPS' },
]

function animateMaterial(material, values) {
  if (!material) return
  gsap.killTweensOf(material)
  gsap.to(material, { duration: 0.45, ease: 'power2.out', ...values })
}

function CorridorBeacon({ id, pos, color, label }) {
  const { camera } = useThree()
  const frameRef = useRef(0)
  const activeRef = useRef(false)
  const pulseSpeedRef = useRef({ value: 0.9 })
  const ringRef = useRef(null)
  const sphereRef = useRef(null)
  const ringMaterialRef = useRef(null)
  const sphereMaterialRef = useRef(null)
  const beamMaterialRef = useRef(null)
  const labelRef = useRef(null)
  const beamRef = useRef(null)

  // When this project's panel opens, kick the beam bright then let it settle —
  // the inspected landmark visibly responds to being opened.
  useEffect(
    () =>
      useWorldStore.subscribe((state, previous) => {
        if (state.activeCorridor === previous.activeCorridor) return
        if (state.activeCorridor !== id) return
        if (!beamMaterialRef.current || !beamRef.current) return

        gsap.killTweensOf(beamMaterialRef.current)
        gsap.fromTo(
          beamMaterialRef.current,
          { opacity: 0.9, emissiveIntensity: 2.4 },
          { opacity: 0.4, emissiveIntensity: 0.6, duration: 1.4, ease: 'power2.out' },
        )
        gsap.killTweensOf(beamRef.current.scale)
        gsap.fromTo(
          beamRef.current.scale,
          { x: 3, z: 3 },
          { x: 1, z: 1, duration: 1.2, ease: 'power2.out' },
        )
      }),
    [id],
  )

  useFrame(({ clock }) => {
    if (ringRef.current) ringRef.current.rotation.z += 0.005

    if (activeRef.current && sphereRef.current) {
      const pulse =
        1 + Math.sin(clock.elapsedTime * pulseSpeedRef.current.value) * 0.12
      sphereRef.current.scale.setScalar(pulse)
    } else if (sphereRef.current) {
      sphereRef.current.scale.setScalar(1)
    }

    frameRef.current += 1
    if (frameRef.current % 5 !== 0) return

    const dx = camera.position.x - pos[0]
    const dy = camera.position.y - pos[1]
    const dz = camera.position.z - pos[2]
    const isActive = dx * dx + dy * dy + dz * dz < 25 * 25

    if (isActive === activeRef.current) return
    activeRef.current = isActive

    animateMaterial(ringMaterialRef.current, { emissiveIntensity: isActive ? 0.8 : 0.2 })
    animateMaterial(sphereMaterialRef.current, { emissiveIntensity: isActive ? 1.5 : 0.4 })
    animateMaterial(beamMaterialRef.current, { opacity: isActive ? 0.4 : 0 })

    if (ringRef.current) {
      gsap.killTweensOf(ringRef.current.scale)
      gsap.to(ringRef.current.scale, {
        x: isActive ? 1.3 : 1,
        y: isActive ? 1.3 : 1,
        z: isActive ? 1.3 : 1,
        duration: 0.5,
        ease: isActive ? 'back.out(1.7)' : 'power2.out',
      })
    }

    gsap.killTweensOf(pulseSpeedRef.current)
    gsap.to(pulseSpeedRef.current, {
      value: isActive ? 2 : 0.9,
      duration: 0.35,
      ease: 'power2.out',
    })

    if (labelRef.current?.material) {
      animateMaterial(labelRef.current.material, { opacity: isActive ? 0.9 : 0.3 })
    }
  })

  return (
    <group name={`corridor-beacon-${label.toLowerCase().replaceAll(' ', '-')}`}>
      <mesh ref={ringRef} position={pos} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.8, 0.04, 8, 64]} />
        <meshStandardMaterial
          ref={ringMaterialRef}
          color="#000"
          emissive={color}
          emissiveIntensity={0.2}
          transparent
          opacity={0.75}
        />
      </mesh>

      <mesh ref={sphereRef} position={[pos[0], pos[1] + 1.5, pos[2]]}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial
          ref={sphereMaterialRef}
          color="#000"
          emissive={color}
          emissiveIntensity={0.4}
        />
      </mesh>

      <mesh ref={beamRef} position={[pos[0], pos[1] + 10, pos[2]]}>
        <cylinderGeometry args={[0.02, 0.02, 20, 6]} />
        <meshStandardMaterial
          ref={beamMaterialRef}
          color="#000"
          emissive={color}
          emissiveIntensity={0.6}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      <Billboard position={[pos[0], pos[1] + 3.2, pos[2]]}>
        <Text
          ref={labelRef}
          fontSize={0.35}
          color={color}
          anchorX="center"
          anchorY="middle"
          font="/fonts/SpaceMono-Regular.ttf"
          fillOpacity={0.3}
        >
          {label}
        </Text>
      </Billboard>
    </group>
  )
}

export default function CorridorBeacons() {
  return (
    <group name="corridor-beacons">
      {beacons.map((beacon) => (
        <CorridorBeacon key={beacon.id} {...beacon} />
      ))}
    </group>
  )
}
