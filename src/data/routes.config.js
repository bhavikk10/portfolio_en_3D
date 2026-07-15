/**
 * Canonical world positions for the flagship islands, so every consumer
 * (islands, landmarks, gates, routes, proximity) agrees on one source of truth.
 * Flagships sit farther out than standard corridors so they read as the bigger,
 * more distant tier. Compass: NAVIS=S, TUSZ=SE, X1=SW, X2=NW.
 */
export const FLAGSHIP_ISLANDS = [
  { id: 'navis', label: 'NAVIS', status: 'dossier', color: '#38BDF8', position: [0, 0, 170] },
  { id: 'tusz', label: 'TUSZ', status: 'dossier', color: '#C084FC', position: [120, 0, 120] },
  // The portfolio itself, exhibited as a monument. Meta on purpose.
  {
    id: 'mindspace',
    label: 'THE MIND SPACE',
    status: 'live',
    tagline: 'FLAGSHIP · LIVE — YOU ARE STANDING IN IT',
    color: '#FFD166',
    position: [-118, 0, 118],
  },
  { id: 'flagship_x2', label: '???', status: 'undisclosed', color: '#94A3B8', position: [-118, 0, -118] },
  // Southern crescent — two reserved slots fanned between TUSZ and NAVIS / NAVIS and X1.
  { id: 'flagship_x3', label: '???', status: 'undisclosed', color: '#94A3B8', position: [65, 0, 157] },
  { id: 'flagship_x4', label: '???', status: 'undisclosed', color: '#94A3B8', position: [-65, 0, 157] },
]

/**
 * Primary routes radiating from the Core to each destination. Colours match each
 * zone's identity colour so the player can read "where does this lead" at a glance.
 * Consumed by OpenWorldHub (branches + synapse pulses) and Zone_Core vertical guides.
 */
export const CORE_ROUTES = [
  {
    id: 'rag',
    color: '#00FFCC',
    points: [
      [7, 0.3, 0],
      [45, 0.3, 0],
      [110, 0.3, 0],
    ],
  },
  {
    id: 'retail_ml',
    color: '#4488FF',
    points: [
      [-7, 0.3, 0],
      [-45, 0.3, 0],
      [-110, 0.3, 0],
    ],
  },
  {
    id: 'web',
    color: '#AADDFF',
    points: [
      [5, 0.3, -5],
      [40, 0.3, -40],
      [75, 0.3, -75],
    ],
  },
  // Flagship routes — longer, reaching the farther monuments.
  {
    id: 'navis',
    color: '#38BDF8',
    points: [
      [0, 0.3, 10],
      [0, 0.3, 82],
      [0, 0.3, 155],
    ],
  },
  {
    id: 'tusz',
    color: '#C084FC',
    points: [
      [7, 0.3, 7],
      [58, 0.3, 58],
      [110, 0.3, 110],
    ],
  },
  {
    id: 'mindspace',
    color: '#FFD166',
    points: [
      [-7, 0.3, 7],
      [-58, 0.3, 58],
      [-110, 0.3, 110],
    ],
  },
  {
    id: 'flagship_x2',
    color: '#94A3B8',
    points: [
      [-7, 0.3, -7],
      [-58, 0.3, -58],
      [-110, 0.3, -110],
    ],
  },
  {
    id: 'flagship_x3',
    color: '#94A3B8',
    points: [
      [4, 0.3, 9],
      [28, 0.3, 66],
      [60, 0.3, 145],
    ],
  },
  {
    id: 'flagship_x4',
    color: '#94A3B8',
    points: [
      [-4, 0.3, 9],
      [-28, 0.3, 66],
      [-60, 0.3, 145],
    ],
  },
]

/**
 * Fast-travel destinations. `position` is where the camera lands; `heading` is the
 * yaw it faces on arrival. For the cardinal cases heading is exact; diagonals use
 * heading = atan2(dx, dz) + π to face the island from the landing spot.
 */
export const TRAVEL_DESTINATIONS = [
  { id: 'core', label: 'CORE', tier: 'primary', color: '#8BE9FD', map: [0, 0], position: [0, 6, -22], heading: 0 },
  { id: 'entry', label: 'ENTRY', tier: 'edge', color: '#8899AA', map: [0, -160], position: [0, 1.7, -150], heading: 0 },
  { id: 'rag', label: 'PDF', tier: 'project', color: '#00FFCC', map: [135, 0], position: [111, 1.7, 0], heading: -Math.PI / 2 },
  { id: 'retail_ml', label: 'RETAIL', tier: 'project', color: '#4488FF', map: [-135, 0], position: [-111, 1.7, 0], heading: Math.PI / 2 },
  { id: 'web', label: 'WEB', tier: 'project', color: '#AADDFF', map: [100, -100], position: [83, 1.7, -83], heading: -Math.PI / 4 },
  { id: 'navis', label: 'NAVIS ★', tier: 'flagship', color: '#38BDF8', map: [0, 170], position: [0, 2, 148], heading: Math.PI },
  { id: 'tusz', label: 'TUSZ ★', tier: 'flagship', color: '#C084FC', map: [120, 120], position: [106, 2, 106], heading: -Math.PI * 0.75 },
  { id: 'mindspace', label: 'MIND ★', tier: 'flagship', color: '#FFD166', map: [-118, 118], position: [-104, 2, 104], heading: Math.PI * 0.75 },
  { id: 'flagship_x2', label: '???', tier: 'flagship', color: '#94A3B8', map: [-118, -118], position: [-104, 2, -104], heading: Math.PI / 4 },
  { id: 'flagship_x3', label: '???', tier: 'flagship', color: '#94A3B8', map: [65, 157], position: [56, 2, 135], heading: Math.PI + 0.393 },
  { id: 'flagship_x4', label: '???', tier: 'flagship', color: '#94A3B8', map: [-65, 157], position: [-56, 2, 135], heading: Math.PI - 0.393 },
  { id: 'skills', label: 'SKILLS ▲', tier: 'stacked', color: '#ffffff', map: [37, -125], position: [0, 74, 0], heading: 0 },
  { id: 'contact', label: 'CONTACT ▼', tier: 'stacked', color: '#FFF5E0', map: [-37, 125], position: [0, -26, 0], heading: 0 },
]

/** Vertical guides for the stacked zones. */
export const VERTICAL_ROUTES = [
  {
    id: 'skills',
    color: '#ffffff',
    points: [
      [0, 6, 0],
      [0, 40, 0],
      [0, 78, 0],
    ],
  },
  {
    id: 'contact',
    color: '#FFF5E0',
    points: [
      [0, -6, 0],
      [0, -18, 0],
      [0, -28, 0],
    ],
  },
]
