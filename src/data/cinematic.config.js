// Guided mobile tour — framed a touch farther back for portrait aspect.
export const cinematicWaypoints = [
  {
    pos: [0, 1.7, -190],
    lookAt: [0, 1.7, 0],
    duration: 3,
    zone: 'entry',
  },
  {
    pos: [0, 8, -34],
    lookAt: [0, 3, 0],
    duration: 4,
    zone: 'core',
  },
  {
    pos: [118, 3, 0],
    lookAt: [135, 3, 0],
    duration: 4,
    zone: 'corridor_rag',
    projectId: 'rag',
  },
  {
    pos: [-118, 3, 0],
    lookAt: [-135, 3, 0],
    duration: 4,
    zone: 'corridor_retail',
    projectId: 'retail_ml',
  },
  {
    // The portfolio's own monument — the World Engine, SW flagship wing.
    pos: [-94, 9, 94],
    lookAt: [-118, 15, 118],
    duration: 4,
    zone: 'flagship_mindspace',
    projectId: 'mindspace',
  },
  {
    // Pulled back from [90,4,-90] — the 1.3×-scaled foundry clipped the camera.
    pos: [82, 6, -80],
    lookAt: [100, 3, -100],
    duration: 4,
    zone: 'corridor_web',
    projectId: 'web',
  },
  {
    pos: [0, 10, 138],
    lookAt: [0, 16, 170],
    duration: 5,
    zone: 'flagship_navis',
    projectId: 'navis',
  },
  {
    pos: [104, 8, 104],
    lookAt: [120, 10, 120],
    duration: 5,
    zone: 'flagship_tusz',
    projectId: 'tusz',
  },
  {
    // Rise above the constellation (mounted at y=80) and look down onto it,
    // so it reads as a star map rather than a wall seen edge-on from below.
    pos: [0, 110, 22],
    lookAt: [0, 80, 0],
    duration: 5,
    zone: 'skills',
    projectId: 'skills',
  },
  {
    pos: [0, -18, 8],
    lookAt: [0, -30, 0],
    duration: 3,
    zone: 'contact',
    projectId: 'contact',
  },
]
