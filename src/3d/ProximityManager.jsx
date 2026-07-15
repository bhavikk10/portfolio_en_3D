import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useWorldStore from '../store/useWorldStore'

const ZONES = [
  {
    id: 'entry',
    position: new THREE.Vector3(0, 0, -160),
    radius: 40,
  },
  {
    id: 'core',
    position: new THREE.Vector3(0, 0, 0),
    radius: 25,
  },
  {
    id: 'skills',
    position: new THREE.Vector3(0, 80, 0),
    radius: 35,
  },
  {
    id: 'contact',
    position: new THREE.Vector3(0, -30, 0),
    radius: 25,
  },
  {
    id: 'corridor_rag',
    position: new THREE.Vector3(135, 0, 0),
    radius: 35,
  },
  {
    id: 'corridor_retail',
    position: new THREE.Vector3(-135, 0, 0),
    radius: 35,
  },
  {
    id: 'corridor_web',
    position: new THREE.Vector3(100, 0, -100),
    radius: 35,
  },
  {
    id: 'flagship_navis',
    position: new THREE.Vector3(0, 0, 170),
    radius: 44,
  },
  {
    id: 'flagship_tusz',
    position: new THREE.Vector3(120, 0, 120),
    radius: 44,
  },
  {
    id: 'flagship_mindspace',
    position: new THREE.Vector3(-118, 0, 118),
    radius: 44,
  },
  {
    id: 'flagship_x2',
    position: new THREE.Vector3(-118, 0, -118),
    radius: 44,
  },
  {
    id: 'flagship_x3',
    position: new THREE.Vector3(65, 0, 157),
    radius: 44,
  },
  {
    id: 'flagship_x4',
    position: new THREE.Vector3(-65, 0, 157),
    radius: 44,
  },
]

const PROJECT_BY_CORRIDOR_ZONE = {
  corridor_rag: 'rag',
  corridor_retail: 'retail_ml',
  corridor_web: 'web',
  flagship_navis: 'navis',
  flagship_tusz: 'tusz',
  flagship_mindspace: 'mindspace',
  flagship_x2: 'flagship_x2',
  flagship_x3: 'flagship_x3',
  flagship_x4: 'flagship_x4',
  skills: 'skills',
  contact: 'contact',
}

export default function ProximityManager() {
  const { camera } = useThree()
  const frameCount = useRef(0)
  const positionTimer = useRef(0)

  useFrame((_, delta) => {
    frameCount.current += 1
    positionTimer.current += delta

    if (positionTimer.current >= 0.5) {
      positionTimer.current = 0
      useWorldStore.getState().setCameraPosition({
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
      })
      useWorldStore.getState().setCameraHeading(camera.rotation.y)
    }

    if (useWorldStore.getState().isMobile) return

    if (frameCount.current % 10 !== 0) return

    let closestZone = 'transit'
    let closestDistance = Infinity

    for (const zone of ZONES) {
      const distance = camera.position.distanceTo(zone.position)
      if (distance < zone.radius && distance < closestDistance) {
        closestZone = zone.id
        closestDistance = distance
      }
    }

    const store = useWorldStore.getState()
    if (closestZone !== store.currentZone) {
      store.setZone(closestZone)
    }

    const projectId = PROJECT_BY_CORRIDOR_ZONE[closestZone] || null
    if (projectId) {
      if (
        !store.inspectPromptVisible ||
        store.inspectTarget !== projectId
      ) {
        store.showInspectPrompt(projectId)
      }

      if (store.activeCorridor && store.activeCorridor !== projectId) {
        store.closePanel()
      }
    } else {
      if (store.inspectPromptVisible) store.hideInspectPrompt()
      if (store.panelOpen) store.closePanel()
    }
  })

  return null
}
