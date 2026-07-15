import { useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import * as THREE from 'three'
import CinematicCamera from './3d/CinematicCamera'
import FirstPersonCamera from './3d/FirstPersonCamera'
import PostProcessing from './3d/PostProcessing'
import ProximityManager from './3d/ProximityManager'
import TravelController from './3d/TravelController'
import World from './3d/World'
import useWorldStore from './store/useWorldStore'
import UIOverlay from './ui/UIOverlay'

function AssetProgressBridge() {
  const { active, progress } = useProgress()
  const { gl } = useThree()
  const setLoadingProgress = useWorldStore(
    (state) => state.setLoadingProgress,
  )

  useEffect(() => {
    setLoadingProgress(active ? progress : 100)
  }, [active, gl, progress, setLoadingProgress])

  return null
}

// `?capture=1` additionally exposes the renderer for spec measurement. The
// drawing buffer itself is always kept readable so canvas screenshots
// (og image, sharing) work on any URL — the GPU-memory cost is one extra
// framebuffer, negligible for this scene.
const CAPTURE_MODE =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).get('capture') === '1'

export default function ExperienceRoot() {
  // Read once at mount — isMobile is seeded synchronously in the store.
  const isMobile = useWorldStore.getState().isMobile

  useEffect(() => {
    const handleInspectKey = (event) => {
      if (event.code !== 'KeyE') return

      const { inspectPromptVisible, inspectTarget, openPanel } =
        useWorldStore.getState()
      if (inspectPromptVisible && inspectTarget) {
        openPanel(inspectTarget)
      }
    }

    window.addEventListener('keydown', handleInspectKey)
    return () => window.removeEventListener('keydown', handleInspectKey)
  }, [])

  return (
    <>
      <Canvas
        camera={{
          fov: 75,
          near: 0.1,
          far: 500,
          position: [0, 1.7, -160],
          rotation: [0, Math.PI, 0],
        }}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true,
        }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.12
          gl.outputColorSpace = THREE.SRGBColorSpace
          if (CAPTURE_MODE) {
            // Dev-only: lets the og-capture / spec-measurement scripts read
            // renderer.info (draw calls, triangles) from the console.
            window.__mindspace = { gl, scene }
          }
        }}
        shadows
        style={{ width: '100vw', height: '100vh' }}
      >
        <AssetProgressBridge />
        <FirstPersonCamera />
        <CinematicCamera />
        <ProximityManager />
        <TravelController />
        <World />
        <PostProcessing />
      </Canvas>
      <UIOverlay />
    </>
  )
}
