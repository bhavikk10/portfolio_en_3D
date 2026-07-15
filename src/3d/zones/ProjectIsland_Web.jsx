import { Billboard, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import ExcitableGlowNode from '../primitives/ExcitableGlowNode'
import { useCorridorExcitement } from '../useCorridorExcitement'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

// The real portfolio: 1 marketplace + 3 Flutter apps + 2 client sites.
const DEVICES = [
  { id: 'homeservice', kind: 'phone', w: 0.9, h: 1.8, orbitR: 5, y: 4, speed: 0.45, caption: 'HOMESERVICE' },
  { id: 'dipdrop', kind: 'phone', w: 0.9, h: 1.8, orbitR: 5, y: 5, speed: -0.32, caption: 'DIPDROP' },
  { id: 'mmj', kind: 'phone', w: 0.9, h: 1.8, orbitR: 5, y: 6, speed: 0.27, caption: 'MMJ' },
  { id: 'shukrana', kind: 'browser', w: 2.2, h: 1.3, orbitR: 6.5, y: 3.2, speed: -0.2, caption: 'SHUKRANA' },
  { id: 'vastukriti', kind: 'browser', w: 2.2, h: 1.3, orbitR: 6.5, y: 5.8, speed: 0.16, caption: 'VASTUKRITI' },
]

const TECH_LABELS = [
  { text: 'Next.js', position: [-3.4, 5, 2] },
  { text: 'FastAPI', position: [3.4, 4, -1] },
  { text: 'Supabase', position: [-2.4, 6.2, -2] },
  { text: 'Flutter', position: [3, 6, 2] },
  { text: 'React/Vite', position: [-3.8, 3.4, -1] },
  { text: 'Vercel', position: [3.6, 5.6, 1.5] },
]

/** A single orbiting device: edge frame + a flashable face + a header strip. */
function DeviceFrame({ device, faceMatRef }) {
  const edgeGeometry = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(device.w, device.h, 0.06)),
    [device.w, device.h],
  )
  const isPhone = device.kind === 'phone'

  return (
    <group>
      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial color="#AADDFF" transparent opacity={0.55} />
      </lineSegments>
      {/* Face */}
      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[device.w * 0.92, device.h * 0.92]} />
        <meshStandardMaterial ref={faceMatRef} color="#000814" emissive="#AADDFF" emissiveIntensity={0.1} transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
      {/* Header strip: status bar (phone) or chrome bar (browser) at the top */}
      <mesh position={[0, device.h / 2 - (isPhone ? 0.12 : 0.14), 0.004]}>
        <planeGeometry args={[device.w * 0.92, isPhone ? 0.12 : 0.16]} />
        <meshBasicMaterial color="#AADDFF" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <Billboard position={[0, -device.h / 2 - 0.3, 0]}>
        <Text font={FONT_URL} fontSize={0.2} color="#AADDFF" anchorX="center" fillOpacity={0.55}>
          {device.caption}
        </Text>
      </Billboard>
    </group>
  )
}

/**
 * The Interface Foundry: the AveoEarth marketplace screen fronts a small
 * FastAPI/Supabase server stack; the Flutter apps and client sites orbit as
 * devices. Every ~7s a deploy ring expands from the stack and each frame it
 * crosses flashes awake in radial sequence — shipping to production, on loop.
 */
function InterfaceFoundry({ excitementRef }) {
  const deviceGroupRefs = useRef([])
  const faceMatRefs = useRef([])
  const deployRef = useRef(null)
  const deployMatRef = useRef(null)
  const baseRingRef = useRef(null)
  const state = useRef({ t: 6 })
  const flashes = useRef(DEVICES.map(() => 0))

  const screenEdge = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(6, 4, 0.15)), [])

  useFrame((_, delta) => {
    const value = excitementRef.current.value
    const t = performance.now() / 1000

    // Orbit devices.
    DEVICES.forEach((device, i) => {
      const g = deviceGroupRefs.current[i]
      if (!g) return
      const angle = t * device.speed * (1 + value * 0.8)
      g.position.set(Math.cos(angle) * device.orbitR, device.y, Math.sin(angle) * device.orbitR)
      g.rotation.y = -angle + Math.PI / 2
    })

    if (baseRingRef.current) baseRingRef.current.rotation.z += 0.004

    // Deploy pulse loop.
    const s = state.current
    s.t -= delta
    if (s.t <= 0 && deployRef.current) {
      s.t = 7 / (1 + value * 1.8)
      deployRef.current.userData.active = 0.0001
    }
    if (deployRef.current && deployRef.current.userData.active) {
      const a = deployRef.current.userData.active
      const scale = 0.5 + a * 6.5
      deployRef.current.scale.setScalar(scale)
      deployRef.current.visible = true
      if (deployMatRef.current) deployMatRef.current.opacity = (1 - a) * 0.7
      // Flash frames as the ring passes their orbit radius.
      DEVICES.forEach((device, i) => {
        if (Math.abs(scale - device.orbitR) < 0.4) flashes.current[i] = 1
      })
      deployRef.current.userData.active = a + delta / 1.8
      if (deployRef.current.userData.active >= 1) {
        deployRef.current.userData.active = 0
        deployRef.current.visible = false
      }
    }

    // Decay per-frame flashes into face emissive/opacity.
    flashes.current.forEach((f, i) => {
      const m = faceMatRefs.current[i]
      if (!m) return
      flashes.current[i] = f * 0.9
      m.emissiveIntensity = 0.1 + flashes.current[i] * 2.2
      m.opacity = 0.28 + flashes.current[i] * 0.5
    })
  })

  return (
    <group name="web-interface-foundry">
      {/* Marketplace screen */}
      <mesh position={[0, 5, 0]}>
        <boxGeometry args={[6, 4, 0.15]} />
        <meshStandardMaterial color="#000814" emissive="#AADDFF" emissiveIntensity={0.08} transparent opacity={0.92} />
      </mesh>
      <lineSegments geometry={screenEdge} position={[0, 5, 0]}>
        <lineBasicMaterial color="#AADDFF" transparent opacity={0.7} />
      </lineSegments>
      {/* Header strip */}
      <mesh position={[0, 6.6, 0.09]}>
        <planeGeometry args={[5.6, 0.4]} />
        <meshBasicMaterial color="#AADDFF" transparent opacity={0.32} depthWrite={false} />
      </mesh>
      {/* Product-card grid (3×2) */}
      {Array.from({ length: 6 }, (_, i) => {
        const col = i % 3
        const row = Math.floor(i / 3)
        return (
          <mesh key={`aveo-card-${i}`} position={[-1.7 + col * 1.7, 5.4 - row * 1.4, 0.09]}>
            <planeGeometry args={[1.4, 0.9]} />
            <meshBasicMaterial color="#AADDFF" transparent opacity={0.12} depthWrite={false} />
          </mesh>
        )
      })}
      <Billboard position={[0, 3.4, 0]}>
        <Text font={FONT_URL} fontSize={0.24} color="#AADDFF" anchorX="center" fillOpacity={0.6}>AVEOEARTH · MARKETPLACE</Text>
      </Billboard>

      {/* Server stack behind the screen */}
      <group position={[0, 0.8, -2.2]}>
        {[
          { y: 0, label: 'FASTAPI' },
          { y: 0.65, label: 'SUPABASE' },
        ].map((box) => (
          <group key={box.label} position={[0, box.y, 0]}>
            <mesh>
              <boxGeometry args={[1.6, 0.5, 1.0]} />
              <meshStandardMaterial color="#04101c" emissive="#AADDFF" emissiveIntensity={0.12} roughness={0.35} metalness={0.7} />
            </mesh>
            <Billboard position={[0, 0, 0.55]}>
              <Text font={FONT_URL} fontSize={0.16} color="#AADDFF" anchorX="center" fillOpacity={0.7}>{box.label}</Text>
            </Billboard>
            <mesh position={[0.6, 0, 0.51]}>
              <sphereGeometry args={[0.06, 8, 8]} />
              <meshStandardMaterial color="#000000" emissive="#7dffb0" emissiveIntensity={1.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Deploy pulse ring (spawns at the stack) */}
      <mesh ref={deployRef} position={[0, 4, -1]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <torusGeometry args={[1, 0.05, 8, 64]} />
        <meshBasicMaterial ref={deployMatRef} color="#AADDFF" transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Orbiting devices */}
      {DEVICES.map((device, i) => (
        <group
          key={device.id}
          ref={(node) => {
            deviceGroupRefs.current[i] = node
          }}
        >
          <DeviceFrame
            device={device}
            faceMatRef={(node) => {
              faceMatRefs.current[i] = node
            }}
          />
        </group>
      ))}

      <mesh ref={baseRingRef} position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3, 0.05, 6, 48]} />
        <meshStandardMaterial color="#000000" emissive="#AADDFF" emissiveIntensity={0.3} />
      </mesh>

      <pointLight position={[0, 8, 0]} color="#AADDFF" intensity={2} distance={35} />
    </group>
  )
}

export default function ProjectIsland_Web({ position = [85, 0, -85] }) {
  const excitementRef = useCorridorExcitement('web')

  return (
    <group name="project-island-web" position={position}>
      {/* The full-stack + freelance body of work — the largest standard monument. */}
      <group scale={1.3}>
        <InterfaceFoundry excitementRef={excitementRef} />
      </group>

      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 8, 8, 8]} />
        <meshStandardMaterial color="#AADDFF" emissive="#AADDFF" emissiveIntensity={0.04} wireframe transparent opacity={0.08} />
      </mesh>

      <ExcitableGlowNode
        excitementRef={excitementRef}
        position={[0, 2, 0]}
        radius={0.45}
        color="#AADDFF"
        intensity={1.3}
        pulse
      />

      <Billboard position={[0, 2.8, 0]}>
        <Text font={FONT_URL} fontSize={0.3} color="#AADDFF" anchorX="center" anchorY="middle">
          INTERFACE FOUNDRY
        </Text>
      </Billboard>

      {TECH_LABELS.map((label) => (
        <Billboard key={label.text} position={label.position}>
          <Text font={FONT_URL} fontSize={0.35} color="#AADDFF" anchorX="center" anchorY="middle" fillOpacity={0.4}>
            {label.text}
          </Text>
        </Billboard>
      ))}
    </group>
  )
}
