import useWorldStore from '../store/useWorldStore'
import { personal } from '../data/personal.config'

/**
 * Persistent top-left identity + links. A reviewer gets who this is and where to
 * find the work in the first second, without having to navigate the world. Each
 * link is omitted while its config field is blank, so nothing dead-ends.
 */
const linkButtonStyle = {
  pointerEvents: 'auto',
  border: '1px solid rgba(0,255,204,0.32)',
  borderRadius: '4px',
  background: 'rgba(0,255,204,0.06)',
  color: '#00FFCC',
  padding: '5px 11px',
  fontSize: '10px',
  letterSpacing: '0.12em',
  cursor: 'pointer',
  fontFamily: 'Space Mono, monospace',
}

export default function IdentityBadge() {
  const setQuickViewOpen = useWorldStore((state) => state.setQuickViewOpen)
  const setHelpOpen = useWorldStore((state) => state.setHelpOpen)
  const startTour = useWorldStore((state) => state.startTour)
  const tourStarted = useWorldStore((state) => state.tourStarted)
  const isMobile = useWorldStore((state) => state.isMobile)
  // On mobile keep the two contact-critical links beside INDEX — the moment
  // someone is impressed must not be the moment they can't reach me.
  const allLinks = [
    personal.github && { label: 'GITHUB', href: personal.github },
    personal.linkedin && { label: 'LINKEDIN', href: personal.linkedin },
    personal.email && { label: 'EMAIL', href: `mailto:${personal.email}` },
    personal.resumeUrl && { label: 'RESUME', href: personal.resumeUrl, download: true },
  ].filter(Boolean)
  const links = isMobile
    ? allLinks.filter((l) => l.label === 'EMAIL' || l.label === 'RESUME')
    : allLinks

  const openLink = (link) => {
    if (link.download) {
      const el = document.createElement('a')
      el.href = link.href
      el.download = ''
      document.body.appendChild(el)
      el.click()
      el.remove()
      return
    }
    window.open(link.href, '_blank', 'noopener')
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: '22px',
        left: '24px',
        pointerEvents: 'none',
        fontFamily: 'Space Mono, monospace',
        zIndex: 160,
      }}
    >
      <div style={{ fontSize: '15px', color: '#EAFBF6', letterSpacing: '0.14em' }}>
        {(personal.name || 'BHAVIK').toUpperCase()}
      </div>
      {!isMobile && (
        <div
          style={{
            fontSize: '10px',
            color: '#00FFCC',
            letterSpacing: '0.22em',
            marginTop: '3px',
            opacity: 0.8,
          }}
        >
          {(personal.role || 'AI / ML ENGINEER').toUpperCase()}
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
        {/* Always available — the single-page escape hatch. */}
        <button
          type="button"
          onClick={() => setQuickViewOpen(true)}
          style={{ ...linkButtonStyle, borderColor: 'rgba(0,255,204,0.5)' }}
        >
          INDEX
        </button>
        {!isMobile && !tourStarted && (
          <button type="button" onClick={startTour} style={{ ...linkButtonStyle, borderColor: 'rgba(0,255,204,0.5)' }}>
            ▶ TOUR
          </button>
        )}
        {!isMobile && (
          <button type="button" onClick={() => setHelpOpen(true)} style={linkButtonStyle}>
            HELP
          </button>
        )}
        {links.map((link) => (
          <button
            key={link.label}
            type="button"
            onClick={() => openLink(link)}
            style={linkButtonStyle}
          >
            {link.label}
          </button>
        ))}
      </div>
    </div>
  )
}
