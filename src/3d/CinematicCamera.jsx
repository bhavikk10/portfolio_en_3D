import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { cinematicWaypoints } from '../data/cinematic.config'
import useWorldStore from '../store/useWorldStore'

const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Waypoints are framed for landscape. In portrait the same position crops to a
// narrow vertical slice (and can end up inside geometry), so pull the camera
// back along its look direction and lift it slightly before tweening.
function frameForAspect(pos, lookAt, size) {
  const target = new THREE.Vector3(...pos)
  if (size.width >= size.height) return target
  const look = new THREE.Vector3(...lookAt)
  const dir = target.clone().sub(look)
  const radial = dir.length()
  if (radial < 0.001) return target
  const extra = Math.min(radial * 0.35, 22)
  dir.normalize()
  target.add(dir.multiplyScalar(extra))
  target.y += Math.min(radial * 0.12, 4)
  return target
}

export default function CinematicCamera() {
  const { camera, size } = useThree()
  const tourStarted = useWorldStore((state) => state.tourStarted)
  const cinematicZoneIndex = useWorldStore((state) => state.cinematicZoneIndex)

  // Persistent look target so we can lerp between legs instead of snapping.
  const lookRef = useRef(new THREE.Vector3(0, 1.7, 0))
  const phaseRef = useRef('idle') // 'travel' | 'settle'
  const orbitRef = useRef({ angle: 0, radius: 0, cx: 0, cz: 0, y: 0, t: 0 })

  useEffect(() => {
    if (!tourStarted) {
      useWorldStore.getState().setCinematicPlaying(false)
      return undefined
    }

    const store = useWorldStore.getState()
    const waypoint = cinematicWaypoints[cinematicZoneIndex]
    const lookTarget = new THREE.Vector3(...waypoint.lookAt)

    store.setCinematicPlaying(true)
    store.setHasInteracted()
    store.setZone(waypoint.zone)
    store.closePanel() // opens on arrival for read-at-monument waypoints

    phaseRef.current = 'travel'

    let advanced = false
    let dwell = 0
    let interval = null

    const advance = () => {
      if (advanced) return
      advanced = true
      if (interval) window.clearInterval(interval)
      useWorldStore.getState().advanceCinematicZone()
    }

    const onArrive = () => {
      phaseRef.current = 'settle'
      // Orbit parameters: sway gently around the monument.
      const dx = camera.position.x - lookTarget.x
      const dz = camera.position.z - lookTarget.z
      orbitRef.current = {
        angle: Math.atan2(dz, dx),
        radius: Math.hypot(dx, dz),
        cx: lookTarget.x,
        cz: lookTarget.z,
        y: camera.position.y,
        t: 0,
      }
      if (waypoint.projectId) {
        useWorldStore.getState().openPanel(waypoint.projectId)
      }
      interval = window.setInterval(() => {
        const s = useWorldStore.getState()
        if (s.tourPaused) return
        if (waypoint.projectId) {
          if (!s.panelOpen) advance()
        } else {
          dwell += 0.3
          if (dwell >= 3.5) advance()
        }
      }, 300)
    }

    const framedPos = frameForAspect(waypoint.pos, waypoint.lookAt, size)

    const tween = gsap.to(camera.position, {
      x: framedPos.x,
      y: framedPos.y,
      z: framedPos.z,
      duration: waypoint.duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        // Ease the look target toward the new one — no whip-pan between legs.
        lookRef.current.lerp(lookTarget, 0.06)
        camera.lookAt(lookRef.current)
      },
      onComplete: onArrive,
    })

    return () => {
      tween.kill()
      if (interval) window.clearInterval(interval)
    }
  }, [camera, cinematicZoneIndex, tourStarted, size])

  // Gentle idle orbit while settled at a monument, so the frame breathes.
  useFrame((_, delta) => {
    if (REDUCED_MOTION) return // hold a static frame for motion-sensitive visitors
    if (!tourStarted || phaseRef.current !== 'settle') return
    if (useWorldStore.getState().tourPaused) return
    const o = orbitRef.current
    o.t += delta
    const angle = o.angle + Math.sin(o.t * 0.3) * 0.14
    camera.position.x = o.cx + Math.cos(angle) * o.radius
    camera.position.z = o.cz + Math.sin(angle) * o.radius
    camera.position.y = o.y + Math.sin(o.t * 0.5) * 0.4
    camera.lookAt(o.cx, lookRef.current.y, o.cz)
  })

  return null
}
