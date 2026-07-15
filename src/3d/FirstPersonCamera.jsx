import { useEffect, useRef, useState } from 'react'
import { PointerLockControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useWorldStore from '../store/useWorldStore'

const MOVE_SPEED = 10
const SPRINT_SPEED = 20
const VERTICAL_SPEED = 8
const DAMPING = 0.85
const BOUNDS = {
  minX: -200,
  maxX: 200,
  minY: -50,
  maxY: 120,
  minZ: -200,
  maxZ: 200,
}

export default function FirstPersonCamera() {
  const { camera, gl } = useThree()
  const controlsRef = useRef()
  const keysRef = useRef({})
  const velocityRef = useRef(new THREE.Vector3())
  const directionRef = useRef(new THREE.Vector3())
  const yawRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const dragRef = useRef({
    active: false,
    pointerId: null,
    x: 0,
    y: 0,
  })
  // Some embedded/Chromium contexts reject the Pointer Lock API and spam the
  // console on every click. Once we see that, stop mounting the controls for the
  // session — the drag-to-look fallback already covers navigation.
  const [pointerLockBlocked, setPointerLockBlocked] = useState(false)
  const isMobile = useWorldStore((state) => state.isMobile)
  const hasInteracted = useWorldStore((state) => state.hasInteracted)
  const setPointerLocked = useWorldStore(
    (state) => state.setPointerLocked,
  )
  const setHasInteracted = useWorldStore(
    (state) => state.setHasInteracted,
  )

  useEffect(() => {
    if (isMobile) return undefined

    const keyDown = (event) => {
      keysRef.current[event.code] = true
      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Space',
          'ControlLeft',
          'ControlRight',
        ].includes(event.code)
      ) {
        setHasInteracted()
      }
      if (
        ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(
          event.code,
        )
      ) {
        event.preventDefault()
      }
    }
    const keyUp = (event) => {
      keysRef.current[event.code] = false
    }
    const clearKeys = () => {
      keysRef.current = {}
      velocityRef.current.set(0, 0, 0)
    }

    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('blur', clearKeys)
    return () => {
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', clearKeys)
    }
  }, [isMobile, setHasInteracted])

  useEffect(() => {
    const handleLockError = () => setPointerLockBlocked(true)
    document.addEventListener('pointerlockerror', handleLockError)
    return () =>
      document.removeEventListener('pointerlockerror', handleLockError)
  }, [])

  useEffect(() => {
    if (isMobile) return undefined

    const canvas = gl.domElement

    const startDrag = (event) => {
      setHasInteracted()
      canvas.focus()

      if (document.pointerLockElement === canvas) return

      camera.rotation.reorder('YXZ')
      dragRef.current.active = true
      dragRef.current.pointerId = event.pointerId
      dragRef.current.x = event.clientX
      dragRef.current.y = event.clientY
      canvas.setPointerCapture?.(event.pointerId)
    }

    const dragLook = (event) => {
      const drag = dragRef.current
      if (
        !drag.active ||
        drag.pointerId !== event.pointerId ||
        document.pointerLockElement === canvas
      ) {
        return
      }

      const movementX = event.clientX - drag.x
      const movementY = event.clientY - drag.y
      drag.x = event.clientX
      drag.y = event.clientY

      camera.rotation.y -= movementX * 0.002
      camera.rotation.x = THREE.MathUtils.clamp(
        camera.rotation.x - movementY * 0.002,
        -Math.PI / 2,
        Math.PI / 2,
      )
    }

    const stopDrag = (event) => {
      if (dragRef.current.pointerId !== event.pointerId) return
      dragRef.current.active = false
      dragRef.current.pointerId = null
      canvas.releasePointerCapture?.(event.pointerId)
    }

    canvas.tabIndex = 0
    canvas.addEventListener('pointerdown', startDrag)
    canvas.addEventListener('pointermove', dragLook)
    canvas.addEventListener('pointerup', stopDrag)
    canvas.addEventListener('pointercancel', stopDrag)

    return () => {
      canvas.removeEventListener('pointerdown', startDrag)
      canvas.removeEventListener('pointermove', dragLook)
      canvas.removeEventListener('pointerup', stopDrag)
      canvas.removeEventListener('pointercancel', stopDrag)
    }
  }, [camera, gl, isMobile, setHasInteracted])

  useFrame((_, delta) => {
    if (
      isMobile ||
      (!hasInteracted && !controlsRef.current?.isLocked)
    ) {
      return
    }

    // While a fast-travel tween or the guided tour owns the camera, don't fight it.
    if (
      useWorldStore.getState().travelTarget ||
      useWorldStore.getState().tourStarted
    ) {
      velocityRef.current.set(0, 0, 0)
      return
    }

    const keys = keysRef.current
    const velocity = velocityRef.current
    const direction = directionRef.current.set(0, 0, 0)
    const sprinting = keys.ShiftLeft || keys.ShiftRight
    const speed = sprinting ? SPRINT_SPEED : MOVE_SPEED
    const moving =
      keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD ||
      keys.ArrowUp || keys.ArrowDown || keys.ArrowLeft || keys.ArrowRight

    // Sprint FOV kick — a cheap, instant sense of speed.
    const targetFov = sprinting && moving ? 82 : 75
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * Math.min(1, delta * 6)
      camera.updateProjectionMatrix()
    }

    if (keys.KeyW || keys.ArrowUp) direction.z -= 1
    if (keys.KeyS || keys.ArrowDown) direction.z += 1
    if (keys.KeyA || keys.ArrowLeft) direction.x -= 1
    if (keys.KeyD || keys.ArrowRight) direction.x += 1
    if (keys.Space) direction.y += 1
    if (keys.ControlLeft || keys.ControlRight) direction.y -= 1

    if (direction.lengthSq() > 0) direction.normalize()
    yawRef.current.set(0, camera.rotation.y, 0)
    direction.applyEuler(yawRef.current)

    velocity.x = velocity.x * DAMPING + direction.x * speed * delta
    velocity.y =
      velocity.y * DAMPING + direction.y * VERTICAL_SPEED * delta
    velocity.z = velocity.z * DAMPING + direction.z * speed * delta

    camera.position.add(velocity)
    camera.position.x = THREE.MathUtils.clamp(
      camera.position.x,
      BOUNDS.minX,
      BOUNDS.maxX,
    )
    camera.position.y = THREE.MathUtils.clamp(
      camera.position.y,
      BOUNDS.minY,
      BOUNDS.maxY,
    )
    camera.position.z = THREE.MathUtils.clamp(
      camera.position.z,
      BOUNDS.minZ,
      BOUNDS.maxZ,
    )
  })

  if (isMobile || pointerLockBlocked) return null

  return (
    <PointerLockControls
      ref={controlsRef}
      selector="canvas"
      onLock={() => {
        setPointerLocked(true)
        setHasInteracted()
      }}
      onUnlock={() => setPointerLocked(false)}
    />
  )
}
