import { projects } from '../../data/projects.config'
import { FLAGSHIP_ISLANDS } from '../../data/routes.config'
import EnergyRing from '../primitives/EnergyRing'
import FloatingLabel from '../primitives/FloatingLabel'
import { TIER } from '../visualTiers'
import Corridor from './Corridor'
import FlagshipIsland from './FlagshipIsland'
import ProjectIsland_RAG from './ProjectIsland_RAG'
import ProjectIsland_RetailML from './ProjectIsland_RetailML'
import ProjectIsland_Web from './ProjectIsland_Web'

const getTheme = (id) =>
  projects.find((project) => project.id === id)?.corridorTheme

// Standard-tier corridor gateways (near the Core, one per resume-backed project).
const GATEWAY_LABELS = [
  {
    text: 'PDF INTELLIGENCE',
    position: [50, 4, 0],
    color: '#00FFCC',
    rotation: [0, -Math.PI / 2, 0],
  },
  {
    text: 'RETAIL ML',
    position: [-50, 4, 0],
    color: '#4488FF',
    rotation: [0, Math.PI / 2, 0],
  },
  {
    text: 'WEB & APPS',
    position: [36, 4, -36],
    color: '#AADDFF',
    rotation: [0, -Math.PI / 4, 0],
  },
]

function GatewaySilhouette({ label }) {
  return (
    <group position={label.position} rotation={label.rotation}>
      {/* Tall portal silhouette so the branch reads from a distance. */}
      <EnergyRing
        position={[0, 2, 0]}
        radius={3.4}
        tube={0.07}
        color={label.color}
        intensity={TIER.NAV}
        opacity={0.4}
        verticalScale={1.5}
        spin={0.0025}
      />
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[2.9, 3.4, 0.22, 32]} />
        <meshStandardMaterial
          color="#04070d"
          emissive={label.color}
          emissiveIntensity={TIER.DECOR * 0.4}
          roughness={0.75}
          metalness={0.2}
        />
      </mesh>
      <pointLight
        position={[0, 2.2, 0]}
        color={label.color}
        intensity={0.3}
        distance={18}
      />
    </group>
  )
}

export default function ZoneProjects() {
  return (
    <group name="zone-projects">
      {/* Standard tier — resume-backed corridors + islands. */}
      <group name="rag-project-mounted">
        <ProjectIsland_RAG position={[135, 0, 0]} />
        <Corridor
          id="rag"
          position={[135, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          theme={getTheme('rag')}
        />
      </group>

      <group name="retail-project-mounted">
        <ProjectIsland_RetailML position={[-135, 0, 0]} />
        <Corridor
          id="retail_ml"
          position={[-135, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          theme={getTheme('retail_ml')}
        />
      </group>

      <group name="web-project-mounted">
        <ProjectIsland_Web position={[100, 0, -100]} />
        {/* rotation −π/4 so the corridor runs back toward the Core like the others. */}
        <Corridor
          id="web"
          position={[100, 0, -100]}
          rotation={[0, -Math.PI / 4, 0]}
          theme={getTheme('web')}
        />
      </group>

      {GATEWAY_LABELS.map((label) => (
        <group key={label.text}>
          <GatewaySilhouette label={label} />
          <FloatingLabel
            position={[label.position[0], label.position[1] + 2.6, label.position[2]]}
            size="sub"
            color={label.color}
            opacity={0.72}
          >
            {label.text}
          </FloatingLabel>
        </group>
      ))}

      {/* Flagship tier — larger, farther monuments (content curated later). */}
      {FLAGSHIP_ISLANDS.map((island) => (
        <FlagshipIsland key={island.id} island={island} />
      ))}

      {/* Named flagships get the same enclosed approach corridor as the standard
          tier. The mouth is pulled ~15u back toward the Core so the arch clears
          the oversized monument bases; fast-travel lands inside the hallway. */}
      <Corridor
        id="navis"
        position={[0, 0, 156]}
        rotation={[0, Math.PI, 0]}
        theme={getTheme('navis')}
      />
      <Corridor
        id="tusz"
        position={[109, 0, 109]}
        rotation={[0, -Math.PI * 0.75, 0]}
        theme={getTheme('tusz')}
      />
      <Corridor
        id="mindspace"
        position={[-107, 0, 107]}
        rotation={[0, Math.PI * 0.75, 0]}
        theme={getTheme('mindspace')}
      />
    </group>
  )
}
