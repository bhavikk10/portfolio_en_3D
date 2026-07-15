import { useEffect } from 'react'
import gsap from 'gsap'
import useWorldStore from '../store/useWorldStore'

/**
 * Runs `onArrive` when the player enters `zoneId`.
 *
 * Subscribes to the store directly rather than selecting `currentZone` into React
 * state: zone changes should drive a GSAP tween on a three.js object, not a
 * re-render of the scene graph.
 */
export function useZoneArrival(zoneId, onArrive) {
  useEffect(() => {
    if (!zoneId || typeof onArrive !== 'function') return undefined

    return useWorldStore.subscribe((state, previous) => {
      if (state.currentZone === previous.currentZone) return
      if (state.currentZone !== zoneId) return
      onArrive()
    })
  }, [zoneId, onArrive])
}

/**
 * Standard arrival flourish: a light flares and a ring expands, both settling back.
 * Pass whichever refs the zone has; missing ones are skipped.
 */
export function pulseArrival({ light, ring, material, intensity = 2.4 }) {
  if (light?.current) {
    const base = light.current.intensity
    gsap.killTweensOf(light.current)
    gsap.fromTo(
      light.current,
      { intensity: base * intensity },
      { intensity: base, duration: 1.6, ease: 'power2.out' },
    )
  }

  if (ring?.current) {
    gsap.killTweensOf(ring.current.scale)
    gsap.fromTo(
      ring.current.scale,
      { x: 0.85, y: 0.85, z: 0.85 },
      { x: 1, y: 1, z: 1, duration: 1.1, ease: 'back.out(2)' },
    )
  }

  if (material?.current) {
    const base = material.current.emissiveIntensity
    gsap.killTweensOf(material.current)
    gsap.fromTo(
      material.current,
      { emissiveIntensity: base * intensity },
      { emissiveIntensity: base, duration: 1.4, ease: 'power2.out' },
    )
  }
}

export default useZoneArrival
