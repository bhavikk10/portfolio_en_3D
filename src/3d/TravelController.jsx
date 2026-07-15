import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import useWorldStore from '../store/useWorldStore'

/**
 * Fast travel. Watches `travelTarget` (set by the map) and smoothly flies the
 * camera to the destination, facing the requested heading, then clears the
 * target. FirstPersonCamera skips its own movement integration while a target is
 * active (it checks `travelTarget` in getState), so the tween isn't fought.
 */
export default function TravelController() {
  const { camera } = useThree()

  useEffect(() => {
    return useWorldStore.subscribe((state, previous) => {
      const target = state.travelTarget
      if (!target || target === previous.travelTarget) return

      camera.rotation.reorder('YXZ')

      const [x, y, z] = target.position
      gsap.killTweensOf(camera.position)
      gsap.to(camera.position, {
        x,
        y,
        z,
        duration: 2.5,
        ease: 'power3.inOut',
      })

      // Rotate along the shortest path to the target heading, levelling pitch.
      const proxy = { y: camera.rotation.y, x: camera.rotation.x }
      let targetY = target.heading ?? 0
      while (targetY - proxy.y > Math.PI) targetY -= Math.PI * 2
      while (targetY - proxy.y < -Math.PI) targetY += Math.PI * 2

      gsap.killTweensOf(proxy)
      gsap.to(proxy, {
        y: targetY,
        x: 0,
        duration: 2.5,
        ease: 'power3.inOut',
        onUpdate: () => {
          camera.rotation.y = proxy.y
          camera.rotation.x = proxy.x
        },
        onComplete: () => {
          useWorldStore.getState().clearTravelTarget()
          useWorldStore.getState().triggerArrivalPulse()
        },
      })
    })
  }, [camera])

  return null
}
