import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { discoveries } from '../data/discoveries.config'
import { landmarks } from '../data/landmarks.config'
import { TRAVEL_DESTINATIONS } from '../data/routes.config'
import useWorldStore from '../store/useWorldStore'

const CORE_DEST = TRAVEL_DESTINATIONS.find((d) => d.id === 'core')

const INTERACTION_RADIUS = 13
const DISCOVERY_RADIUS = 11

export default function WorldInteractionManager() {
  const { camera } = useThree()
  const frameRef = useRef(0)

  useFrame(() => {
    frameRef.current += 1
    if (frameRef.current % 12 !== 0) return

    let nearest = null
    let nearestDistance = Infinity

    for (const landmark of landmarks) {
      const dx = camera.position.x - landmark.position[0]
      const dz = camera.position.z - landmark.position[2]
      const distance = Math.hypot(dx, dz)
      if (distance < nearestDistance) {
        nearest = landmark
        nearestDistance = distance
      }
    }

    const store = useWorldStore.getState()
    const nextNearby =
      nearest && nearestDistance <= INTERACTION_RADIUS ? nearest.id : null
    if (store.nearbyLandmark !== nextNearby) {
      store.setNearbyLandmark(nextNearby)
    }

    let nearestDiscovery = null
    let nearestDiscoveryDistance = Infinity

    for (const discovery of discoveries) {
      const dx = camera.position.x - discovery.position[0]
      const dz = camera.position.z - discovery.position[2]
      const distance = Math.hypot(dx, dz)
      if (distance < nearestDiscoveryDistance) {
        nearestDiscovery = discovery
        nearestDiscoveryDistance = distance
      }
    }

    const nextNearbyDiscovery =
      nearestDiscovery && nearestDiscoveryDistance <= DISCOVERY_RADIUS
        ? nearestDiscovery.id
        : null
    if (store.nearbyDiscovery !== nextNearbyDiscovery) {
      store.setNearbyDiscovery(nextNearbyDiscovery)
    }
  })

  useEffect(() => {
    const handleKeyDown = (event) => {
      const store = useWorldStore.getState()

      if (event.code === 'Escape') {
        if (store.helpOpen) store.setHelpOpen(false)
        if (store.quickViewOpen) store.setQuickViewOpen(false)
        if (store.minimapOpen) store.setMinimapOpen(false)
        if (store.panelOpen) store.closePanel()
        if (store.activeDiscovery) store.closeDiscovery()
        return
      }

      if (event.code === 'KeyH') {
        store.toggleHelp()
        return
      }

      if (event.code === 'KeyI') {
        store.toggleQuickView()
        return
      }

      // The index and help are focused reading modes — swallow world shortcuts.
      if (store.quickViewOpen || store.helpOpen) return

      if (event.code === 'KeyM') {
        store.toggleMinimap()
        return
      }

      // C — fast-travel back to the Core hub from anywhere in the world.
      if (event.code === 'KeyC') {
        if (store.tourStarted || !CORE_DEST) return
        store.setHasInteracted()
        store.setTravelTarget({
          position: CORE_DEST.position,
          heading: CORE_DEST.heading,
          label: CORE_DEST.label,
        })
        return
      }

      if (event.code !== 'KeyE') return

      const discovery = discoveries.find(
        (item) => item.id === store.nearbyDiscovery,
      )
      if (discovery) {
        store.setActiveDiscovery(discovery.id)
        return
      }

      const target = landmarks.find(
        (landmark) => landmark.id === store.nearbyLandmark,
      )
      if (!target?.projectId) return

      store.openPanel(target.projectId)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return null
}
