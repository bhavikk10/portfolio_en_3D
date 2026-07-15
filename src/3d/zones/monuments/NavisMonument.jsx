import { Billboard, Instance, Instances, Sparkles, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import BeaconTower from '../../primitives/BeaconTower'
import EnergyRing from '../../primitives/EnergyRing'
import GlowNode from '../../primitives/GlowNode'
import { TIER } from '../../visualTiers'
import { seededRandom } from '../../../utils/seededRandom'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const SHIP_COUNT = 5
const TRAIL_N = 5 // wake segments per ship
const LANTERN_Y = 17
const SEA_RADIUS = 14
const LANE_RADII = [6.5, 9, 11.5]

const seaVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// A living sea: layered ripples, the three AIS lanes etched as faint rings,
// the sector under the lighthouse beam brightening as it sweeps past, and a
// red wedge blooming at the anomaly's bearing while the alarm is live.
const seaFragment = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uBeam;
  uniform float uAlarm;
  uniform float uAlarmA;
  uniform vec3 uColor;
  const float PI = 3.14159265;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;
    float a = atan(p.y, p.x);

    float w = sin(r * 40.0 - uTime * 1.6) * 0.5
            + sin(r * 23.0 + a * 3.0 - uTime * 0.9) * 0.5;
    float ripple = 0.030 + 0.024 * w;

    float lanes = smoothstep(0.010, 0.0, abs(r - 0.464))
                + smoothstep(0.010, 0.0, abs(r - 0.643))
                + smoothstep(0.010, 0.0, abs(r - 0.821));

    float db = abs(mod(a - uBeam + PI, PI * 2.0) - PI);
    float sector = smoothstep(0.45, 0.0, db) * smoothstep(1.05, 0.35, r) * 0.38;

    float da = abs(mod(a - uAlarmA + PI, PI * 2.0) - PI);
    float alarm = uAlarm * smoothstep(0.5, 0.0, da) * smoothstep(1.0, 0.3, r) * 0.55;

    vec3 col = vec3(0.004, 0.045, 0.075)
             + uColor * (ripple + lanes * 0.11 + sector);
    col += vec3(1.0, 0.22, 0.30) * alarm;

    float edge = smoothstep(1.0, 0.92, r);
    gl_FragColor = vec4(col, edge * 0.95);
  }
`

/**
 * The Harbor Watchtower: a lighthouse whose double beam sweeps a living sea of
 * shipping lanes. Ships glide with glowing wakes; one drifts off-course, and
 * when the beam catches it the sea flares red at its bearing, a warning ring
 * blooms, and a red pillar marks the contact — maritime anomaly detection,
 * enacted. A radar dish counter-rotates above the lantern. NAVIS.
 */
export default function NavisMonument({ color = '#38BDF8', excitementRef }) {
  const beamGroupRef = useRef(null)
  const radarRef = useRef(null)
  const lanternMatRef = useRef(null)
  const seaMatRef = useRef(null)
  const shipRefs = useRef([])
  const trailRefs = useRef([])
  const waveRefs = useRef([])
  const alarmRef = useRef(null)
  const alarmMatRef = useRef(null)
  const pillarRef = useRef(null)
  const pillarMatRef = useRef(null)
  const state = useRef({ cooldown: 0, alarm: 0, alarmAngle: 0, lanternFlash: 0 })

  const ships = useMemo(
    () =>
      Array.from({ length: SHIP_COUNT }, (_, i) => ({
        baseRadius: LANE_RADII[i % LANE_RADII.length] + (seededRandom('navis-lane', i) - 0.5) * 0.8,
        speed: 0.05 + seededRandom('navis-speed', i) * 0.07,
        phase: seededRandom('navis-phase', i) * Math.PI * 2,
        anomaly: i === 0,
      })),
    [],
  )

  const seaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBeam: { value: 0 },
      uAlarm: { value: 0 },
      uAlarmA: { value: 0 },
      uColor: { value: new THREE.Color(color) },
    }),
    [color],
  )

  // Compass ticks + gallery railing posts, computed once.
  const compassTicks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        return { position: [Math.cos(a) * 13.4, 0.14, Math.sin(a) * 13.4], rotation: [0, -a, 0], major: i % 4 === 0 }
      }),
    [],
  )
  const railPosts = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return [Math.cos(a) * 1.55, LANTERN_Y - 1.35, Math.sin(a) * 1.55]
      }),
    [],
  )

  const tmpColor = useMemo(() => new THREE.Color(), [])
  const shipColor = useMemo(() => new THREE.Color('#7fb3d9'), [])
  const wakeColor = useMemo(() => new THREE.Color('#2c5470'), [])
  const alarmColor = useMemo(() => new THREE.Color('#FF5566'), [])

  useFrame((_, delta) => {
    const value = excitementRef.current.value
    const t = performance.now() / 1000
    const s = state.current

    // Sweep beam rotates (faster when excited); radar counter-rotates above.
    if (beamGroupRef.current) beamGroupRef.current.rotation.y += delta * 0.35 * (1 + value)
    if (radarRef.current) radarRef.current.rotation.y -= delta * 0.9
    const beamAngle = beamGroupRef.current ? beamGroupRef.current.rotation.y : 0

    // Sea shader drive.
    if (seaMatRef.current) {
      seaUniforms.uTime.value = t
      seaUniforms.uBeam.value = beamAngle
      seaUniforms.uAlarm.value = s.alarm
      seaUniforms.uAlarmA.value = -s.alarmAngle
    }

    // Expanding surface wave rings.
    waveRefs.current.forEach((wave, i) => {
      if (!wave) return
      const p = (t * 0.16 + i / 3) % 1
      const r = 2 + p * 11
      wave.scale.set(r, r, r)
      if (wave.material) wave.material.opacity = (1 - p) * 0.15
    })

    // Ships travel their lanes; ship 0 weaves off-course. Wakes trail behind.
    let anomalyAngle = 0
    let anomalyOff = 0
    ships.forEach((ship, i) => {
      const node = shipRefs.current[i]
      if (!node) return
      const angle = ship.phase + t * ship.speed
      const driftNow = ship.anomaly ? Math.sin(t * 0.13) * 2.5 : 0
      const radius = ship.baseRadius + driftNow
      if (ship.anomaly) {
        anomalyAngle = angle
        anomalyOff = Math.abs(driftNow)
      }
      node.position.set(Math.cos(angle) * radius, 0.25, Math.sin(angle) * radius)
      node.rotation.set(0, -angle, 0)
      if (ship.anomaly && s.alarm > 0) {
        tmpColor.copy(shipColor).lerp(alarmColor, s.alarm)
      } else {
        tmpColor.copy(shipColor)
      }
      node.color.copy(tmpColor)

      // Wake: segments at earlier points of the same lane, shrinking astern.
      for (let k = 0; k < TRAIL_N; k++) {
        const trail = trailRefs.current[i * TRAIL_N + k]
        if (!trail) continue
        const lag = ((k + 1) * 0.9) / (ship.speed * 60) // seconds behind, speed-scaled
        const ta = ship.phase + (t - lag) * ship.speed
        const tr =
          ship.baseRadius + (ship.anomaly ? Math.sin((t - lag) * 0.13) * 2.5 : 0)
        trail.position.set(Math.cos(ta) * tr, 0.22, Math.sin(ta) * tr)
        trail.rotation.set(0, -ta, 0)
        const shrink = 1 - (k + 1) / (TRAIL_N + 1.5)
        trail.scale.setScalar(shrink)
        tmpColor.copy(wakeColor).multiplyScalar(shrink)
        trail.color.copy(tmpColor)
      }
    })

    // Detection: the visible beam azimuth is -beamAngle, so the catch happens
    // when beamAngle ≈ -shipAngle — beam, sea sector, and alarm stay aligned.
    s.cooldown -= delta
    const angleDelta = Math.abs(((beamAngle + anomalyAngle + Math.PI) % (Math.PI * 2)) - Math.PI)
    if (s.cooldown <= 0 && angleDelta < 0.09 && anomalyOff > 1.5) {
      s.cooldown = 6
      s.alarm = 1
      s.alarmAngle = anomalyAngle
      s.lanternFlash = 1
      const r = ships[0].baseRadius + Math.sin(t * 0.13) * 2.5
      const x = Math.cos(anomalyAngle) * r
      const z = Math.sin(anomalyAngle) * r
      if (alarmRef.current) {
        alarmRef.current.position.set(x, 0.3, z)
        alarmRef.current.userData.p = 0.0001
      }
      if (pillarRef.current) pillarRef.current.position.set(x, 2, z)
    }

    // Warning ring expands + fades; the red contact pillar breathes out with it.
    if (alarmRef.current && alarmRef.current.userData.p) {
      const p = alarmRef.current.userData.p
      const r = 0.5 + p * 3.5
      alarmRef.current.scale.set(r, r, r)
      alarmRef.current.visible = true
      if (alarmMatRef.current) alarmMatRef.current.opacity = (1 - p) * 0.8
      alarmRef.current.userData.p = p + delta / 1.2
      if (alarmRef.current.userData.p >= 1) {
        alarmRef.current.userData.p = 0
        alarmRef.current.visible = false
      }
    }
    if (pillarRef.current && pillarMatRef.current) {
      pillarRef.current.visible = s.alarm > 0.05
      pillarMatRef.current.opacity = s.alarm * 0.5
    }

    s.alarm *= 0.94
    s.lanternFlash *= 0.92
    if (lanternMatRef.current) {
      lanternMatRef.current.emissiveIntensity = TIER.LANDMARK + value * 2 + s.lanternFlash * 2
      tmpColor.set(color).lerp(alarmColor, s.lanternFlash)
      lanternMatRef.current.emissive.copy(tmpColor)
    }
  })

  return (
    <group name="navis-harbor">
      {/* Living sea (custom shader: ripples, lane rings, beam sector, alarm wedge) */}
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[SEA_RADIUS, 64]} />
        <shaderMaterial
          ref={seaMatRef}
          vertexShader={seaVertex}
          fragmentShader={seaFragment}
          uniforms={seaUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={`navis-wave-${i}`}
          ref={(node) => {
            waveRefs.current[i] = node
          }}
          position={[0, 0.09, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[1, 0.03, 6, 64]} />
          <meshBasicMaterial color={color} transparent opacity={0.12} depthWrite={false} />
        </mesh>
      ))}

      {/* Compass ticks etched around the rim */}
      <Instances limit={16}>
        <boxGeometry args={[0.5, 0.05, 0.1]} />
        <meshStandardMaterial color="#04121c" emissive={color} emissiveIntensity={TIER.DECOR * 0.8} />
        {compassTicks.map((tick, i) => (
          <Instance
            key={`navis-tick-${i}`}
            position={tick.position}
            rotation={tick.rotation}
            scale={tick.major ? [1.6, 1, 1.4] : [1, 1, 1]}
          />
        ))}
      </Instances>

      {/* Lighthouse: base → shaft → banding → gallery → lantern room */}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[1.6, 1.9, 3, 12]} />
        <meshStandardMaterial color="#0a1420" emissive={color} emissiveIntensity={TIER.DECOR * 0.5} roughness={0.4} metalness={0.6} />
      </mesh>
      <mesh position={[0, 10, 0]}>
        <cylinderGeometry args={[1.0, 1.3, 14, 12]} />
        <meshStandardMaterial color="#0a1420" emissive={color} emissiveIntensity={TIER.DECOR * 0.3} roughness={0.6} metalness={0.3} />
      </mesh>
      {[5, 9, 13].map((y) => (
        <EnergyRing key={`navis-band-${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} radius={1.15} tube={0.05} color={color} intensity={TIER.NAV} opacity={0.35} inner={false} spin={0} />
      ))}

      {/* Gallery deck + railing under the lantern */}
      <mesh position={[0, LANTERN_Y - 1.6, 0]}>
        <cylinderGeometry args={[1.7, 1.4, 0.18, 16]} />
        <meshStandardMaterial color="#0a1420" emissive={color} emissiveIntensity={TIER.DECOR * 0.6} metalness={0.6} roughness={0.4} />
      </mesh>
      <Instances limit={8}>
        <cylinderGeometry args={[0.03, 0.03, 0.7, 6]} />
        <meshStandardMaterial color="#0a1420" emissive={color} emissiveIntensity={TIER.DECOR} />
        {railPosts.map((post, i) => (
          <Instance key={`navis-rail-${i}`} position={post} />
        ))}
      </Instances>
      <EnergyRing position={[0, LANTERN_Y - 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} radius={1.55} tube={0.03} color={color} intensity={TIER.NAV * 0.8} opacity={0.5} inner={false} spin={0} />

      {/* Lantern room */}
      <mesh position={[0, LANTERN_Y, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 1.6, 12, 1, true]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, LANTERN_Y, 0]}>
        <sphereGeometry args={[0.5, 20, 20]} />
        <meshStandardMaterial ref={lanternMatRef} color="#000000" emissive={color} emissiveIntensity={TIER.LANDMARK} />
      </mesh>
      <mesh position={[0, LANTERN_Y + 1.0, 0]}>
        <coneGeometry args={[1.3, 0.9, 12]} />
        <meshStandardMaterial color="#0a1420" emissive={color} emissiveIntensity={TIER.DECOR * 0.5} metalness={0.6} roughness={0.4} />
      </mesh>
      <pointLight position={[0, LANTERN_Y, 0]} color={color} intensity={3.4} distance={70} decay={1.5} />

      {/* Radar mast: counter-rotating dish above the lantern */}
      <group ref={radarRef} position={[0, LANTERN_Y + 1.9, 0]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.9, 6]} />
          <meshStandardMaterial color="#0a1420" emissive={color} emissiveIntensity={TIER.DECOR} />
        </mesh>
        <mesh position={[0, 0.75, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.5, 0.5, 0.07, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#06121c" emissive={color} emissiveIntensity={TIER.NAV} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.4, 0.75, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshBasicMaterial color="#bfe9ff" />
        </mesh>
      </group>

      {/* Double sweep beam (opposed cones, like a real light) */}
      <group ref={beamGroupRef} position={[0, LANTERN_Y, 0]}>
        <mesh position={[6.5, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[1.4, 13, 16, 1, true]} />
          <meshBasicMaterial color="#7fd4ff" transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-5.0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[1.0, 10, 16, 1, true]} />
          <meshBasicMaterial color="#7fd4ff" transparent opacity={0.09} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[13, 0, 0]}>
          <sphereGeometry args={[0.4, 12, 12]} />
          <meshBasicMaterial color="#bfe9ff" transparent opacity={0.5} depthWrite={false} />
        </mesh>
      </group>

      {/* Dock pier + container crane on the eastern quay */}
      <group rotation={[0, -0.5, 0]}>
        <mesh position={[4.6, 0.55, 0]}>
          <boxGeometry args={[5.4, 0.16, 1.4]} />
          <meshStandardMaterial color="#050d16" emissive={color} emissiveIntensity={TIER.DECOR * 0.5} metalness={0.5} roughness={0.5} />
        </mesh>
        <Instances limit={6}>
          <cylinderGeometry args={[0.07, 0.07, 0.6, 6]} />
          <meshStandardMaterial color="#0a1420" emissive={color} emissiveIntensity={TIER.DECOR * 0.7} />
          {[2.6, 4.6, 6.6].flatMap((x) =>
            [-0.55, 0.55].map((z, zi) => (
              <Instance key={`navis-pylon-${x}-${zi}`} position={[x, 0.28, z]} />
            )),
          )}
        </Instances>
        {/* Crane: post, jib, cable, suspended container */}
        <mesh position={[6.4, 1.9, 0]}>
          <boxGeometry args={[0.18, 2.6, 0.18]} />
          <meshStandardMaterial color="#0a1420" emissive={color} emissiveIntensity={TIER.DECOR} metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[5.6, 3.1, 0]}>
          <boxGeometry args={[1.9, 0.12, 0.12]} />
          <meshStandardMaterial color="#0a1420" emissive={color} emissiveIntensity={TIER.DECOR} metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[4.8, 2.55, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.0, 4]} />
          <meshBasicMaterial color={color} transparent opacity={0.5} />
        </mesh>
        <mesh position={[4.8, 1.95, 0]}>
          <boxGeometry args={[0.5, 0.25, 0.25]} />
          <meshStandardMaterial color="#06121c" emissive="#FFB454" emissiveIntensity={0.7} />
        </mesh>
      </group>

      {/* Ships (instanced) + their wakes */}
      <Instances limit={SHIP_COUNT} name="navis-ships">
        <boxGeometry args={[0.55, 0.16, 0.2]} />
        <meshStandardMaterial emissive="#7fb3d9" emissiveIntensity={0.9} toneMapped={false} />
        {ships.map((ship, i) => (
          <Instance
            key={`navis-ship-${i}`}
            ref={(node) => {
              shipRefs.current[i] = node
            }}
          />
        ))}
      </Instances>
      <Instances limit={SHIP_COUNT * TRAIL_N} name="navis-wakes">
        <boxGeometry args={[0.3, 0.05, 0.1]} />
        <meshStandardMaterial emissive="#2c5470" emissiveIntensity={0.7} toneMapped={false} transparent opacity={0.8} />
        {Array.from({ length: SHIP_COUNT * TRAIL_N }, (_, i) => (
          <Instance
            key={`navis-wake-${i}`}
            ref={(node) => {
              trailRefs.current[i] = node
            }}
          />
        ))}
      </Instances>

      {/* Alarm: expanding warning ring + red contact pillar */}
      <mesh ref={alarmRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <torusGeometry args={[1, 0.06, 8, 48]} />
        <meshBasicMaterial ref={alarmMatRef} color="#FF5566" transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={pillarRef} visible={false}>
        <cylinderGeometry args={[0.12, 0.3, 4, 8, 1, true]} />
        <meshBasicMaterial ref={pillarMatRef} color="#FF5566" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Buoys at the rim + low sea mist */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4
        return <BeaconTower key={`navis-buoy-${i}`} position={[Math.cos(a) * 13, 0.15, Math.sin(a) * 13]} height={1.2} color={color} intensity={TIER.DECOR} nodeRadius={0.12} base={false} />
      })}
      <Sparkles position={[0, 1.2, 0]} count={26} size={0.6} speed={0.015} color={color} opacity={0.22} scale={[24, 2, 24]} noise={1} />

      {/* Labels */}
      <Billboard position={[10, 1.5, 0]}>
        <Text font={FONT_URL} fontSize={0.46} color={color} anchorX="center" fillOpacity={0.75}>AIS LANES</Text>
      </Billboard>
      <Billboard position={[-10, 1.5, 0]}>
        <Text font={FONT_URL} fontSize={0.46} color="#FF6B8A" anchorX="center" fillOpacity={0.8}>ANOMALY WATCH</Text>
      </Billboard>

      {/* Ground beacon for inspect focus */}
      <GlowNode position={[0, 3.3, 0]} radius={0.4} color={color} intensity={1.4} pulse pulseSpeed={0.6} />
    </group>
  )
}
