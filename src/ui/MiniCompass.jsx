import useWorldStore from '../store/useWorldStore'

const SCALE = 38 / 200

const ZONE_LABELS = {
  entry: 'ENTRY',
  core: 'CORE',
  transit: 'VOID',
  corridor_rag: 'PDF',
  corridor_retail: 'RETAIL',
  corridor_web: 'WEB',
  flagship_navis: 'NAVIS',
  flagship_tusz: 'TUSZ',
  flagship_mindspace: 'MIND',
  flagship_x2: '???',
  flagship_x3: '???',
  flagship_x4: '???',
  skills: 'SKILLS',
  contact: 'CONTACT',
}

const ZONE_DOTS = [
  { id: 'rag', label: 'PDF', world: [135, 0], color: '#00FFCC' },
  { id: 'retail_ml', label: 'ML', world: [-135, 0], color: '#4488FF' },
  { id: 'web', label: 'WEB', world: [100, -100], color: '#AADDFF' },
  { id: 'navis', label: 'NAVIS', world: [0, 170], color: '#38BDF8' },
  { id: 'tusz', label: 'TUSZ', world: [120, 120], color: '#C084FC' },
  { id: 'mindspace', label: 'MIND', world: [-118, 118], color: '#FFD166' },
  { id: 'flagship_x2', label: '?', world: [-118, -118], color: '#94A3B8' },
  { id: 'flagship_x3', label: '?', world: [65, 157], color: '#94A3B8' },
  { id: 'flagship_x4', label: '?', world: [-65, 157], color: '#94A3B8' },
]

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function projectWorldToMini([x, z]) {
  return {
    x: 50 + x * SCALE,
    y: 50 + z * SCALE,
  }
}

export default function MiniCompass() {
  const cameraPosition = useWorldStore((state) => state.cameraPosition)
  const cameraHeading = useWorldStore((state) => state.cameraHeading)
  const currentZone = useWorldStore((state) => state.currentZone)
  const toggleMinimap = useWorldStore((state) => state.toggleMinimap)
  const isMobile = useWorldStore((state) => state.isMobile)
  const tourStarted = useWorldStore((state) => state.tourStarted)
  const compassSize = isMobile ? 110 : 140

  // The tour owns the camera and the bottom of the screen — the compass is dead
  // weight there and collides with the tour controls on small screens.
  if (tourStarted) return null

  const playerX = clamp(50 + cameraPosition.x * SCALE, 12, 88)
  const playerY = clamp(50 + cameraPosition.z * SCALE, 12, 88)
  const playerDirectionX = playerX + Math.sin(cameraHeading) * 6
  const playerDirectionY = playerY + Math.cos(cameraHeading) * 6
  const zoneName = ZONE_LABELS[currentZone] || currentZone?.toUpperCase() || 'VOID'

  return (
    <aside
      aria-label={`Current zone ${zoneName}`}
      role="button"
      tabIndex={0}
      onClick={toggleMinimap}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          toggleMinimap()
        }
      }}
      style={{
        position: 'fixed',
        bottom: isMobile ? '16px' : '24px',
        right: isMobile ? '16px' : '24px',
        zIndex: 150,
        pointerEvents: 'auto',
        cursor: 'pointer',
        width: `${compassSize}px`,
        opacity: 0.85,
      }}
    >
      <style>
        {`
          @keyframes radar-sweep {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>

      <svg viewBox="0 0 100 100" width={compassSize} height={compassSize} aria-hidden="true">
        <circle cx="50" cy="50" r="46" stroke="#00FFCC" strokeWidth="0.5" fill="none" opacity="0.3" />
        <circle cx="50" cy="50" r="38" stroke="#00FFCC" strokeWidth="0.3" fill="none" opacity="0.15" />

        <line x1="50" y1="12" x2="50" y2="88" stroke="#00FFCC" strokeWidth="0.3" opacity="0.1" />
        <line x1="12" y1="50" x2="88" y2="50" stroke="#00FFCC" strokeWidth="0.3" opacity="0.1" />

        <g style={{ transformOrigin: '50px 50px', animation: 'radar-sweep 8s linear infinite' }}>
          <line x1="50" y1="50" x2="50" y2="12" stroke="#00FFCC" strokeWidth="0.5" opacity="0.15" />
        </g>

        {ZONE_DOTS.map((dot) => {
          const point = projectWorldToMini(dot.world)

          return (
            <g key={dot.id}>
              <circle cx={point.x} cy={point.y} r="2.5" fill={dot.color} opacity="0.7" />
              <text
                x={point.x}
                y={point.y - 5}
                textAnchor="middle"
                fontSize="4"
                fontFamily="Space Mono, monospace"
                fill={dot.color}
                opacity="0.6"
              >
                {dot.label}
              </text>
            </g>
          )
        })}

        <circle cx="50" cy="50" r="7" stroke="#00FFCC" strokeWidth="0.5" fill="none" opacity="0.3" />
        <circle cx="50" cy="50" r="3.5" fill="#00FFCC" opacity="0.9" />

        <line
          x1={playerX}
          y1={playerY}
          x2={playerDirectionX}
          y2={playerDirectionY}
          stroke="#ffffff"
          strokeWidth="1"
          opacity="0.8"
        />
        <circle cx={playerX} cy={playerY} r="2" fill="#ffffff" opacity="0.9" />
      </svg>

      <div
        style={{
          fontSize: '11px',
          fontFamily: 'Space Mono, monospace',
          color: '#00FFCC',
          letterSpacing: '0.15em',
          textAlign: 'center',
          marginTop: '6px',
          opacity: 0.7,
          textTransform: 'uppercase',
        }}
      >
        {zoneName}
      </div>

      <div
        style={{
          fontSize: '8px',
          fontFamily: 'Space Mono, monospace',
          color: '#556677',
          letterSpacing: '0.1em',
          textAlign: 'center',
          marginTop: '4px',
          textTransform: 'uppercase',
        }}
      >
        {isMobile ? 'TAP TO EXPAND' : 'TAP · M TO EXPAND'}
      </div>
    </aside>
  )
}
