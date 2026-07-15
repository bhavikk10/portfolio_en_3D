import { Billboard, Sparkles, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { personal } from '../../data/personal.config'
import { pulseArrival, useZoneArrival } from '../useZoneArrival'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

function ContactNode({ node }) {
  const groupRef = useRef(null)
  const sphereRef = useRef(null)
  const materialRef = useRef(null)

  useFrame(({ clock }) => {
    if (!sphereRef.current) return
    sphereRef.current.scale.setScalar(
      1 + Math.sin(clock.elapsedTime * 1.4 + node.phase) * 0.12,
    )
  })

  useEffect(
    () => () => {
      document.body.style.cursor = 'auto'
      if (groupRef.current?.scale) gsap.killTweensOf(groupRef.current.scale)
      if (materialRef.current) gsap.killTweensOf(materialRef.current)
    },
    [],
  )

  const handlePointerOver = (event) => {
    event.stopPropagation()
    document.body.style.cursor = 'pointer'

    if (groupRef.current) {
      gsap.killTweensOf(groupRef.current.scale)
      gsap.to(groupRef.current.scale, {
        x: 1.4,
        y: 1.4,
        z: 1.4,
        duration: 0.25,
        ease: 'power2.out',
      })
    }

    if (materialRef.current) {
      gsap.killTweensOf(materialRef.current)
      gsap.to(materialRef.current, {
        emissiveIntensity: 2,
        duration: 0.2,
        ease: 'power2.out',
      })
    }
  }

  const handlePointerOut = (event) => {
    event.stopPropagation()
    document.body.style.cursor = 'auto'

    if (groupRef.current) {
      gsap.killTweensOf(groupRef.current.scale)
      gsap.to(groupRef.current.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.25,
        ease: 'power2.out',
      })
    }

    if (materialRef.current) {
      gsap.killTweensOf(materialRef.current)
      gsap.to(materialRef.current, {
        emissiveIntensity: 0.8,
        duration: 0.25,
        ease: 'power2.out',
      })
    }
  }

  const handleClick = (event) => {
    event.stopPropagation()

    if (node.download) {
      const link = document.createElement('a')
      link.href = node.url
      link.download = ''
      document.body.appendChild(link)
      link.click()
      link.remove()
      return
    }

    if (!node.url) return
    window.open(node.url, '_blank')
  }

  return (
    <group
      ref={groupRef}
      position={node.position}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Generous invisible hit target so clicks land without sniper aim. */}
      <mesh>
        <sphereGeometry args={[1.1, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <mesh position={[0, -0.75, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.5, 4]} />
        <meshStandardMaterial
          color="#000000"
          emissive={node.color}
          emissiveIntensity={0.4}
          transparent
          opacity={0.75}
        />
      </mesh>

      <mesh ref={sphereRef}>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial
          ref={materialRef}
          color="#000000"
          emissive={node.color}
          emissiveIntensity={0.8}
        />
      </mesh>

      <Billboard position={[0, 0.95, 0]}>
        <Text
          font={FONT_URL}
          fontSize={0.35}
          color={node.color}
          anchorX="center"
          anchorY="middle"
        >
          {node.label}
        </Text>
      </Billboard>

      <Billboard position={[0, 0.55, 0]}>
        <Text
          font={FONT_URL}
          fontSize={0.22}
          color="#8899AA"
          anchorX="center"
          anchorY="middle"
        >
          {node.sublabel}
        </Text>
      </Billboard>
    </group>
  )
}

function IdentityDisplay() {
  const ringRef = useRef(null)

  useFrame(() => {
    if (!ringRef.current) return
    ringRef.current.rotation.y += 0.005
  })

  return (
    <group name="contact-identity-display">
      <Billboard position={[0, 5, 0]}>
        <Text
          font={FONT_URL}
          fontSize={1.1}
          color="#FFF5E0"
          anchorX="center"
          anchorY="middle"
        >
          {personal.name.toUpperCase()}
        </Text>
      </Billboard>

      <Billboard position={[0, 3.8, 0]}>
        <Text
          font={FONT_URL}
          fontSize={0.4}
          color="#8899AA"
          anchorX="center"
          anchorY="middle"
        >
          {personal.tagline}
        </Text>
      </Billboard>

      <mesh ref={ringRef} position={[0, 3, 0]}>
        <torusGeometry args={[1, 0.02, 6, 48]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#FFF5E0"
          emissiveIntensity={0.3}
          transparent
          opacity={0.75}
        />
      </mesh>
    </group>
  )
}

export default function Zone_Contact({ position = [0, -30, 0] }) {
  const warmLightRef = useRef(null)

  // The chamber warms up as the player descends into it.
  useZoneArrival('contact', () =>
    pulseArrival({ light: warmLightRef, intensity: 2 }),
  )

  const nodes = useMemo(
    () => [
      {
        label: 'EMAIL',
        sublabel: personal.email || 'Email',
        position: [0, 1.5, -3],
        color: '#00FFCC',
        url: personal.email ? `mailto:${personal.email}` : '',
        phase: 0,
      },
      {
        label: 'GITHUB',
        sublabel: 'View Repos',
        position: [3, 1.5, 0],
        color: '#4488FF',
        url: personal.github,
        phase: 1.3,
      },
      {
        label: 'LINKEDIN',
        sublabel: 'Connect',
        position: [0, 1.5, 3],
        color: '#4488FF',
        url: personal.linkedin,
        phase: 2.6,
      },
      {
        label: 'RESUME',
        sublabel: 'Download PDF',
        position: [-3, 1.5, 0],
        color: '#FFF5E0',
        url: personal.resumeUrl || '/resume.pdf',
        download: true,
        phase: 3.9,
      },
    ],
    [],
  )

  return (
    <group name="zone-contact" position={position}>
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[18, 20, 0.2, 32]} />
        <meshStandardMaterial
          color="#050300"
          emissive="#FFF5E0"
          emissiveIntensity={0.06}
        />
      </mesh>

      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[22, 24, 24]} />
        <meshStandardMaterial
          color="#080503"
          transparent
          opacity={0.6}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <pointLight
        ref={warmLightRef}
        position={[0, 12, 0]}
        color="#FFF5E0"
        intensity={3}
        distance={30}
        decay={1.2}
      />
      <pointLight
        position={[0, 0, 0]}
        color="#4488FF"
        intensity={0.3}
        distance={20}
        decay={2}
      />

      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.5, 2, 0.4, 6]} />
        <meshStandardMaterial
          color="#1a1008"
          emissive="#FFF5E0"
          emissiveIntensity={0.2}
        />
      </mesh>

      {nodes.map((node) => (
        <ContactNode key={node.label} node={node} />
      ))}

      <IdentityDisplay />

      <Sparkles
        count={60}
        size={0.2}
        speed={0.008}
        color="#FFF5E0"
        opacity={0.35}
        scale={[16, 12, 16]}
        noise={1}
      />

      <Text
        position={[0, 0.15, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        font={FONT_URL}
        fontSize={0.5}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        fillOpacity={0.05}
      >
        &quot;Let&apos;s build something.&quot;
      </Text>

      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[16, 0.04, 8, 64]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#FFF5E0"
          emissiveIntensity={0.15}
          transparent
          opacity={0.2}
        />
      </mesh>
    </group>
  )
}
