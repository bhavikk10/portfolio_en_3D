import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import useWorldStore from '../store/useWorldStore'

const CONTROLS = [
  ['WASD / Arrows', 'Move through the world'],
  ['Drag / Mouse', 'Look around'],
  ['Space / Ctrl', 'Fly up / down'],
  ['E', 'Inspect the monument you’re near'],
  ['M', 'Open the map · fast-travel'],
  ['C', 'Snap back to the Core hub'],
  ['I', 'Open the single-page index'],
  ['H', 'This help'],
  ['Esc', 'Close any overlay'],
]

const labelStyle = {
  fontSize: '11px',
  color: '#00FFCC',
  letterSpacing: '0.22em',
  marginBottom: '10px',
  marginTop: '22px',
}

/**
 * A short "what is this / how do I use it" overlay. Same modal treatment as the
 * index. Opened with H or the HELP button.
 */
export default function HelpOverlay() {
  const scrimRef = useRef(null)
  const panelRef = useRef(null)
  const helpOpen = useWorldStore((state) => state.helpOpen)
  const setHelpOpen = useWorldStore((state) => state.setHelpOpen)
  const isMobile = useWorldStore((state) => state.isMobile)

  useEffect(() => {
    if (!panelRef.current || !scrimRef.current) return
    if (helpOpen) {
      gsap.to(scrimRef.current, { opacity: 1, duration: 0.25, ease: 'power2.out' })
      gsap.fromTo(
        panelRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.32, ease: 'power3.out' },
      )
      return
    }
    gsap.to(scrimRef.current, { opacity: 0, duration: 0.2, ease: 'power2.in' })
    gsap.to(panelRef.current, { y: 20, opacity: 0, duration: 0.2, ease: 'power2.in' })
  }, [helpOpen])

  return (
    <div
      ref={scrimRef}
      aria-hidden={!helpOpen}
      onClick={() => setHelpOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(2,4,10,0.6)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        opacity: 0,
        pointerEvents: helpOpen ? 'auto' : 'none',
        zIndex: 520,
        fontFamily: 'Space Mono, monospace',
      }}
    >
      <section
        ref={panelRef}
        className="themed-scroll"
        aria-label="Help"
        onClick={(event) => event.stopPropagation()}
        style={{
          width: 'min(92vw, 520px)',
          maxHeight: '86vh',
          overflowY: 'auto',
          background: 'rgba(0,4,8,0.8)',
          border: '1px solid rgba(0,255,204,0.22)',
          borderRadius: '10px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          padding: '28px 26px',
          opacity: 0,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: '18px', color: '#EAFBF6', letterSpacing: '0.1em' }}>THE MIND SPACE</div>
            <div style={{ fontSize: '11px', color: '#00FFCC', letterSpacing: '0.18em', marginTop: '5px' }}>
              A PORTFOLIO YOU WALK THROUGH
            </div>
          </div>
          <button type="button" onClick={() => setHelpOpen(false)} style={{ color: '#00FFCC', background: 'none', border: '1px solid rgba(0,255,204,0.32)', borderRadius: '4px', padding: '4px 10px', fontSize: '10px', cursor: 'pointer' }}>
            {isMobile ? '✕ CLOSE' : 'ESC ✕'}
          </button>
        </div>

        <p style={{ fontSize: '13px', color: '#bcd4ce', lineHeight: 1.7, marginTop: '16px', fontFamily: 'DM Sans, sans-serif' }}>
          Each project is a <strong style={{ color: '#EAFBF6' }}>monument</strong> in a dark neural world.
          Walk up to one and press <span style={{ color: '#00FFCC' }}>E</span> to read about it. Flagship
          projects sit farther out; a few are still classified.
        </p>

        <div style={labelStyle}>CONTROLS</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px' }}>
          {CONTROLS.map(([key, desc]) => (
            <div key={key} style={{ display: 'contents' }}>
              <span style={{ fontSize: '11px', color: '#00FFCC', whiteSpace: 'nowrap' }}>{key}</span>
              <span style={{ fontSize: '12px', color: '#bcd4ce', fontFamily: 'DM Sans, sans-serif' }}>{desc}</span>
            </div>
          ))}
        </div>

        <div style={labelStyle}>WHAT THE COLORS MEAN</div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px 18px',
            fontSize: '11px',
            fontFamily: 'DM Sans, sans-serif',
          }}
        >
          <span style={{ color: '#00FFCC' }}>● AI / ML</span>
          <span style={{ color: '#4488FF' }}>● Data / ML systems</span>
          <span style={{ color: '#AADDFF' }}>● Web & apps</span>
          <span style={{ color: '#C084FC' }}>★ Flagship</span>
          <span style={{ color: '#94A3B8' }}>▓ Undisclosed</span>
        </div>

        <div style={labelStyle}>IN A HURRY?</div>
        <p style={{ fontSize: '12.5px', color: '#9fb8b2', lineHeight: 1.7, fontFamily: 'DM Sans, sans-serif' }}>
          Press <span style={{ color: '#00FFCC' }}>I</span> for the single-page index — every project,
          skill, and link on one screen, with a “Visit” button that flies you straight to any monument.
          Or press <span style={{ color: '#00FFCC' }}>M</span> for the map to fast-travel.
        </p>

        <div style={labelStyle}>UNDER THE HOOD</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 16px', fontFamily: 'DM Sans, sans-serif' }}>
          {[
            ['Triangles', '~357K resident · ~22K drawn per frame'],
            ['Vertices', '~236K across the world'],
            ['Meshes', '~1,595 (495 instanced)'],
            ['Shaders', '26 programs · 3 hand-written GLSL'],
            ['Particles', '~840 GPU-simulated'],
            ['Download', '~410 KB gzipped · zero image assets'],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'contents' }}>
              <span style={{ fontSize: '11px', color: '#00FFCC', whiteSpace: 'nowrap' }}>{k}</span>
              <span style={{ fontSize: '12px', color: '#bcd4ce' }}>{v}</span>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '12px', color: '#e0b877', lineHeight: 1.6, marginTop: '12px', fontFamily: 'DM Sans, sans-serif' }}>
          ⚠ This is a real-time WebGL world with bloom and custom shaders. For a smooth
          60 fps, use a <strong style={{ color: '#FFD166' }}>laptop or desktop with a dedicated GPU</strong>.
          On integrated graphics it still runs, just cooler and slower.
        </p>
      </section>
    </div>
  )
}
