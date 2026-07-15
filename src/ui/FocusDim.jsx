import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import useWorldStore from '../store/useWorldStore'

/**
 * A subtle radial darkening behind panels/cards. Pulls focus onto the UI without
 * fully hiding the world, so the reading context stays spatial.
 */
export default function FocusDim() {
  const ref = useRef(null)
  const panelOpen = useWorldStore((state) => state.panelOpen)
  const activeDiscovery = useWorldStore((state) => state.activeDiscovery)
  const active = panelOpen || Boolean(activeDiscovery)

  useEffect(() => {
    if (!ref.current) return
    gsap.to(ref.current, {
      opacity: active ? 1 : 0,
      duration: 0.45,
      ease: 'power2.out',
    })
  }, [active])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        opacity: 0,
        pointerEvents: 'none',
        background:
          'radial-gradient(ellipse at 70% 50%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.55) 100%)',
        zIndex: 90,
      }}
    />
  )
}
