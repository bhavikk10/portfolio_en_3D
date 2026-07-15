import { cinematicWaypoints } from '../data/cinematic.config'
import { getProjectById } from '../data/projects.config'
import { ZONE_DESC } from '../data/zoneCopy'
import useWorldStore from '../store/useWorldStore'

const ZONE_TITLES = {
  entry: 'ENTRY VOID',
  core: 'CORE NUCLEUS',
  corridor_rag: 'PDF INTELLIGENCE HUB',
  corridor_retail: 'RETAIL ML SUITE',
  corridor_web: 'WEB & APP SYSTEMS',
  flagship_navis: 'NAVIS — FLAGSHIP',
  flagship_tusz: 'TUSZ — FLAGSHIP',
  flagship_mindspace: 'THE MIND SPACE — FLAGSHIP',
  skills: 'SKILL CONSTELLATION',
  contact: 'CONTACT',
}

const ctrlStyle = {
  padding: '7px 12px',
  border: '1px solid rgba(0,255,255,0.35)',
  color: '#00ffff',
  background: 'rgba(0,15,30,0.7)',
  cursor: 'pointer',
  fontFamily: 'Space Mono, monospace',
  fontSize: '12px',
  letterSpacing: '0.1em',
  borderRadius: '4px',
}

export default function CinematicProgress() {
  const tourStarted = useWorldStore((state) => state.tourStarted)
  const tourPaused = useWorldStore((state) => state.tourPaused)
  const activeIndex = useWorldStore((state) => state.cinematicZoneIndex)
  const advance = useWorldStore((state) => state.advanceCinematicZone)
  const prev = useWorldStore((state) => state.prevCinematicZone)
  const setIndex = useWorldStore((state) => state.setCinematicZoneIndex)
  const toggleTourPaused = useWorldStore((state) => state.toggleTourPaused)
  const endTour = useWorldStore((state) => state.endTour)
  const isMobile = useWorldStore((state) => state.isMobile)

  if (!tourStarted) return null

  const waypoint = cinematicWaypoints[activeIndex]
  const title =
    (waypoint?.projectId && getProjectById(waypoint.projectId)?.title) ||
    ZONE_TITLES[waypoint?.zone] ||
    'MIND SPACE'

  // On mobile the project panel already names the place, so the bar just tracks
  // progress — keeping the label to one line so it never grows into the panel.
  const btn = isMobile ? { ...ctrlStyle, padding: '9px 14px', fontSize: '13px' } : ctrlStyle

  // Stops without a project panel would otherwise show pure geometry on mobile —
  // caption them with the zone one-liner so every stop says something.
  const caption =
    isMobile && !waypoint?.projectId
      ? `${title.toUpperCase()} — ${ZONE_DESC[waypoint?.zone] || ''}`.replace(/ — $/, '')
      : null

  return (
    <div className={`cinematic-progress${isMobile ? ' mobile' : ''}`}>
      {caption && <div className="cinematic-caption">{caption}</div>}
      <div className="cinematic-place">
        {activeIndex + 1} / {cinematicWaypoints.length}
        {!isMobile && (
          <>
            {' · '}
            <span style={{ color: '#EAFBF6' }}>{title.toUpperCase()}</span>
          </>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button style={btn} type="button" onClick={prev} aria-label="Previous">
          ◀
        </button>
        <button style={btn} type="button" onClick={toggleTourPaused} aria-label={tourPaused ? 'Resume' : 'Pause'}>
          {tourPaused ? '▶ PLAY' : '⏸ PAUSE'}
        </button>
        <button style={btn} type="button" onClick={advance} aria-label="Next">
          ▶
        </button>
        <button
          style={{ ...btn, borderColor: 'rgba(255,120,120,0.4)', color: '#ff9a9a' }}
          type="button"
          onClick={endTour}
        >
          ✕ END
        </button>
      </div>

      <div className="cinematic-dots" aria-label="Tour stops">
        {cinematicWaypoints.map((wp, index) => (
          <button
            key={`${wp.zone}-${index}`}
            className={index === activeIndex ? 'active' : ''}
            type="button"
            onClick={() => setIndex(index)}
            aria-label={`Jump to ${wp.zone.replaceAll('_', ' ')}`}
          />
        ))}
      </div>
    </div>
  )
}
