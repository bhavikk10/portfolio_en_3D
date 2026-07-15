import { Billboard, Instance, Instances, Text } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import EnergyRing from '../../primitives/EnergyRing'
import { TIER } from '../../visualTiers'
import { seededRandom } from '../../../utils/seededRandom'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const ELECTRODE_COUNT = 8
const RING_RADIUS = 7
const BRAIN_Y = 8
const RIBBON_YS = [3.2, 4.6, 6.0]

const ribbonVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// A live EEG trace scrolling around the ring; one arc goes jagged + hot during a
// seizure event (uSpike ramps, centred on uSpikeCenter).
const ribbonFragment = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uSpike;
  uniform float uSpikeCenter;
  uniform vec3 uColor;
  uniform vec3 uAlarm;
  const float PI = 3.14159265;

  void main() {
    float x = vUv.x;
    float d = abs(fract(x - uSpikeCenter + 0.5) - 0.5); // wrap distance to spike
    float spikeLocal = uSpike * smoothstep(0.16, 0.0, d);
    float amp = 1.0 + spikeLocal * 4.0;
    float wave = (0.18 * sin(x * 40.0 * PI + uTime * 3.0)
                + 0.08 * sin(x * 88.0 * PI - uTime * 5.0)) * amp;
    float dist = abs(vUv.y - 0.5 - wave);
    float alpha = exp(-pow(dist * 18.0, 2.0));
    vec3 col = mix(uColor, uAlarm, spikeLocal);
    gl_FragColor = vec4(col * (0.85 + spikeLocal), alpha);
  }
`

/**
 * The EEG Array: eight electrodes ringing a wireframe brain, with live EEG traces
 * scrolling around them. Every ~10s one arc erupts into a seizure — jagged, hot
 * pink, electrodes flashing, a pulse bursting from the brain — then recovers.
 * TUSZ: cross-patient seizure generalization.
 */
export default function TuszMonument({ color = '#C084FC', excitementRef }) {
  const brainOuterRef = useRef(null)
  const brainInnerRef = useRef(null)
  const brainInnerMatRef = useRef(null)
  const electrodeMatRefs = useRef([])
  const shardRefs = useRef([])
  const burstRef = useRef(null)
  const burstMatRef = useRef(null)
  const state = useRef({ phase: 'idle', t: 0, idleTarget: 9, spikeCenter: 0, spike: 0 })

  const electrodes = useMemo(
    () =>
      Array.from({ length: ELECTRODE_COUNT }, (_, i) => {
        const a = (i / ELECTRODE_COUNT) * Math.PI * 2
        return { angle: a, position: [Math.cos(a) * RING_RADIUS, 0, Math.sin(a) * RING_RADIUS] }
      }),
    [],
  )

  const ribbonMaterials = useMemo(
    () =>
      RIBBON_YS.map(() => {
        const uniforms = {
          uTime: { value: 0 },
          uSpike: { value: 0 },
          uSpikeCenter: { value: 0 },
          uColor: { value: new THREE.Color(color) },
          uAlarm: { value: new THREE.Color('#FF6B8A') },
        }
        const mat = new THREE.ShaderMaterial({
          vertexShader: ribbonVertex,
          fragmentShader: ribbonFragment,
          uniforms,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
        })
        return { mat, uniforms }
      }),
    [color],
  )

  useFrame((_, delta) => {
    const value = excitementRef.current.value
    const t = performance.now() / 1000
    const s = state.current

    if (brainOuterRef.current) brainOuterRef.current.rotation.y += 0.003
    if (brainInnerRef.current) {
      brainInnerRef.current.rotation.y -= 0.005
      brainInnerRef.current.rotation.x += 0.002
    }

    // Seizure state machine.
    s.t += delta
    if (s.phase === 'idle' && s.t >= s.idleTarget / (1 + value * 2)) {
      s.phase = 'spike'
      s.t = 0
      s.spikeCenter = seededRandom('tusz-spike', Math.floor(t))
      if (burstRef.current) burstRef.current.userData.p = 0.0001
    } else if (s.phase === 'spike' && s.t >= 2.4) {
      s.phase = 'idle'
      s.t = 0
      s.idleTarget = 8 + seededRandom('tusz-idle', Math.floor(t)) * 5
    }
    s.spike = s.phase === 'spike' ? Math.sin((s.t / 2.4) * Math.PI) : s.spike * 0.9

    // Drive ribbon shaders.
    ribbonMaterials.forEach(({ uniforms }) => {
      uniforms.uTime.value = t * (1 + value * 0.5)
      uniforms.uSpike.value = s.spike
      uniforms.uSpikeCenter.value = s.spikeCenter
    })

    // Electrodes nearest the spike flash.
    electrodeMatRefs.current.forEach((m, i) => {
      if (!m) return
      const ea = electrodes[i].angle / (Math.PI * 2)
      const d = Math.abs(((ea - s.spikeCenter + 0.5) % 1) - 0.5)
      const near = s.spike * Math.max(0, 1 - d * 6)
      m.emissiveIntensity = TIER.NAV + value + near * 3
    })

    // Brain inner flares during seizure.
    if (brainInnerMatRef.current) brainInnerMatRef.current.emissiveIntensity = TIER.DECOR + value + s.spike * 2.5

    // Pulse ring bursts from the brain.
    if (burstRef.current && burstRef.current.userData.p) {
      const p = burstRef.current.userData.p
      const r = 2 + p * 6
      burstRef.current.scale.set(r, r, r)
      burstRef.current.visible = true
      if (burstMatRef.current) burstMatRef.current.opacity = (1 - p) * 0.7
      burstRef.current.userData.p = p + delta / 1.4
      if (burstRef.current.userData.p >= 1) {
        burstRef.current.userData.p = 0
        burstRef.current.visible = false
      }
    }

    // Data shards drift on a slow orbit.
    shardRefs.current.forEach((shard, i) => {
      if (!shard) return
      const a = seededRandom('tusz-shard', i) * Math.PI * 2 + t * 0.05
      const r = 4.5 + seededRandom('tusz-shard-r', i) * 1.5
      shard.position.set(Math.cos(a) * r, 0.8 + Math.sin(t * 0.3 + i) * 0.3, Math.sin(a) * r)
      shard.rotation.set(t * 0.2 + i, t * 0.15 + i, 0)
    })
  })

  return (
    <group name="tusz-eeg-array">
      {/* Brain core */}
      <mesh ref={brainOuterRef} position={[0, BRAIN_Y, 0]}>
        <icosahedronGeometry args={[2.2, 1]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} wireframe transparent opacity={0.5} />
      </mesh>
      <mesh ref={brainInnerRef} position={[0, BRAIN_Y, 0]}>
        <icosahedronGeometry args={[1.4, 0]} />
        <meshStandardMaterial ref={brainInnerMatRef} color="#1a0f24" emissive={color} emissiveIntensity={TIER.DECOR} />
      </mesh>
      <pointLight position={[0, BRAIN_Y, 0]} color={color} intensity={2.6} distance={45} decay={1.5} />

      {/* Pulse burst ring */}
      <mesh ref={burstRef} position={[0, BRAIN_Y, 0]} visible={false}>
        <torusGeometry args={[1, 0.05, 8, 48]} />
        <meshBasicMaterial ref={burstMatRef} color="#FF6B8A" transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Electrode pylons */}
      {electrodes.map((el, i) => (
        <group key={`tusz-electrode-${i}`} position={el.position}>
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.06, 0.1, 5, 6]} />
            <meshStandardMaterial color="#0d0a14" emissive={color} emissiveIntensity={TIER.DECOR} roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, 5, 0]}>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshStandardMaterial
              ref={(node) => {
                electrodeMatRefs.current[i] = node
              }}
              color="#000000"
              emissive={color}
              emissiveIntensity={TIER.NAV}
            />
          </mesh>
        </group>
      ))}

      {/* Waveform ribbons (shader traces) */}
      {RIBBON_YS.map((y, i) => (
        <mesh key={`tusz-ribbon-${y}`} position={[0, y, 0]} material={ribbonMaterials[i].mat}>
          <cylinderGeometry args={[RING_RADIUS, RING_RADIUS, 0.6, 96, 1, true]} />
        </mesh>
      ))}

      {/* Base connecting ring */}
      <EnergyRing position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} radius={RING_RADIUS} tube={0.05} color={color} intensity={TIER.DECOR} opacity={0.4} inner={false} spin={0.001} />

      {/* Data shards (patient records) */}
      <Instances limit={16} name="tusz-data-shards">
        <tetrahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#000000" emissive={color} emissiveIntensity={0.6} transparent opacity={0.4} />
        {Array.from({ length: 16 }, (_, i) => (
          <Instance
            key={`tusz-shard-${i}`}
            ref={(node) => {
              shardRefs.current[i] = node
            }}
          />
        ))}
      </Instances>

      {/* Labels */}
      <Billboard position={[0, 11.5, 0]}>
        <Text font={FONT_URL} fontSize={0.46} color={color} anchorX="center" fillOpacity={0.78}>10–20 MONTAGE</Text>
      </Billboard>
      <Billboard position={[0, 1, RING_RADIUS + 1.5]}>
        <Text font={FONT_URL} fontSize={0.42} color={color} anchorX="center" fillOpacity={0.72}>LOPO SPLIT</Text>
      </Billboard>
    </group>
  )
}
