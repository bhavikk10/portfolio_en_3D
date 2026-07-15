import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Vignette,
} from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import { Vector2 } from 'three'
import useWorldStore from '../store/useWorldStore'

export default function PostProcessing() {
  // Mobile keeps Bloom (the identity of the look) but drops the extra passes.
  const isMobile = useWorldStore.getState().isMobile

  return (
    <EffectComposer>
      {/* Threshold sits below TIER.NAV so routes and gates glow, and above
          TIER.DECOR so set dressing stays quiet. See visualTiers.js. */}
      <Bloom
        mipmapBlur
        luminanceThreshold={0.15}
        luminanceSmoothing={0.6}
        intensity={1.35}
        radius={0.85}
      />
      {!isMobile && (
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={new Vector2(0.0006, 0.0006)}
        />
      )}
      {!isMobile && (
        <Vignette
          offset={0.32}
          darkness={0.62}
          blendFunction={BlendFunction.NORMAL}
        />
      )}
    </EffectComposer>
  )
}
