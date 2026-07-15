import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import useWorldStore from '../store/useWorldStore'

/**
 * Staged onboarding. Instead of a static control sheet, the hint advances with
 * what the player has actually done: enter → move → inspect (shown when near an
 * inspectable) → then quietly fades, having taught the map shortcut along the way.
 */
export default function NavHint() {
  const hintRef = useRef(null)
  const isMobile = useWorldStore((state) => state.isMobile)
  const hasInteracted = useWorldStore((state) => state.hasInteracted)
  const inspectPromptVisible = useWorldStore((state) => state.inspectPromptVisible)
  const nearbyLandmark = useWorldStore((state) => state.nearbyLandmark)
  const hasInspected = useWorldStore((state) => state.hasInspected)
  const introDismissed = useWorldStore((state) => state.introDismissed)

  const nearInspectable = inspectPromptVisible || Boolean(nearbyLandmark)

  let stage = 'move'
  if (!hasInteracted) stage = 'enter'
  else if (nearInspectable && !hasInspected) stage = 'inspect'

  // The intro card owns onboarding until it's dismissed — don't double up.
  const suppressed = !introDismissed

  // Fade the ambient "move" hint after a while; keep actionable hints solid.
  useEffect(() => {
    if (!hintRef.current) return undefined
    gsap.killTweensOf(hintRef.current)
    gsap.set(hintRef.current, { opacity: 1 })
    if (stage === 'move') {
      const tween = gsap.to(hintRef.current, {
        opacity: 0,
        duration: 1.2,
        delay: 9,
        ease: 'power2.out',
      })
      return () => tween.kill()
    }
    return undefined
  }, [stage])

  if (suppressed) return null

  if (isMobile) {
    return (
      <div className="mobile-hint">
        Cinematic mode — desktop enables full exploration
      </div>
    )
  }

  if (stage === 'enter') {
    return (
      <div ref={hintRef} className="nav-hint">
        <span>Click to enter the mind</span>
      </div>
    )
  }

  if (stage === 'inspect') {
    return (
      <div ref={hintRef} className="nav-hint">
        <span>Press E to inspect</span>
        <span>M for map</span>
      </div>
    )
  }

  return (
    <div ref={hintRef} className="nav-hint">
      <span>WASD move</span>
      <span>Drag look</span>
      <span>M map</span>
      <span>I index</span>
      <span>H help</span>
    </div>
  )
}
