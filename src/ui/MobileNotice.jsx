import useWorldStore from '../store/useWorldStore'

/**
 * A one-time "desktop recommended" banner on mobile. Free 3D roam isn't offered on
 * touch, so this points visitors at the two mobile-friendly ways in: the index and
 * the guided tour.
 */
export default function MobileNotice() {
  const isMobile = useWorldStore((state) => state.isMobile)
  const loadingComplete = useWorldStore((state) => state.loadingComplete)
  const dismissed = useWorldStore((state) => state.mobileNoticeDismissed)
  const quickViewOpen = useWorldStore((state) => state.quickViewOpen)
  const introDismissed = useWorldStore((state) => state.introDismissed)
  const dismiss = useWorldStore((state) => state.dismissMobileNotice)

  // Hold it back while the intro card or index is up so it doesn't stack —
  // and the intro card already carries this message, dismissing it for us.
  if (!isMobile || !loadingComplete || dismissed || quickViewOpen || !introDismissed)
    return null

  return (
    <div
      style={{
        position: 'fixed',
        top: '76px',
        left: '12px',
        right: '12px',
        pointerEvents: 'auto',
        background: 'rgba(2,10,18,0.9)',
        border: '1px solid rgba(0,255,204,0.28)',
        borderRadius: '8px',
        backdropFilter: 'blur(12px)',
        padding: '12px 14px',
        zIndex: 320,
        fontFamily: 'Space Mono, monospace',
      }}
    >
      <div style={{ fontSize: '11px', color: '#EAFBF6', lineHeight: 1.5 }}>
        ⚠ Best experienced on desktop for full 3D navigation. On mobile, read the{' '}
        <span style={{ color: '#00FFCC' }}>index</span> or take the{' '}
        <span style={{ color: '#00FFCC' }}>guided tour</span>.
      </div>
      <button
        type="button"
        onClick={dismiss}
        style={{
          marginTop: '10px',
          width: '100%',
          padding: '8px',
          border: '1px solid rgba(0,255,204,0.4)',
          borderRadius: '4px',
          background: 'rgba(0,255,204,0.08)',
          color: '#00FFCC',
          fontSize: '11px',
          letterSpacing: '0.1em',
          cursor: 'pointer',
          fontFamily: 'Space Mono, monospace',
        }}
      >
        GOT IT
      </button>
    </div>
  )
}
