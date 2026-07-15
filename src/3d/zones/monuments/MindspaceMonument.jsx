import { Billboard, Instance, Instances, Line, Sparkles, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import EnergyRing from '../../primitives/EnergyRing'
import { TIER } from '../../visualTiers'
import { TRAVEL_DESTINATIONS } from '../../../data/routes.config'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const HOLO_Y = 11 // center of the hologram sphere
const SHELL_RADIUS = 8.5
const MINI_SCALE = 0.042 // world map coords → hologram coords
const STACK_Y = 3.4 // skills above / contact below the mini core

/**
 * Build the miniature world from the real fast-travel table, so the model can
 * never drift from the world it models. Skills/contact are stacked vertically,
 * exactly like the real zones.
 */
function useMiniWorld() {
  return useMemo(() => {
    const nodes = []
    for (const dest of TRAVEL_DESTINATIONS) {
      if (dest.id === 'core') continue
      if (dest.tier === 'stacked') {
        nodes.push({
          id: dest.id,
          color: dest.color,
          position: [0, dest.id === 'skills' ? STACK_Y : -STACK_Y, 0],
        })
        continue
      }
      nodes.push({
        id: dest.id,
        color: dest.color,
        position: [dest.map[0] * MINI_SCALE, 0, dest.map[1] * MINI_SCALE],
        self: dest.id === 'mindspace',
      })
    }
    return nodes
  }, [])
}

/**
 * The World Engine: a gyroscope of three axis-crossed rings holding a live
 * hologram of this exact world — every monument at its true position, in its
 * true color, with a gold YOU ARE HERE marker on the model's own island.
 * The exhibit is the portfolio; the portfolio is the exhibit.
 */
export default function MindspaceMonument({ color = '#FFD166', excitementRef }) {
  const shellRef = useRef(null)
  const gimbalARef = useRef(null)
  const gimbalBRef = useRef(null)
  const gimbalCRef = useRef(null)
  const miniWorldRef = useRef(null)
  const coreRef = useRef(null)
  const coreMatRef = useRef(null)
  const selfMatRef = useRef(null)
  const lightRef = useRef(null)

  const nodes = useMiniWorld()
  const selfNode = nodes.find((n) => n.self)

  const legs = useMemo(
    () =>
      Array.from({ length: 3 }, (_, i) => {
        const a = (i / 3) * Math.PI * 2 + Math.PI / 6
        return {
          position: [Math.cos(a) * 4.6, HOLO_Y / 2 - 1.2, Math.sin(a) * 4.6],
          rotation: [0, -a, Math.PI / 14],
        }
      }),
    [],
  )

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const excite = excitementRef?.current?.value ?? 0
    const spin = 1 + excite * 6

    if (shellRef.current) shellRef.current.rotation.y += 0.0012 * spin
    if (gimbalARef.current) gimbalARef.current.rotation.x += 0.004 * spin
    if (gimbalBRef.current) gimbalBRef.current.rotation.y += 0.003 * spin
    if (gimbalCRef.current) gimbalCRef.current.rotation.z += 0.0022 * spin
    if (miniWorldRef.current) miniWorldRef.current.rotation.y -= 0.0016 * spin

    if (coreRef.current) {
      coreRef.current.scale.setScalar(1 + Math.sin(t * 1.1) * 0.12 + excite * 0.35)
    }
    if (coreMatRef.current) {
      coreMatRef.current.emissiveIntensity = TIER.LANDMARK + Math.sin(t * 1.1) * 0.5 + excite * 2
    }
    if (selfMatRef.current) {
      // The YOU ARE HERE marker blinks like a map ping.
      selfMatRef.current.emissiveIntensity = 1.6 + Math.sin(t * 3.2) * 1.1 + excite * 2
    }
    if (lightRef.current) lightRef.current.intensity = 2.6 + Math.sin(t * 1.1) * 0.6 + excite * 4
  })

  return (
    <group name="mindspace-world-engine">
      {/* Tripod pylons carrying the gyroscope */}
      <Instances limit={3}>
        <boxGeometry args={[0.5, HOLO_Y + 2, 0.5]} />
        <meshStandardMaterial color="#05080f" emissive={color} emissiveIntensity={TIER.DECOR} metalness={0.7} roughness={0.4} />
        {legs.map((leg, i) => (
          <Instance key={`ms-leg-${i}`} position={leg.position} rotation={leg.rotation} />
        ))}
      </Instances>

      {/* Gyroscope: three axis-crossed rings + slow wireframe shell */}
      <group position={[0, HOLO_Y, 0]}>
        <mesh ref={shellRef}>
          <icosahedronGeometry args={[SHELL_RADIUS, 1]} />
          <meshStandardMaterial color="#000000" emissive={color} emissiveIntensity={TIER.DECOR * 0.5} wireframe transparent opacity={0.35} />
        </mesh>

        <group ref={gimbalARef}>
          <EnergyRing position={[0, 0, 0]} rotation={[0, 0, 0]} radius={9.6} tube={0.07} color={color} intensity={TIER.NAV} opacity={0.75} inner={false} spin={0} />
        </group>
        <group ref={gimbalBRef}>
          <EnergyRing position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} radius={10.5} tube={0.06} color={color} intensity={TIER.NAV * 0.8} opacity={0.6} inner={false} spin={0} />
        </group>
        <group ref={gimbalCRef}>
          <EnergyRing position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} radius={11.4} tube={0.05} color={color} intensity={TIER.NAV * 0.6} opacity={0.5} inner={false} spin={0} />
        </group>

        {/* The hologram: this world, in miniature, driven by the real config */}
        <group ref={miniWorldRef}>
          <mesh ref={coreRef}>
            <sphereGeometry args={[0.85, 20, 20]} />
            <meshStandardMaterial ref={coreMatRef} color="#000000" emissive="#8BE9FD" emissiveIntensity={TIER.LANDMARK} />
          </mesh>

          {nodes.map((node) => (
            <group key={`ms-mini-${node.id}`}>
              <Line points={[[0, 0, 0], node.position]} color={node.color} transparent opacity={node.self ? 0.85 : 0.4} lineWidth={1} />
              <mesh position={node.position}>
                <sphereGeometry args={[node.self ? 0.5 : 0.32, 12, 12]} />
                {node.self ? (
                  <meshStandardMaterial ref={selfMatRef} color="#000000" emissive={color} emissiveIntensity={1.6} />
                ) : (
                  <meshStandardMaterial color="#000000" emissive={node.color} emissiveIntensity={0.9} />
                )}
              </mesh>
            </group>
          ))}

          {/* YOU ARE HERE — pinned to the model's own island in the model */}
          {selfNode && (
            <>
              <Line
                points={[selfNode.position, [selfNode.position[0], selfNode.position[1] + 2.2, selfNode.position[2]]]}
                color={color}
                transparent
                opacity={0.7}
                lineWidth={1}
              />
              <Billboard position={[selfNode.position[0], selfNode.position[1] + 2.9, selfNode.position[2]]}>
                <Text font={FONT_URL} fontSize={0.5} color={color} anchorX="center" fillOpacity={0.95}>
                  YOU ARE HERE
                </Text>
              </Billboard>
            </>
          )}
        </group>

        <pointLight ref={lightRef} color={color} intensity={2.6} distance={55} decay={1.6} />
      </group>

      {/* Annotation labels, Navis-style */}
      <Billboard position={[9, 2.2, 0]}>
        <Text font={FONT_URL} fontSize={0.46} color={color} anchorX="center" fillOpacity={0.78}>WORLD MODEL · LIVE</Text>
      </Billboard>
      <Billboard position={[-9, 2.2, 0]}>
        <Text font={FONT_URL} fontSize={0.46} color="#8BE9FD" anchorX="center" fillOpacity={0.75}>RECURSION DEPTH 1</Text>
      </Billboard>

      <Sparkles position={[0, HOLO_Y, 0]} count={36} size={0.7} speed={0.02} color={color} opacity={0.35} scale={[16, 14, 16]} noise={1} />
    </group>
  )
}
