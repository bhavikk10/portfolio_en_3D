import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import useWorldStore from '../store/useWorldStore'

/**
 * A one-time nudge toward the single-page view for reviewers who'd rather not
 * navigate a 3D world. Appears shortly after landing, fades on a timer or the
 * moment the player does anything (interacts or opens the quick view).
 */
export default function LandingToast() {
  const toastRef = useRef(null)
  const dismissed = useRef(false)
  const loadingComplete = useWorldStore((state) => state.loadingComplete)
  const hasInteracted = useWorldStore((state) => state.hasInteracted)
  const quickViewOpen = useWorldStore((state) => state.quickViewOpen)
  const isMobile = useWorldStore((state) => state.isMobile)
  const setQuickViewOpen = useWorldStore((state) => state.setQuickViewOpen)

  useEffect(() => {
    if (!toastRef.current || !loadingComplete || isMobile) return undefined
    const tween = gsap.fromTo(
      toastRef.current,
      { opacity: 0, y: -8 },
      { opacity: 1, y: 0, duration: 0.6, delay: 1.2, ease: 'power2.out' },
    )
    const auto = gsap.to(toastRef.current, {
      opacity: 0,
      duration: 0.6,
      delay: 11,
      ease: 'power2.in',
      onComplete: () => {
        dismissed.current = true
      },
    })
    return () => {
      tween.kill()
      auto.kill()
    }
  }, [loadingComplete, isMobile])

  useEffect(() => {
    if (!toastRef.current || dismissed.current) return
    if (hasInteracted || quickViewOpen) {
      dismissed.current = true
      gsap.to(toastRef.current, { opacity: 0, duration: 0.4, ease: 'power2.in' })
    }
  }, [hasInteracted, quickViewOpen])

  if (isMobile) return null

  return (
    <button
      ref={toastRef}
      type="button"
      onClick={() => setQuickViewOpen(true)}
      style={{
        position: 'fixed',
        top: '84px',
        left: '50%',
        transform: 'translateX(-50%)',
        pointerEvents: 'auto',
        opacity: 0,
        border: '1px solid rgba(0,255,204,0.28)',
        borderRadius: '999px',
        background: 'rgba(2,10,18,0.6)',
        backdropFilter: 'blur(12px)',
        color: 'rgba(222,255,250,0.85)',
        padding: '8px 18px',
        fontSize: '11px',
        letterSpacing: '0.1em',
        cursor: 'pointer',
        fontFamily: 'Space Mono, monospace',
        zIndex: 170,
      }}
    >
      In a hurry? Press <span style={{ color: '#00FFCC' }}>I</span> for the single-page view
    </button>
  )
}
