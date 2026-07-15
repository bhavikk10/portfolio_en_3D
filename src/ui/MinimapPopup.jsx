import gsap from 'gsap'
import { useEffect, useMemo, useRef, useState } from 'react'
import useWorldStore from '../store/useWorldStore'
import { TRAVEL_DESTINATIONS } from '../data/routes.config'

const MAP_SCALE = 1.05
const PLAYER_LIMIT = 210

const ZONE_NAMES = {
  entry: 'ENTRY VOID',
  core: 'CORE NUCLEUS',
  transit: 'TRANSIT VOID',
  corridor_rag: 'PDF INTELLIGENCE HUB',
  corridor_retail: 'RETAIL ML',
  corridor_web: 'WEB & APPS',
  flagship_navis: 'NAVIS — FLAGSHIP WING',
  flagship_tusz: 'TUSZ — FLAGSHIP WING',
  flagship_mindspace: 'THE MIND SPACE — FLAGSHIP WING',
  flagship_x2: 'UNDISCLOSED SIGNAL',
  flagship_x3: 'UNDISCLOSED SIGNAL',
  flagship_x4: 'UNDISCLOSED SIGNAL',
  skills: 'SKILL CONSTELLATION',
  contact: 'CONTACT CHAMBER',
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']

function headingToCardinal(heading) {
  const deg = ((-heading * 180) / Math.PI + 180) % 360
  const index = Math.round(((deg + 360) % 360) / 45) % 8
  return COMPASS[index]
}

function altitudeReadout(y) {
  if (y > 20) return `ALT +${Math.round(y)}m`
  if (y < -8) return `BELOW ${Math.round(y)}m`
  return 'SURFACE'
}

function distanceTo(pos, dest) {
  const dx = pos.x - dest.position[0]
  const dy = pos.y - dest.position[1]
  const dz = pos.z - dest.position[2]
  return Math.round(Math.hypot(dx, dy, dz))
}

function nearestDestination(pos) {
  let best = null
  let bestDistance = Infinity
  for (const dest of TRAVEL_DESTINATIONS) {
    const distance = distanceTo(pos, dest)
    if (distance < bestDistance) {
      best = dest
      bestDistance = distance
    }
  }
  return { label: best?.label ?? '—', meters: bestDistance }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export default function MinimapPopup() {
  const scrimRef = useRef(null)
  const panelRef = useRef(null)
  const minimapOpen = useWorldStore((state) => state.minimapOpen)
  const setMinimapOpen = useWorldStore((state) => state.setMinimapOpen)
  const currentZone = useWorldStore((state) => state.currentZone)
  const cameraPosition = useWorldStore((state) => state.cameraPosition)
  const cameraHeading = useWorldStore((state) => state.cameraHeading)
  const setTravelTarget = useWorldStore((state) => state.setTravelTarget)
  const [hovered, setHovered] = useState(null)

  // Concentric radar rings instead of a square grid.
  const rings = useMemo(() => [50, 100, 150, 200].map((r) => r * MAP_SCALE), [])

  useEffect(() => {
    if (!panelRef.current || !scrimRef.current) return

    if (minimapOpen) {
      gsap.to(scrimRef.current, { opacity: 1, duration: 0.25, ease: 'power2.out' })
      gsap.fromTo(
        panelRef.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(1.6)' },
      )
      return
    }
    gsap.to(scrimRef.current, { opacity: 0, duration: 0.2, ease: 'power2.in' })
    gsap.to(panelRef.current, { scale: 0.9, opacity: 0, duration: 0.2, ease: 'power2.in' })
  }, [minimapOpen])

  const playerX = clamp(cameraPosition.x * MAP_SCALE, -PLAYER_LIMIT, PLAYER_LIMIT)
  const playerY = clamp(cameraPosition.z * MAP_SCALE, -PLAYER_LIMIT, PLAYER_LIMIT)
  const directionX = playerX + Math.sin(cameraHeading) * 24
  const directionY = playerY + Math.cos(cameraHeading) * 24
  const zoneName = ZONE_NAMES[currentZone] || currentZone?.toUpperCase() || 'VOID'
  const cardinal = headingToCardinal(cameraHeading)
  const altitude = altitudeReadout(cameraPosition.y)
  const nearest = nearestDestination(cameraPosition)

  const hoveredDest = hovered ? TRAVEL_DESTINATIONS.find((d) => d.id === hovered) : null
  const footerRight = hoveredDest
    ? `${hoveredDest.label} · ${distanceTo(cameraPosition, hoveredDest)}m away`
    : null

  const travelTo = (dest) => {
    setTravelTarget({ position: dest.position, heading: dest.heading, label: dest.label })
    setMinimapOpen(false)
  }

  return (
    <div
      ref={scrimRef}
      aria-hidden={!minimapOpen}
      onClick={() => setMinimapOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(2,4,10,0.55)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        opacity: 0,
        pointerEvents: minimapOpen ? 'auto' : 'none',
        zIndex: 400,
      }}
    >
      <section
        ref={panelRef}
        aria-label="Mind space navigation map"
        onClick={(event) => event.stopPropagation()}
        style={{
          width: 'min(74vw, 700px)',
          height: 'min(78vh, 600px)',
          maxWidth: '92vw',
          background: 'rgba(0,4,8,0.72)',
          border: '1px solid rgba(0,255,204,0.22)',
          borderRadius: '10px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6), inset 0 0 60px rgba(0,255,204,0.04)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          fontFamily: 'Space Mono, monospace',
          opacity: 0,
        }}
      >
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            fontSize: '12px',
            color: '#00FFCC',
            letterSpacing: '0.24em',
          }}
        >
          <span>MIND SPACE — NAVIGATION</span>
          <span style={{ fontSize: '10px', color: '#667788', letterSpacing: '0.12em' }}>
            CLICK A NODE TO TRAVEL · ESC TO CLOSE
          </span>
        </header>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '12px' }}>
          <svg viewBox="-240 -220 480 440" width="100%" height="100%" style={{ display: 'block', maxHeight: '100%' }}>
            {/* Radar rings + spokes */}
            {rings.map((r) => (
              <circle key={`ring-${r}`} cx="0" cy="0" r={r} stroke="#00FFCC" strokeWidth="0.4" fill="none" opacity="0.08" />
            ))}
            {[0, 45, 90, 135].map((deg) => {
              const a = (deg * Math.PI) / 180
              const x = Math.cos(a) * 210
              const y = Math.sin(a) * 210
              return <line key={`spoke-${deg}`} x1={-x} y1={-y} x2={x} y2={y} stroke="#00FFCC" strokeWidth="0.3" opacity="0.05" />
            })}
            {/* N compass rose */}
            <text x="0" y="-200" textAnchor="middle" fontSize="11" fill="#00FFCC" opacity="0.5" fontFamily="Space Mono, monospace">
              N
            </text>

            {/* Routes to every destination. */}
            {TRAVEL_DESTINATIONS.filter((d) => d.id !== 'core' && d.id !== 'entry').map((dest) => (
              <line
                key={`route-${dest.id}`}
                x1="0"
                y1="0"
                x2={dest.map[0] * MAP_SCALE}
                y2={dest.map[1] * MAP_SCALE}
                stroke={dest.color}
                strokeWidth={hovered === dest.id ? 1.4 : 0.6}
                opacity={hovered === dest.id ? 0.6 : 0.2}
                strokeDasharray="4,5"
              />
            ))}

            {TRAVEL_DESTINATIONS.map((dest) => {
              const cx = dest.map[0] * MAP_SCALE
              const cy = dest.map[1] * MAP_SCALE
              const baseR = dest.tier === 'primary' ? 8 : dest.tier === 'flagship' ? 6 : dest.tier === 'project' ? 6 : 5
              const isHover = hovered === dest.id
              const r = isHover ? baseR + 2 : baseR
              const isFlag = dest.tier === 'flagship'
              const isUndisc = isFlag && dest.label === '???'
              return (
                <g
                  key={dest.id}
                  className="map-dest"
                  data-dest={dest.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => travelTo(dest)}
                  onMouseEnter={() => setHovered(dest.id)}
                  onMouseLeave={() => setHovered((h) => (h === dest.id ? null : h))}
                >
                  <circle cx={cx} cy={cy} r="20" fill="transparent" />
                  <circle cx={cx} cy={cy} r={r + 4} stroke={dest.color} strokeWidth={isHover ? 1 : 0.6} fill="none" opacity={isHover ? 0.7 : 0.35} />
                  {isFlag && !isUndisc ? (
                    <text x={cx} y={cy + 4} textAnchor="middle" fontSize="12" fill={dest.color} opacity="0.95">
                      ★
                    </text>
                  ) : (
                    <circle cx={cx} cy={cy} r={r} fill={dest.color} opacity={isUndisc ? 0.5 : 0.85} />
                  )}
                  <text
                    x={cx}
                    y={cy - r - 6}
                    textAnchor="middle"
                    fontSize={isHover ? 12 : 11}
                    fontFamily="Space Mono, monospace"
                    fill={dest.color}
                    opacity={isHover ? 1 : 0.85}
                  >
                    {dest.label}
                  </text>
                </g>
              )
            })}

            {/* Player marker: pulsing ring + YOU label. */}
            <line x1={playerX} y1={playerY} x2={directionX} y2={directionY} stroke="#ffffff" strokeWidth="2" opacity="0.9" />
            <circle cx={playerX} cy={playerY} r="4.5" fill="#ffffff" opacity="0.95" />
            <circle cx={playerX} cy={playerY} r="10" fill="none" stroke="#ffffff" strokeWidth="0.7" opacity="0.5">
              <animate attributeName="r" values="7;16;7" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.6;0;0.6" dur="2.4s" repeatCount="indefinite" />
            </circle>
            <text x={playerX + 8} y={playerY + 4} fontSize="9" fill="#ffffff" opacity="0.8" fontFamily="Space Mono, monospace">
              YOU
            </text>
          </svg>
        </div>

        {/* Legend */}
        <div
          style={{
            display: 'flex',
            gap: '18px',
            justifyContent: 'center',
            padding: '8px',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            fontSize: '9px',
            color: '#7f93a8',
            letterSpacing: '0.06em',
          }}
        >
          <span>● PROJECT</span>
          <span style={{ color: '#38BDF8' }}>★ FLAGSHIP</span>
          <span style={{ color: '#94A3B8' }}>● UNDISCLOSED</span>
          <span style={{ color: '#fff' }}>◉ YOU</span>
        </div>

        <footer
          style={{
            padding: '12px 20px',
            borderTop: '1px solid rgba(255,255,255,0.07)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span style={{ fontSize: '12px', color: '#00FFCC', letterSpacing: '0.12em' }}>{zoneName}</span>
          <span style={{ display: 'flex', gap: '16px', fontSize: '10px', color: '#6688aa', letterSpacing: '0.08em' }}>
            {footerRight ? (
              <span style={{ color: '#EAFBF6' }}>→ {footerRight}</span>
            ) : (
              <>
                <span>◈ {cardinal}</span>
                <span>{altitude}</span>
                <span>→ {nearest.label} {nearest.meters}m</span>
              </>
            )}
          </span>
        </footer>
      </section>
    </div>
  )
}
