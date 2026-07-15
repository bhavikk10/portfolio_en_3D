import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { personal } from '../data/personal.config'
import useWorldStore from '../store/useWorldStore'

/**
 * Landing card shown the moment loading finishes — the first ten seconds should
 * say who this is and hand over the three ways in (tour / index / free roam),
 * instead of asking the visitor to travel before they learn anything.
 */
const bigButtonStyle = {
  flex: '1 1 130px',
  padding: '13px 10px',
  border: '1px solid rgba(0,255,204,0.5)',
  borderRadius: '6px',
  background: 'rgba(0,255,204,0.08)',
  color: '#00FFCC',
  fontSize: '12px',
  letterSpacing: '0.12em',
  cursor: 'pointer',
  fontFamily: 'Space Mono, monospace',
}

export default function IntroCard() {
  const rootRef = useRef(null)
  const loadingComplete = useWorldStore((state) => state.loadingComplete)
  const introDismissed = useWorldStore((state) => state.introDismissed)
  const isMobile = useWorldStore((state) => state.isMobile)

  const show = loadingComplete && !introDismissed

  useEffect(() => {
    if (!rootRef.current || !show) return undefined
    const tween = gsap.fromTo(
      rootRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.5, delay: 0.2, ease: 'power2.out' },
    )
    return () => tween.kill()
  }, [show])

  if (!show) return null

  const dismiss = () => {
    const store = useWorldStore.getState()
    store.dismissIntro()
    store.dismissMobileNotice() // the card already delivered the mobile message
  }

  const takeTour = () => {
    dismiss()
    useWorldStore.getState().startTour()
  }

  const readIndex = () => {
    dismiss()
    useWorldStore.getState().setQuickViewOpen(true)
  }

  const walkIn = () => {
    dismiss()
    useWorldStore.getState().setHasInteracted()
  }

  return (
    <div
      ref={rootRef}
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(1,3,8,0.55)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        opacity: 0,
        pointerEvents: 'auto',
        zIndex: 480,
        fontFamily: 'Space Mono, monospace',
        padding: '18px',
      }}
    >
      <section
        aria-label="Welcome"
        style={{
          width: 'min(94vw, 500px)',
          background: 'rgba(0,4,8,0.85)',
          border: '1px solid rgba(0,255,204,0.25)',
          borderRadius: '10px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6), 0 0 40px rgba(0,255,204,0.06)',
          padding: isMobile ? '24px 20px' : '30px 28px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: isMobile ? '20px' : '24px', color: '#EAFBF6', letterSpacing: '0.12em' }}>
          {(personal.fullName || personal.name || 'BHAVIK').toUpperCase()}
        </div>
        <div style={{ fontSize: '11px', color: '#00FFCC', letterSpacing: '0.24em', marginTop: '7px' }}>
          {(personal.role || 'AI/ML ENGINEER').toUpperCase()}
        </div>
        <div
          style={{
            fontSize: '13px',
            color: '#bcd4ce',
            marginTop: '14px',
            fontFamily: 'DM Sans, sans-serif',
            lineHeight: 1.6,
          }}
        >
          {personal.tagline || 'I build systems that think.'} This portfolio is a 3D world —
          every project is a monument you can walk up to and read.
        </div>

        {/* Proof strip — the argument in one line. */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '6px 14px',
            marginTop: '16px',
            fontSize: '10px',
            letterSpacing: '0.1em',
            color: 'rgba(0,255,204,0.75)',
          }}
        >
          <span>3 SHIPPED ML SYSTEMS</span>
          <span style={{ color: 'rgba(222,255,250,0.35)' }}>·</span>
          <span>2 FLAGSHIPS IN PREP</span>
          <span style={{ color: 'rgba(222,255,250,0.35)' }}>·</span>
          <span>FULL-STACK + 3D</span>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '22px', flexWrap: 'wrap' }}>
          <button type="button" onClick={takeTour} style={bigButtonStyle}>
            ▶ TAKE THE TOUR
          </button>
          <button type="button" onClick={readIndex} style={bigButtonStyle}>
            READ THE INDEX
          </button>
          {!isMobile && (
            <button
              type="button"
              onClick={walkIn}
              style={{ ...bigButtonStyle, borderColor: 'rgba(222,255,250,0.3)', color: '#EAFBF6', background: 'rgba(222,255,250,0.04)' }}
            >
              WALK IN
            </button>
          )}
        </div>

        {isMobile ? (
          <div style={{ fontSize: '9.5px', color: 'rgba(222,255,250,0.5)', marginTop: '14px', letterSpacing: '0.08em', lineHeight: 1.6 }}>
            ⚠ Best on desktop for full 3D navigation — on mobile, the tour and index carry everything.
          </div>
        ) : (
          <div style={{ fontSize: '9.5px', color: 'rgba(222,255,250,0.5)', marginTop: '14px', letterSpacing: '0.1em' }}>
            WASD MOVE · DRAG LOOK · E INSPECT · M MAP · H HELP
          </div>
        )}
      </section>
    </div>
  )
}
