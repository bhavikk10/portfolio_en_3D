import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import useWorldStore from '../store/useWorldStore'

/**
 * A quick radial vignette flash on fast-travel / tour arrival, so a teleport reads
 * as an arrival rather than a hard cut.
 */
const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function ArrivalFlash() {
  const ref = useRef(null)
  const arrivalPulse = useWorldStore((state) => state.arrivalPulse)
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    if (!ref.current || REDUCED_MOTION) return
    gsap.fromTo(
      ref.current,
      { opacity: 0.7 },
      { opacity: 0, duration: 0.7, ease: 'power2.out' },
    )
  }, [arrivalPulse])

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
          'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,255,204,0.12) 78%, rgba(0,0,0,0.55) 100%)',
        zIndex: 205,
      }}
    />
  )
}
