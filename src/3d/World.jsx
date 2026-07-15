import { Billboard, Sparkles, Text } from '@react-three/drei'
import CorridorBeacons from './CorridorBeacons'
import GlobalLighting from './GlobalLighting'
import NavigationPath from './NavigationPath'
import OpenWorldHub from './OpenWorldHub'
import RouteLine from './primitives/RouteLine'
import SkyVoid from './SkyVoid'
import VoidAtmosphere from './VoidAtmosphere'
import WorldAnimations from './WorldAnimations'
import WorldDensity from './WorldDensity'
import WorldInteractionManager from './WorldInteractionManager'
import WorldStructures from './WorldStructures'
import { VERTICAL_ROUTES } from '../data/routes.config'
import Zone_Contact from './zones/Zone_Contact'
import Zone_Core from './zones/Zone_Core'
import Zone_Entry from './zones/Zone_Entry'
import Zone_Projects from './zones/Zone_Projects'
import Zone_Skills from './zones/Zone_Skills'

const FONT_URL = '/fonts/SpaceMono-Regular.ttf'

function SkillsAccessPathway() {
  return (
    <group name="skills-access-pathway">
      <mesh position={[0, 40, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 80, 6]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#ffffff"
          emissiveIntensity={0.12}
          transparent
          opacity={0.15}
          depthWrite={false}
        />
      </mesh>

      <Billboard position={[0, 82, 0]}>
        <Text
          fontSize={0.5}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          font={FONT_URL}
          fillOpacity={0.4}
        >
          SKILL CONSTELLATION
        </Text>
      </Billboard>
    </group>
  )
}

function ContactAccessPathway() {
  return (
    <group name="contact-access-pathway">
      <mesh position={[0, -15, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 30, 6]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#FFF5E0"
          emissiveIntensity={0.15}
          transparent
          opacity={0.2}
          depthWrite={false}
        />
      </mesh>

      <Sparkles
        position={[0, -15, 0]}
        count={30}
        size={0.3}
        speed={0.03}
        color="#FFF5E0"
        opacity={0.3}
        scale={[2, 30, 2]}
        noise={0.5}
      />

      <Billboard position={[0, -8, 0]}>
        <Text
          fontSize={0.42}
          color="#FFF5E0"
          anchorX="center"
          anchorY="middle"
          font={FONT_URL}
          fillOpacity={0.45}
        >
          ↓ CONTACT
        </Text>
      </Billboard>
    </group>
  )
}

export default function World() {
  return (
    <group name="world">
      <GlobalLighting />
      <SkyVoid />
      <VoidAtmosphere />
      <NavigationPath />
      <OpenWorldHub />
      {VERTICAL_ROUTES.map((route) => (
        <RouteLine
          key={`vertical-route-${route.id}`}
          points={route.points}
          color={route.color}
          lineWidth={1.5}
          opacity={0.45}
          dashSize={1}
          gapSize={2}
          speed={route.id === 'skills' ? -3 : 3}
        />
      ))}
      <WorldStructures />
      <WorldDensity />
      <WorldAnimations />
      <WorldInteractionManager />
      <CorridorBeacons />
      <SkillsAccessPathway />
      <ContactAccessPathway />
      <Zone_Entry position={[0, 0, -160]} />
      <Zone_Core position={[0, 0, 0]} />
      <Zone_Projects />
      <Zone_Skills position={[0, 80, 0]} />
      <Zone_Contact position={[0, -30, 0]} />
    </group>
  )
}
