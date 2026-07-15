export const discoveries = [
  {
    id: 'arrival-relay',
    title: 'Arrival Relay',
    eyebrow: 'Discovery Beacon',
    description:
      'A navigation relay that stabilizes the long approach from the entry void into the observatory.',
    position: [0, 2.1, -92],
    color: '#BFEFFF',
  },
  {
    id: 'bridge-spine',
    title: 'Skybridge Spine',
    eyebrow: 'Route System',
    description:
      'These illuminated ribs mark safe traversal lanes through the floating research infrastructure.',
    position: [0, 2.4, -45],
    color: '#8BE9FD',
  },
  {
    id: 'rag-archive-relay',
    title: 'Archive Relay',
    eyebrow: 'Retrieval Wing',
    description:
      'Document slabs, OCR scans, and vector traces converge toward the document intelligence corridor.',
    position: [27, 2.2, -7],
    color: '#00FFCC',
    projectId: 'rag',
  },
  {
    id: 'retail-signal-relay',
    title: 'Commerce Signal Relay',
    eyebrow: 'Retail ML Wing',
    description:
      'Datapoint clusters represent segmentation, forecasting, churn, and customer value signals.',
    position: [-27, 2.2, -7],
    color: '#6EA8FF',
    projectId: 'retail_ml',
  },
  {
    id: 'dossier-relay',
    title: 'Encrypted Dossier Relay',
    eyebrow: 'Flagship Approach',
    description:
      'A relay guarding the flagship wings — NAVIS and deeper research signals coming online, some still classified.',
    position: [0, 2.2, 30],
    color: '#38BDF8',
  },
  {
    id: 'interface-relay',
    title: 'Interface Relay',
    eyebrow: 'Web Wing',
    description:
      'Window frames and network traces orbit the full-stack systems branch of the world.',
    position: [23, 2.2, 23],
    color: '#C8E7FF',
    projectId: 'web',
  },
]

export const getDiscoveryById = (id) =>
  discoveries.find((discovery) => discovery.id === id)

export const decorativeAssets = [
  {
    id: 'north-observatory',
    title: 'North Observatory',
    position: [-72, 10, -112],
    color: '#8BE9FD',
    modelUrl: null,
  },
  {
    id: 'east-data-vault',
    title: 'East Data Vault',
    position: [92, 8, 58],
    color: '#00FFCC',
    modelUrl: null,
  },
  {
    id: 'west-forecast-array',
    title: 'West Forecast Array',
    position: [-94, 9, 70],
    color: '#6EA8FF',
    modelUrl: null,
  },
]
