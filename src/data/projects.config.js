// Standard tier: resume-backed, each has a themed corridor.
// Flagship tier: bigger monuments, placeholder content until curated one-by-one.
//   status 'dossier'     — named + one-liner, full write-up in preparation
//   status 'undisclosed' — reserved slot, details classified
// NOTE: per-project GitHub links live as hyperlinks in the resume PDF and are not
// machine-extractable — `github` left blank for Bhavik to paste in.
export const projects = [
  {
    id: 'rag',
    tier: 'standard',
    title: 'PDF Intelligence Hub',
    subtitle: 'Hybrid document retrieval system',
    description:
      'A modular document-intelligence pipeline: pdfplumber extraction, section-aware chunking with page-level attribution, and MiniLM embeddings cached to disk. Two-stage hybrid retrieval fuses BM25 keyword matching with dense vector search, then a cross-encoder re-ranks the shortlist; results are LSA-summarized and shown in a glassmorphic Streamlit UI with an embedded PDF viewer and drag-and-drop upload.',
    type: 'aiml',
    stack: [
      'Python',
      'Streamlit',
      'pdfplumber',
      'BM25',
      'Sentence Transformers',
      'Cross-Encoder',
      'sumy / LSA',
    ],
    github: 'https://github.com/bhavikk10/pdf_extractor',
    demo: null,
    demoMedia: null,
    metrics: [
      '2-stage retrieval — bi-encoder → cross-encoder',
      'Section-aware chunking · page attribution',
      'Embedded PDF viewer · drag-and-drop',
    ],
    details: [
      'pdfplumber extraction with page-number tracking for result attribution',
      'Overlapping + section-aware chunking (header heuristics stop bleed across chapters)',
      'all-MiniLM-L6-v2 embeddings with pickle cache for fast restarts',
      'Two-stage retrieval: BM25 top-30 candidates → MS-MARCO cross-encoder re-rank',
      'sumy LSA extractive summarization of retrieved sections',
      'Dark Streamlit UI: drag-drop upload, Base64 embedded PDF viewer, skip-pages control',
    ],
    corridorTheme: {
      color: '#00FFCC',
      fogColor: '#001a11',
      particleType: 'documents',
    },
  },
  {
    id: 'retail_ml',
    tier: 'standard',
    title: 'Online Retail II Customer Intelligence Suite',
    subtitle: 'End-to-end customer analytics + ML',
    description:
      'An end-to-end customer-intelligence pipeline built on the noisy UCI Online Retail II invoice dataset. Heavy data cleaning and customer-level feature engineering feed a suite of models — retention classification, CLV regression, segmentation, and time-series forecasting — all made interpretable with SHAP and presented in a 6-page React dashboard. Documents its failed experiments and limitations alongside the wins.',
    type: 'aiml',
    stack: [
      'Python',
      'Pandas',
      'scikit-learn',
      'XGBoost',
      'SHAP',
      'Statsmodels',
      'React',
      'Recharts',
    ],
    github: 'https://github.com/bhavikk10/online_retail',
    demo: null,
    demoMedia: null,
    metrics: [
      'CLV R² 0.83 · 5.7× lift @ top decile',
      'Retention F1 0.76 · ROC AUC 0.77',
      '4 segments — 23% of customers → 65% of revenue',
    ],
    details: [
      'Cleaning + filtering noisy invoice data — cancellations, returns, guest IDs',
      'Extensive customer-level feature engineering: RFM, behavioral, return-rate signals',
      '90-day retention classification (XGBoost — F1 0.76, ROC-AUC 0.77)',
      'CLV / future-spend regression (calibrated XGBoost Tweedie — R² 0.83, 5.7× top-decile lift)',
      'KMeans segmentation into 4 actionable business segments',
      'SARIMA time-series forecasting experimentation + SHAP explainability',
      '6-page React dashboard with honest failure analysis',
    ],
    corridorTheme: {
      color: '#4488FF',
      fogColor: '#000d1a',
      particleType: 'datapoints',
    },
  },
  {
    id: 'web',
    tier: 'standard',
    title: 'Web & App Development',
    subtitle: 'Full-stack marketplace + client freelance work',
    description:
      'AveoEarth — a sustainable marketplace with landing pages, product listings, cart flow, authentication, and vendor/admin dashboards on a Next.js + FastAPI + Supabase stack. Alongside it, delivered freelance client frontends: 3 Flutter mobile apps (HomeService, DipDropSquad, MMJ) and 2 responsive React/Vite sites (Shukrana, Vastukriti) deployed on Vercel.',
    type: 'web',
    stack: [
      'Next.js',
      'FastAPI',
      'Supabase',
      'TypeScript',
      'React/Vite',
      'Tailwind',
      'Flutter',
    ],
    github: 'https://github.com/bhavikk10',
    demo: null,
    demoMedia: null,
    metrics: [
      '1 full-stack marketplace',
      '3 Flutter apps',
      '2 client sites (Vercel)',
    ],
    details: [
      'AveoEarth marketplace: landing, product listings, cart flow, auth',
      'Vendor + admin dashboards on a Supabase backend, with testing scripts',
      'Next.js UI ↔ FastAPI routes ↔ Supabase auth/DB, reusable component system',
      '3 Flutter app frontends: HomeService, DipDropSquad, MMJ',
      '2 responsive React/Vite client sites (Shukrana, Vastukriti) deployed on Vercel',
    ],
    corridorTheme: {
      color: '#AADDFF',
      fogColor: '#000a12',
      particleType: 'code',
    },
  },

  {
    id: 'navis',
    tier: 'flagship',
    status: 'dossier',
    title: 'NAVIS',
    subtitle: 'Maritime intelligence platform',
    description:
      'A maritime anomaly-detection and intelligence platform. Full flagship dossier — architecture, models, and defensible design decisions — is in preparation.',
    type: 'aiml',
    color: '#38BDF8',
    stack: [],
    github: '',
    demo: null,
    metrics: [],
    corridorTheme: {
      color: '#38BDF8',
      fogColor: '#00101c',
      particleType: 'datapoints',
    },
  },
  {
    id: 'tusz',
    tier: 'flagship',
    status: 'dossier',
    title: 'TUSZ Seizure Generalization',
    subtitle: 'Cross-patient EEG research',
    description:
      'Research into why seizure detectors fail to generalize across patients — structured around competing hypotheses and tested under random-split vs. leave-one-patient-out with cross-dataset validation. Full flagship dossier in preparation.',
    type: 'research',
    color: '#C084FC',
    stack: [],
    github: '',
    demo: null,
    metrics: [],
    corridorTheme: {
      color: '#C084FC',
      fogColor: '#12081c',
      particleType: 'datapoints',
    },
  },
  {
    id: 'mindspace',
    tier: 'flagship',
    status: 'live',
    title: 'The Mind Space',
    subtitle: 'This world — the portfolio you are standing in',
    description:
      'The exhibit is the artifact: a first-person 3D portfolio built as a navigable neural void, where every project is a monument. One WebGL canvas renders nine zones — hub, monuments, a skill constellation, a contact chamber — with four ways to navigate (free roam, radar-map fast travel, a guided cinematic tour, and a flat index). The monument you are reading this at holds a live scale model of the world itself.',
    type: 'web',
    color: '#FFD166',
    stack: [
      'React 18',
      'React Three Fiber',
      'Three.js',
      'Drei',
      'GSAP',
      'Zustand',
      'Vite',
    ],
    github: 'https://github.com/bhavikk10',
    demo: null,
    demoMedia: null,
    metrics: [
      '9 zones · 1 canvas · 4 ways to navigate',
      '~410 KB gzipped total JS',
      'Config-driven world — content lives in data files',
    ],
    details: [
      'Custom first-person controller: pointer-lock + drag fallback, sprint FOV kick, damped velocity',
      'One Zustand store bridges the render loop and DOM overlays without hot-path re-renders',
      'Guided tour with GSAP camera legs, idle orbit, read-at-monument pacing, portrait reframing',
      'Custom GLSL: EEG seizure ribbons (TUSZ), plus instanced geometry across the world',
      'Bloom-led lighting — no shadow maps; the black void does the depth work',
      'Degrades gracefully: thumb-only mobile mode, reduced-motion support, crawlable HTML fallback',
    ],
    corridorTheme: {
      color: '#FFD166',
      fogColor: '#1a1204',
      particleType: 'code',
    },
  },
  {
    id: 'flagship_x2',
    tier: 'flagship',
    status: 'undisclosed',
    title: '████████',
    subtitle: 'Signal detected — undisclosed',
    description:
      'An undisclosed flagship project. Details are classified until release.',
    type: 'aiml',
    color: '#94A3B8',
    stack: [],
    github: '',
    demo: null,
    metrics: [],
  },
  {
    id: 'flagship_x3',
    tier: 'flagship',
    status: 'undisclosed',
    title: '████████',
    subtitle: 'Signal detected — undisclosed',
    description:
      'An undisclosed flagship project. Details are classified until release.',
    type: 'aiml',
    color: '#94A3B8',
    stack: [],
    github: '',
    demo: null,
    metrics: [],
  },
  {
    id: 'flagship_x4',
    tier: 'flagship',
    status: 'undisclosed',
    title: '████████',
    subtitle: 'Signal detected — undisclosed',
    description:
      'An undisclosed flagship project. Details are classified until release.',
    type: 'aiml',
    color: '#94A3B8',
    stack: [],
    github: '',
    demo: null,
    metrics: [],
  },

  // Non-project world sections that also get an inspect page.
  {
    id: 'skills',
    tier: 'section',
    title: 'Skill Constellation',
    subtitle: 'Languages, ML, data, web & tools',
    description:
      'The technical toolkit, mapped as a constellation — clustered by domain. Hover any node in the world, or read the full list here.',
    color: '#4488FF',
    stack: [],
    metrics: [],
  },
  {
    id: 'contact',
    tier: 'section',
    title: 'Contact',
    subtitle: 'Let’s talk',
    description:
      'The fastest ways to reach me and pull the full record.',
    color: '#FFF5E0',
    stack: [],
    metrics: [],
  },
]

export const getProjectById = (id) =>
  projects.find((project) => project.id === id)

export const standardProjects = projects.filter((p) => p.tier === 'standard')
export const flagshipProjects = projects.filter((p) => p.tier === 'flagship')
