import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import useWorldStore from '../store/useWorldStore'

/**
 * Points first-time desktop visitors at the map — the fast way around a large
 * world. Appears once they start moving (when it's relevant), sits as a glowing
 * card above the compass, and clears the first time the map opens.
 */
export default function MapHintToast() {
  const ref = useRef(null)
  const [dismissed, setDismissed] = useState(false)
  const isMobile = useWorldStore((state) => state.isMobile)
  const hasInteracted = useWorldStore((state) => state.hasInteracted)
  const minimapOpen = useWorldStore((state) => state.minimapOpen)
  const tourStarted = useWorldStore((state) => state.tourStarted)

  const show = hasInteracted && !isMobile && !dismissed && !minimapOpen && !tourStarted

  useEffect(() => {
    if (!ref.current) return undefined
    if (show) {
      const t = gsap.fromTo(
        ref.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
      )
      const auto = gsap.to(ref.current, {
        opacity: 0,
        duration: 0.6,
        delay: 13,
        ease: 'power2.in',
        onComplete: () => setDismissed(true),
      })
      return () => {
        t.kill()
        auto.kill()
      }
    }
    return undefined
  }, [show])

  // Once the map is ever opened, retire the hint for good (it did its job).
  useEffect(() => {
    return useWorldStore.subscribe((state) => {
      if (state.minimapOpen) setDismissed(true)
    })
  }, [])

  if (!show) return null

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        bottom: '176px',
        right: '24px',
        width: '188px',
        opacity: 0,
        pointerEvents: 'none',
        fontFamily: 'Space Mono, monospace',
        zIndex: 175,
      }}
    >
      <div
        style={{
          border: '1px solid rgba(0,255,204,0.45)',
          borderRadius: '8px',
          background: 'rgba(2,12,18,0.86)',
          boxShadow: '0 0 24px rgba(0,255,204,0.18)',
          backdropFilter: 'blur(10px)',
          padding: '12px 14px',
          fontSize: '11px',
          color: 'rgba(222,255,250,0.9)',
          lineHeight: 1.5,
        }}
      >
        World feels big? Press <span style={{ color: '#00FFCC' }}>M</span> or tap
        the compass to open the map and <span style={{ color: '#00FFCC' }}>fast-travel</span> anywhere.
      </div>
      {/* Arrow pointing down at the compass */}
      <div
        style={{
          margin: '2px auto 0',
          width: 0,
          height: 0,
          borderLeft: '8px solid transparent',
          borderRight: '8px solid transparent',
          borderTop: '10px solid rgba(0,255,204,0.55)',
          marginRight: '58px',
          animation: 'maphint-bob 1.2s ease-in-out infinite',
        }}
      />
      <style>
        {`@keyframes maphint-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(4px) } }`}
      </style>
    </div>
  )
}
