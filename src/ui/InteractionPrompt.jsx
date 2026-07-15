import { getDiscoveryById } from '../data/discoveries.config'
import { getLandmarkById } from '../data/landmarks.config'
import useWorldStore from '../store/useWorldStore'

export default function InteractionPrompt() {
  const nearbyLandmark = useWorldStore((state) => state.nearbyLandmark)
  const hoveredLandmark = useWorldStore((state) => state.hoveredLandmark)
  const nearbyDiscovery = useWorldStore((state) => state.nearbyDiscovery)
  const hoveredDiscovery = useWorldStore((state) => state.hoveredDiscovery)
  const isMobile = useWorldStore((state) => state.isMobile)
  const tourStarted = useWorldStore((state) => state.tourStarted)
  const panelOpen = useWorldStore((state) => state.panelOpen)
  const quickViewOpen = useWorldStore((state) => state.quickViewOpen)

  const discovery = getDiscoveryById(hoveredDiscovery || nearbyDiscovery)
  const landmark = getLandmarkById(hoveredLandmark || nearbyLandmark)
  const target = discovery || landmark

  // Keyboard affordance — hide on mobile and whenever the tour or a reading
  // surface owns the screen (prevents overlap with the tour bar and panel).
  if (!target || isMobile || tourStarted || panelOpen || quickViewOpen) return null

  return (
    <aside
      style={{
        position: 'fixed',
        left: '50%',
        bottom: '34px',
        transform: 'translateX(-50%)',
        padding: '10px 14px',
        border: `1px solid ${(target.color || '#00FFCC')}44`,
        background: 'rgba(0,0,0,0.72)',
        backdropFilter: 'blur(10px)',
        color: target.color || '#00FFCC',
        pointerEvents: 'none',
        zIndex: 230,
        fontFamily: 'Space Mono, monospace',
        textAlign: 'center',
        letterSpacing: '0.08em',
        boxShadow: `0 0 24px ${(target.color || '#00FFCC')}18`,
      }}
    >
      <div style={{ fontSize: '9px', opacity: 0.62 }}>
        {target.eyebrow || 'INTERACTION'}
      </div>
      <div style={{ fontSize: '12px', color: '#ffffff', marginTop: '4px' }}>
        [ E ] INSPECT — {target.title}
      </div>
    </aside>
  )
}
