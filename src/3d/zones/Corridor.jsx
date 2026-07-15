import { useMemo, useRef } from 'react'
import { Billboard, Instance, Instances, Sparkles, Text } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { getProjectById } from '../../data/projects.config'
import { seededRandom } from '../../utils/seededRandom'
import GlowNode from '../primitives/GlowNode'
import { useCorridorExcitement } from '../useCorridorExcitement'

const CORRIDOR_LENGTH = 32
const SURGE_DURATION = 1.2

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

const NODE_POSITIONS = [
  [-2, 1.7, 4],
  [2, 1.7, 8],
  [-2, 1.7, 12],
  [2, 1.7, 16],
  [-2, 1.7, 20],
  [2, 1.7, 24],
  [-2, 1.7, 28],
  [0, 1.7, 32],
]

const CODE_TEXTS = [
  '<Neural/>',
  'import React',
  'useState()',
  'async fetch',
  '.map()',
  'return jsx',
]

const CODE_POSITIONS = [
  [-3, 1, 6],
  [3, 2, 12],
  [-3, 3, 18],
  [3, 1, 24],
  [-3, 2, 28],
  [3, 3, 30],
]

const RIB_Z = [0, 4, 8, 12, 16, 20, 24, 28, 32]
const PANEL_Z = [3, 7, 11, 15, 19, 23, 27, 31]
const SCAN_RING_Z = [6, 14, 22, 30]
const CEILING_LIGHT_Z = [4, 8, 12, 16, 20, 28]

function CorridorRibs({ color, excitementRef }) {
  const ribMaterials = useRef([])
  const railMaterials = useRef([])

  useFrame(() => {
    const value = excitementRef.current.value
    const emissive = 0.33 + value * 2.6
    for (const material of ribMaterials.current) {
      if (material) material.emissiveIntensity = emissive
    }
    const railOpacity = 0.42 + value * 0.6
    for (const material of railMaterials.current) {
      if (material) material.opacity = railOpacity
    }
  })

  let ribIndex = 0
  let railIndex = 0

  return (
    <group name="corridor-ribs">
      {RIB_Z.map((z) => (
        <group key={`rib-${z}`} position={[0, 0, z]}>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 3.35, 2.35, 0]}>
              <boxGeometry args={[0.1, 4.7, 0.12]} />
              <meshStandardMaterial
                ref={(node) => {
                  if (node) ribMaterials.current[ribIndex++] = node
                }}
                color="#06111B"
                emissive={color}
                emissiveIntensity={0.34}
                roughness={0.42}
                metalness={0.6}
              />
            </mesh>
          ))}
          <mesh position={[0, 4.72, 0]}>
            <boxGeometry args={[6.8, 0.1, 0.12]} />
            <meshStandardMaterial
              ref={(node) => {
                if (node) ribMaterials.current[ribIndex++] = node
              }}
              color="#06111B"
              emissive={color}
              emissiveIntensity={0.32}
              roughness={0.42}
              metalness={0.6}
            />
          </mesh>
        </group>
      ))}

      {[-1, 1].map((side) => (
        <mesh key={`ceiling-rail-${side}`} position={[side * 2.85, 4.55, 16]}>
          <boxGeometry args={[0.08, 0.08, 32]} />
          <meshBasicMaterial
            ref={(node) => {
              if (node) railMaterials.current[railIndex++] = node
            }}
            color={color}
            transparent
            opacity={0.42}
          />
        </mesh>
      ))}
    </group>
  )
}

function CorridorPanels({ color }) {
  return (
    <group name="corridor-wall-panels">
      {PANEL_Z.map((z, index) =>
        [-1, 1].map((side) => (
          <group key={`panel-${side}-${z}`} position={[side * 3.48, 2.18, z]}>
            <mesh rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
              <planeGeometry args={[2.7, 1.35]} />
              <meshBasicMaterial
                color={index % 2 === 0 ? color : '#F7FCFF'}
                transparent
                opacity={index % 2 === 0 ? 0.09 : 0.045}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[side * -0.04, -1.05, 0]}>
              <boxGeometry args={[0.08, 0.08, 2.1]} />
              <meshBasicMaterial color={color} transparent opacity={0.24} />
            </mesh>
          </group>
        )),
      )}
    </group>
  )
}

function SideAlcoves({ color }) {
  return (
    <group name="corridor-side-alcoves">
      {[5, 13, 21, 29].map((z, index) => {
        const side = index % 2 === 0 ? -1 : 1
        return (
          <group key={`alcove-${z}`} position={[side * 3.1, 0.55, z]}>
            <mesh>
              <boxGeometry args={[0.7, 0.45, 2.3]} />
              <meshStandardMaterial
                color="#091722"
                emissive={color}
                emissiveIntensity={0.12}
                roughness={0.72}
                metalness={0.3}
              />
            </mesh>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.55, 0.06, 1.65]} />
              <meshBasicMaterial color={color} transparent opacity={0.24} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function ScanRings({ color, excitementRef }) {
  const ringRefs = useRef([])

  useFrame(({ clock }) => {
    const value = excitementRef.current.value
    const speed = 0.75 + value * 2.4
    ringRefs.current.forEach((ring, index) => {
      if (!ring) return
      const t = clock.elapsedTime * speed + index * 0.7
      ring.position.z = SCAN_RING_Z[index] + Math.sin(t) * 0.7
      ring.rotation.z = clock.elapsedTime * 0.18
      ring.material.opacity = 0.13 + value * 0.9 + Math.sin(t) * 0.045
      ring.scale.setScalar(1 + value * 0.15)
    })
  })

  return (
    <group name="corridor-scan-rings">
      {SCAN_RING_Z.map((z, index) => (
        <mesh
          key={`scan-ring-${z}`}
          ref={(element) => {
            ringRefs.current[index] = element
          }}
          position={[0, 1.7, z]}
        >
          <torusGeometry args={[2.85, 0.025, 8, 96]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.13}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

function DocumentProps({ color }) {
  return (
    <group name="rag-corridor-props">
      {[6, 12, 18, 24].map((z) =>
        [-1, 1].map((side) => (
          <group key={`archive-${side}-${z}`} position={[side * 3.05, 1.15, z]}>
            <mesh>
              <boxGeometry args={[0.52, 1.6, 2.2]} />
              <meshStandardMaterial
                color="#111A20"
                emissive={color}
                emissiveIntensity={0.12}
                roughness={0.78}
              />
            </mesh>
            {[0.65, 0.2, -0.25].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <boxGeometry args={[0.56, 0.035, 1.8]} />
                <meshBasicMaterial color={color} transparent opacity={0.28} />
              </mesh>
            ))}
          </group>
        )),
      )}
      {[9, 17, 25].map((z) => (
        <mesh key={`ocr-beam-${z}`} position={[0, 2.2, z]} rotation={[0, 0, 0]}>
          <planeGeometry args={[5.4, 0.42]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.11}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  )
}

function DatapointProps({ id }) {
  const points = useMemo(
    () =>
      Array.from({ length: 36 }, (_, index) => ({
        position: [
          seededRandom(`${id}-cluster-x`, index) * 4.8 - 2.4,
          seededRandom(`${id}-cluster-y`, index) * 2.8 + 1.2,
          seededRandom(`${id}-cluster-z`, index) * 24 + 4,
        ],
        scale: seededRandom(`${id}-cluster-scale`, index) * 0.45 + 0.22,
        color:
          seededRandom(`${id}-cluster-color`, index) > 0.72
            ? '#FF8844'
            : '#4488FF',
      })),
    [id],
  )

  return (
    <group name="retail-corridor-props">
      {[6, 10, 14, 18, 22, 26].map((z, index) => (
        <mesh key={`chart-pillar-${z}`} position={[-2.85, 0.55 + index * 0.12, z]}>
          <boxGeometry args={[0.42, 1.1 + index * 0.24, 0.42]} />
          <meshStandardMaterial
            color="#0A1626"
            emissive={index % 2 === 0 ? '#4488FF' : '#FF8844'}
            emissiveIntensity={0.42}
            roughness={0.5}
          />
        </mesh>
      ))}
      <Instances limit={36}>
        <sphereGeometry args={[0.18, 8, 8]} />
        <meshStandardMaterial roughness={0.36} metalness={0.22} />
        {points.map((point, index) => (
          <Instance
            key={`cluster-${index}`}
            position={point.position}
            scale={point.scale}
            color={point.color}
          />
        ))}
      </Instances>
    </group>
  )
}

function CodeProps({ color }) {
  return (
    <group name="web-corridor-props">
      {[7, 13, 19, 25].map((z, index) => (
        <group key={`app-window-${z}`} position={[index % 2 === 0 ? -2.9 : 2.9, 2.2, z]}>
          <mesh rotation={[0, index % 2 === 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
            <planeGeometry args={[2.4, 1.45]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.1}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <Billboard position={[0, 0.1, 0.08]}>
            <Text
              font={FONT_URL}
              fontSize={0.18}
              color="#EAF8FF"
              anchorX="center"
            >
              {['API', 'STATE', 'ROUTES', 'DEPLOY'][index]}
            </Text>
          </Billboard>
        </group>
      ))}
    </group>
  )
}

function ThemedCorridorProps({ id, theme }) {
  if (theme.particleType === 'documents') {
    return <DocumentProps color={theme.color} />
  }

  if (theme.particleType === 'datapoints') {
    return <DatapointProps id={id} />
  }

  if (theme.particleType === 'code') {
    return <CodeProps color={theme.color} />
  }

  return null
}

function CorridorAtmosphere({ theme, excitementRef }) {
  const lightRefs = useRef([])

  useFrame(() => {
    const intensity = 0.3 + excitementRef.current.value * 2.6
    for (const light of lightRefs.current) {
      if (light) light.intensity = intensity
    }
  })

  let lightIndex = 0

  return (
    <group name="corridor-atmosphere">
      {CEILING_LIGHT_Z.map((z) =>
        [-2.2, 2.2].map((x) => (
          <pointLight
            key={`ceiling-light-${x}-${z}`}
            ref={(node) => {
              if (node) lightRefs.current[lightIndex++] = node
            }}
            position={[x, 5, z]}
            color={theme.color}
            intensity={0.3}
            distance={6}
            decay={2}
          />
        )),
      )}

      {theme.particleType === 'documents' && (
        <Sparkles
          position={[0, 2, 16]}
          count={24}
          size={0.8}
          speed={0.03}
          color="#ffffff"
          opacity={0.2}
          scale={[5, 4, 30]}
          noise={0.8}
        />
      )}

      {theme.particleType === 'datapoints' && (
        <>
          <Sparkles
            position={[0, 2, 8]}
            count={14}
            size={0.6}
            speed={0.04}
            color="#4488FF"
            scale={[4, 4, 4]}
            noise={0.5}
          />
          <Sparkles
            position={[0, 2, 18]}
            count={14}
            size={0.6}
            speed={0.04}
            color="#FF8844"
            scale={[4, 4, 4]}
            noise={0.5}
          />
          <Sparkles
            position={[0, 2, 28]}
            count={14}
            size={0.6}
            speed={0.04}
            color="#4488FF"
            scale={[4, 4, 4]}
            noise={0.5}
          />
        </>
      )}

      {theme.particleType === 'code' && (
        <Sparkles
          position={[0, 2, 16]}
          count={20}
          size={0.4}
          speed={0.06}
          color="#AADDFF"
          opacity={0.35}
          scale={[6, 4, 30]}
          noise={0.2}
        />
      )}
    </group>
  )
}

function CorridorContent({ id, theme }) {
  const documentRefs = useRef([])

  const documentPlanes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        x: seededRandom(`${id}-doc-x`, index) * 5 - 2.5,
        y: seededRandom(`${id}-doc-y`, index) * 3.5 + 0.5,
        z: seededRandom(`${id}-doc-z`, index) * 28 + 2,
        rotation: seededRandom(`${id}-doc-rotation`, index) * Math.PI,
      })),
    [id],
  )

  const datapoints = useMemo(
    () =>
      Array.from({ length: 60 }, (_, index) => ({
        position: [
          seededRandom(`${id}-point-x`, index) * 7 - 3.5,
          seededRandom(`${id}-point-y`, index) * 4.5 + 0.35,
          seededRandom(`${id}-point-z`, index) * 32,
        ],
        color:
          seededRandom(`${id}-point-color`, index) < 0.7
            ? '#4488FF'
            : '#FF8844',
      })),
    [id],
  )

  useFrame(({ clock }) => {
    if (theme.particleType !== 'documents') return

    documentRefs.current.forEach((plane, index) => {
      if (!plane) return
      plane.position.y =
        documentPlanes[index].y +
        Math.sin(clock.elapsedTime + index * 0.8) * 0.003
    })
  })

  if (theme.particleType === 'documents') {
    return (
      <group>
        {documentPlanes.map((plane, index) => (
          <mesh
            key={`${id}-document-${index}`}
            ref={(element) => {
              documentRefs.current[index] = element
            }}
            position={[plane.x, plane.y, plane.z]}
            rotation={[0, plane.rotation, 0]}
          >
            <planeGeometry args={[1.5, 2]} />
            <meshStandardMaterial
              emissive="#ffffff"
              emissiveIntensity={0.15}
              transparent
              opacity={0.12}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
    )
  }

  if (theme.particleType === 'datapoints') {
    return (
      <Instances limit={60}>
        <sphereGeometry args={[0.08, 6, 6]} />
        <meshStandardMaterial roughness={0.4} metalness={0.2} />
        {datapoints.map((point, index) => (
          <Instance
            key={`${id}-datapoint-${index}`}
            position={point.position}
            color={point.color}
          />
        ))}
      </Instances>
    )
  }

  if (theme.particleType === 'code') {
    return (
      <group>
        {CODE_TEXTS.map((text, index) => (
          <Billboard key={`${id}-code-${text}`} position={CODE_POSITIONS[index]}>
            <Text
              font={FONT_URL}
              fontSize={0.25}
              color="#AADDFF"
              fillOpacity={0.3}
              anchorX="center"
            >
              {text}
            </Text>
          </Billboard>
        ))}
      </group>
    )
  }

  return null
}

function SurgeWave({ color, excitementRef }) {
  const ringRefs = useRef([])
  // Two rings offset in time — a double-pulse that visibly conducts the inspection.
  const OFFSETS = [0, 0.3]

  useFrame(() => {
    const { surgeAt } = excitementRef.current
    ringRefs.current.forEach((ring, i) => {
      if (!ring) return
      const elapsed = (performance.now() - surgeAt) / 1000 - OFFSETS[i]
      if (elapsed < 0 || elapsed > SURGE_DURATION) {
        ring.visible = false
        return
      }
      const t = elapsed / SURGE_DURATION
      ring.visible = true
      ring.position.z = t * CORRIDOR_LENGTH
      ring.scale.setScalar(1 + t * 0.35)
      ring.material.opacity = (1 - t) * (i === 0 ? 1.0 : 0.6)
    })
  })

  return (
    <group name="corridor-surge">
      {OFFSETS.map((offset, i) => (
        <mesh
          key={`surge-${offset}`}
          ref={(node) => {
            ringRefs.current[i] = node
          }}
          position={[0, 1.7, 0]}
          visible={false}
        >
          <torusGeometry args={[2.8, i === 0 ? 0.14 : 0.09, 8, 96]} />
          <meshBasicMaterial color={color} transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

export default function Corridor({ id, position, rotation, theme }) {
  const { camera } = useThree()
  const project = getProjectById(id)
  const excitementRef = useCorridorExcitement(id)

  const archMaterials = useRef([])
  const mainLightRef = useRef(null)
  const floorMatRef = useRef(null)

  const returnToCore = () => {
    gsap.to(camera.position, {
      x: 0,
      y: 1.7,
      z: -10,
      duration: 2,
      ease: 'power3.inOut',
    })
  }

  useFrame(() => {
    const value = excitementRef.current.value
    const intensity = 1.5 + value * 3.5
    for (const material of archMaterials.current) {
      if (material) material.emissiveIntensity = intensity
    }
    if (mainLightRef.current) mainLightRef.current.intensity = 0.8 + value * 3
    if (floorMatRef.current) floorMatRef.current.opacity = 0.05 + value * 0.3
  })

  return (
    <group position={position} rotation={rotation} name={`corridor-${id}`}>
      <mesh position={[-2.5, 2.5, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 5, 8]} />
        <meshStandardMaterial
          ref={(node) => {
            if (node) archMaterials.current[0] = node
          }}
          color="#000"
          emissive={theme.color}
          emissiveIntensity={1.5}
        />
      </mesh>
      <mesh position={[2.5, 2.5, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 5, 8]} />
        <meshStandardMaterial
          ref={(node) => {
            if (node) archMaterials.current[1] = node
          }}
          color="#000"
          emissive={theme.color}
          emissiveIntensity={1.5}
        />
      </mesh>
      <mesh position={[0, 5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 5.2, 8]} />
        <meshStandardMaterial
          ref={(node) => {
            if (node) archMaterials.current[2] = node
          }}
          color="#000"
          emissive={theme.color}
          emissiveIntensity={1.5}
        />
      </mesh>

      <Billboard position={[0, 6.5, 0]}>
        <Text
          font={FONT_URL}
          fontSize={0.38}
          color={theme.color}
          anchorX="center"
        >
          {(project?.title || id).toUpperCase()}
        </Text>
      </Billboard>

      <mesh position={[0, 0, 16]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7, 32, 7, 32]} />
        <meshStandardMaterial
          ref={floorMatRef}
          wireframe
          color={theme.color}
          opacity={0.05}
          transparent
        />
      </mesh>

      <CorridorRibs color={theme.color} excitementRef={excitementRef} />
      <CorridorPanels color={theme.color} />
      <SideAlcoves color={theme.color} />
      <ScanRings color={theme.color} excitementRef={excitementRef} />
      <SurgeWave color={theme.color} excitementRef={excitementRef} />
      <ThemedCorridorProps id={id} theme={theme} />
      <CorridorAtmosphere theme={theme} excitementRef={excitementRef} />

      {NODE_POSITIONS.map((nodePosition, index) => (
        <GlowNode
          key={`${id}-node-${index}`}
          position={nodePosition}
          radius={index === 7 ? 0.5 : 0.25}
          color={theme.color}
          intensity={0.8}
          pulse={index === 7}
          pulseSpeed={index === 7 ? 0.9 : 1}
          label={index === 7 ? 'RETURN' : null}
          onClick={index === 7 ? returnToCore : null}
        />
      ))}

      <pointLight
        ref={mainLightRef}
        position={[0, 3, 16]}
        color={theme.color}
        intensity={0.8}
        distance={26}
        decay={2}
      />

      <CorridorContent id={id} theme={theme} />
    </group>
  )
}
