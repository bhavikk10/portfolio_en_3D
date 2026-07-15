# The Mind Space

A first-person 3D portfolio. Instead of scrolling a page, you walk through a dark neural void where **each of my projects is a monument** you can approach, inspect, and read. I built it so that the experience itself is the first proof of what I can do — before a recruiter reads a single line of my resume.

**Stack:** React 18 · Vite 5 · React Three Fiber · Three.js · Drei · @react-three/postprocessing · GSAP · Zustand

> This README is my own account of what the site is, how to use it, and how it's built — written so I can hand it to a reviewer or defend every decision in an interview.

---

## Table of contents

1. [The idea](#1-the-idea)
2. [What's in the world](#2-whats-in-the-world)
3. [User manual](#3-user-manual)
4. [Run it locally](#4-run-it-locally)
5. [How it's built](#5-how-its-built)
6. [Project structure](#6-project-structure)
7. [Editing the content](#7-editing-the-content)
8. [Design language](#8-design-language)
9. [Defending the decisions](#9-defending-the-decisions)

---

## 1. The idea

Most "3D portfolios" are a normal website with a Three.js hero banner bolted on top. This is the opposite: **the portfolio *is* the 3D world.** There's no scroll, no navbar, no page routes. You navigate by moving through space, and content is encountered spatially — you find a project by walking up to it.

The metaphor is deliberate and consistent: you're walking through a mind. The Core is the nucleus. Projects radiate outward as monuments. My skills are a constellation overhead. Every visual serves the metaphor rather than decorating it.

I also designed for the reality that not everyone wants to pilot a first-person camera. So the same content is reachable **four different ways** (free roam, a map with fast-travel, a guided cinematic tour, and a flat single-page index), and it degrades gracefully to a guided, thumb-driven experience on mobile. Nobody dead-ends.

---

## 2. What's in the world

The world is an **open hub** — a central Core with everything arranged around it in the round, not a set of linear hallways.

| Region | What it is |
|--------|-----------|
| **Core Nucleus** | The spawn/hub at the center. Everything radiates from here; press `C` to snap back to it from anywhere. |
| **Standard project monuments** | My three resume-backed projects, each with its own themed corridor and colour identity. |
| **Flagship islands** | Larger monuments set farther out — NAVIS and TUSZ with dossiers in preparation, **The Mind Space itself** (this site, exhibited as a live scale model of its own world — the World Engine), plus three "undisclosed" signal slots reserved for work I haven't published yet. |
| **Skill Constellation** | My full stack mapped as a hoverable constellation, clustered by domain (AI/ML · Data · Web · Tools), floating above the hub. |
| **Contact** | The closing call-to-action — email, GitHub, LinkedIn, résumé. |

**The projects currently in the world** (all data-driven from [`src/data/projects.config.js`](src/data/projects.config.js)):

- **PDF Intelligence Hub** — a hybrid document-retrieval system: pdfplumber extraction, section-aware chunking with page attribution, MiniLM embeddings, two-stage BM25 → cross-encoder retrieval, LSA summarization, in a Streamlit UI.
- **Online Retail II Customer Intelligence Suite** — end-to-end customer analytics on the UCI Online Retail II data: retention classification, CLV regression, KMeans segmentation, forecasting, SHAP explainability, and a 6-page React dashboard.
- **Web & App Development** — the AveoEarth marketplace (Next.js + FastAPI + Supabase) plus freelance client work (3 Flutter apps, 2 React/Vite sites).
- **NAVIS** *(flagship, dossier in prep)* — maritime intelligence / anomaly-detection platform.
- **TUSZ Seizure Generalization** *(flagship, dossier in prep)* — research into cross-patient EEG seizure-detector generalization.
- **The Mind Space** *(flagship, live)* — this site itself, exhibited as a monument: a gyroscope holding a hologram of the world you're standing in, with a "YOU ARE HERE" marker on its own island. The dossier panel documents how the site is built.
- **3 undisclosed flagships** — reserved, redacted slots.

---

## 3. User manual

### 3.1 Getting in

Open the site and the boot sequence plays while assets load. Click once to enter (this grabs pointer-lock for mouse-look on desktop). From there you can move freely or use any of the assisted modes below.

### 3.2 Desktop controls

| Input | Action |
|-------|--------|
| `W` `A` `S` `D` / Arrow keys | Move |
| Mouse move (pointer-locked) **or** click-drag | Look around |
| `Shift` (while moving) | Sprint — kicks the FOV wider for a sense of speed |
| `Space` | Fly up (needed to reach the Skill Constellation) |
| `Ctrl` | Fly down |
| `E` | Inspect the monument you're standing near |
| `M` | Open the map (fast-travel) |
| `I` | Open the single-page index |
| `H` | Open help |
| `C` | Snap back to the Core hub |
| `Esc` | Close any open overlay |

> **Pointer-lock fallback:** some embedded/locked-down browsers reject the Pointer Lock API. If that happens the site detects it, stops trying, and click-drag look takes over for the rest of the session — navigation still works everywhere.

### 3.3 The four ways to get around

1. **Free roam** — fly through the world first-person and walk up to whatever catches your eye. A crosshair and an `[E] INSPECT` prompt appear when you're near something readable.
2. **Map / fast-travel** (`M` or tap the compass) — a radar map of every destination with your position, distances, and routes. Click any node to fly straight there.
3. **Guided tour** (`▶ TOUR`) — a hands-off cinematic that flies you past every stop in order, opening each project's panel on arrival so you can read at your own pace. Full transport controls: back · pause/play · next · end, plus a jump-to-any-stop dot strip.
4. **Index** (`I` or the `INDEX` button) — everything on one scrollable page: a mini world-map, every project with a `VISIT` button that flies you there, the skill list, and a copy-to-clipboard email. The fastest path for someone who just wants the facts.

### 3.4 Overlays

- **Index** — projects, flagships, skills, and contact, with live section-highlighting as you scroll and per-project colour coding.
- **Map** — radar rings, all destinations, a pulsing "you are here" marker, hover-for-distance, and a legend.
- **Help** — what the site is plus the full controls table.

### 3.5 On mobile

Mobile is a **guided, thumb-only experience** — there's no free-roam FPS camera (no pointer lock on touch, and piloting a 3D camera with a thumb is a bad experience). Instead you get:

- A one-time notice pointing you at the **guided tour** and the **index**.
- The **cinematic tour** with large touch controls, pinned to the bottom; each project panel opens above it as a readable bottom sheet.
- The **index** for everything on one page.
- No keyboard prompts anywhere — every affordance is tap-based.

---

## 4. Run it locally

**Prerequisites:** Node 18+ and npm.

```bash
cd mindspace
npm install
npm run dev        # start the Vite dev server (prints a localhost URL)
```

Other scripts:

```bash
npm run build      # production build to dist/
npm run preview    # serve the production build locally
npm run lint       # eslint
```

**Force mobile mode on desktop for testing:** append `?mobile=1` to the URL (`?mobile=0` forces desktop). The mobile flag is seeded synchronously at startup so the first render is already correct.

### Deploy (Vercel)

The repo ships with a [`vercel.json`](vercel.json) (static Vite build, immutable caching for hashed assets and fonts), so deploying is three steps:

1. Push the repo to GitHub and **Import Project** on [vercel.com](https://vercel.com) — it auto-detects Vite; the defaults match `vercel.json`.
2. Set the root directory to `mindspace/` if the repo root is the parent folder.
3. After the first deploy, update the `og:image` / `twitter:image` URLs in [`index.html`](index.html) to the absolute deployed URL (e.g. `https://your-domain.vercel.app/og.png`) — social crawlers don't resolve relative image paths.

**Regenerating the share image (`public/og.png`):** start the tour, pause at stop 2 (Core Nucleus) — the intended hero shot — then run the downloader snippet from the repo notes in the console; it hides the UI and saves the canvas as a 1200×630 PNG. (The drawing buffer is always kept readable, so this works on any URL; `?capture=1` additionally exposes `window.__mindspace` for spec measurement.)

---

## 5. How it's built

### 5.1 Rendering pipeline

A single full-screen React Three Fiber `<Canvas>` holds the whole world; all 2D UI is a separate DOM layer (`UIOverlay`) stacked on top with `pointer-events: none`, so overlays never steal clicks from the 3D scene unless they opt in. The canvas runs with `powerPreference: 'high-performance'` and **shadows disabled** — in a pure-black void, real-time shadow maps buy nothing and cost a lot; all depth cues come from emissive glow, bloom, and fog instead.

Post-processing (`@react-three/postprocessing`) adds bloom, vignette, and subtle chromatic aberration on desktop, and a lighter bloom-only chain on mobile.

### 5.2 Movement & camera

[`FirstPersonCamera.jsx`](src/3d/FirstPersonCamera.jsx) is the core input handler. It tracks held keys in a ref (not state, to avoid re-renders), builds a movement vector each frame, rotates it by the camera yaw, and integrates it with velocity + damping so movement eases in and out instead of snapping. It clamps to world bounds, adds the sprint FOV kick, and yields the camera entirely while a fast-travel tween or the guided tour is driving. Mouse-look uses Drei's `PointerLockControls` with a manual click-drag fallback.

### 5.3 State — one source of truth

Everything cross-cutting lives in a single Zustand store, [`useWorldStore.js`](src/store/useWorldStore.js): current zone, panel/overlay open-state, tour state, mobile flag, camera position, travel target. 3D components and DOM overlays subscribe to the same store, which is how a proximity check inside the render loop can open a DOM panel, or a button in the index can command the camera to fly somewhere. Frame-loop code reads the store imperatively (`getState()`) to avoid re-renders on hot paths.

### 5.4 Proximity & interaction

A manager component runs on a throttled interval inside the frame loop (checking every N frames, not every frame), computes the nearest landmark/discovery to the camera, and updates the store — which drives the zone label, the `[E]` prompt, and what `E` inspects. This keeps per-frame CPU low while still feeling responsive.

### 5.5 Data-driven content

The world is generated from plain config files, not hardcoded JSX. Projects, skills, personal info, fast-travel routes, cinematic waypoints, and landmarks each live in [`src/data/`](src/data/). Add an entry and the monument, its map node, its index row, and its inspect panel all follow. I never touch geometry code to change content.

### 5.6 Performance

- **Manual chunking** in [`vite.config.js`](vite.config.js) splits `three`, the R3F/Drei layer, and post-processing into separate cached chunks.
- **Instanced geometry** (Drei `Instances`) for repeated structures instead of thousands of draw calls.
- **Throttled proximity checks** and imperative store reads on the frame loop.
- **Reduced post-processing and no free-roam on mobile.**

### 5.7 Graceful degradation

Pointer-lock rejection falls back to drag-look; mobile falls back to the guided/index experience; the site is fully navigable without audio. The goal was that no device or browser quirk leaves a visitor stuck.

### 5.8 By the numbers

Measured on the production build (Vite output) and live in the running scene via `renderer.info` plus a full scene-graph traversal (desktop, 1280×800). Scene figures are approximate and grow as monuments are added. To re-measure yourself: open the site with `?capture=1`, then read `window.__mindspace.gl.info` in the console.

**Payload — what a visitor downloads**

| Chunk | Raw | Gzipped |
|-------|-----|---------|
| `three-core` (Three.js) | 683.6 kB | 176.2 kB |
| `r3f-core` (React Three Fiber + Drei) | 427.2 kB | 142.9 kB |
| App code (world, UI, data) | 252.1 kB | 77.0 kB |
| Post-processing | 65.8 kB | 16.2 kB |
| CSS | 16.2 kB | 4.3 kB |
| **Total JS** | **~1.43 MB** | **~412 kB** |

- First visit transfers roughly **520 kB** (JS + HTML + the Space Mono font at 97 kB — the only binary asset).
- **Zero image/texture downloads.** The ~18 textures alive on the GPU are all generated at runtime (text glyph atlases and particle sprites). The entire look is geometry, emissive materials, and shaders.
- The résumé PDF (105 kB) loads only on demand; whole `dist/` is 1.7 MB.

**The scene — what the GPU is holding**

- **~357,000 triangles / ~236,000 vertices** resident across the full world
- **~1,595 meshes** (495 of them instanced — repeated pylons, shards, struts, ship wakes, and compass ticks share geometry)
- 57 line objects (routes, synapses, constellation links) and ~39 particle systems (~840 GPU-simulated sparkles)
- 26 compiled shader programs, of which **3 are hand-written GLSL** (the neural floor grid, TUSZ's live EEG seizure ribbons, and the NAVIS harbor sea)
- 13 proximity-tracked zones · 10 guided-tour stops · 26 skill nodes · 9 hidden discoveries

**Per frame — what actually gets drawn**

- **~82 draw calls and ~22,000 triangles per frame** at spawn (frustum culling discards ~92% of the resident world each frame)
- ~1,650 particles rendered per frame
- **60 FPS** sustained on a desktop iGPU-class machine at 1280×800; mobile drops the heavy post-processing passes and free-roam entirely

---

## 6. Project structure

```
mindspace/
├── index.html                 # entry + OG/Twitter share meta
├── vite.config.js             # manual chunk splitting
├── src/
│   ├── main.jsx · App.jsx · ExperienceRoot.jsx
│   ├── store/useWorldStore.js # single Zustand store (source of truth)
│   ├── data/                  # all content lives here
│   │   ├── projects.config.js · skills.config.js · personal.config.js
│   │   ├── routes.config.js    # fast-travel destinations
│   │   ├── cinematic.config.js # guided-tour waypoints
│   │   └── landmarks.config.js · discoveries.config.js
│   ├── 3d/                    # the world
│   │   ├── FirstPersonCamera.jsx · CinematicCamera.jsx · TravelController.jsx
│   │   ├── ProximityManager.jsx · WorldInteractionManager.jsx
│   │   ├── World.jsx · OpenWorldHub.jsx · PostProcessing.jsx
│   │   ├── primitives/         # GlowNode, SynapticLine, MonumentBase, …
│   │   └── zones/              # Core, Entry, project islands, flagships, skills, contact
│   └── ui/                    # DOM overlay
│       ├── UIOverlay.jsx       # stacks everything below
│       ├── LoadingScreen.jsx · IdentityBadge.jsx · Crosshair.jsx
│       ├── QuickView.jsx       # the single-page index
│       ├── MinimapPopup.jsx · MiniCompass.jsx · MapHintToast.jsx
│       ├── CinematicProgress.jsx · TourLetterbox.jsx  # tour UI
│       ├── ProjectPanel.jsx · InspectPrompt.jsx · ZoneLabel.jsx
│       ├── HelpOverlay.jsx · MobileNotice.jsx
│       └── ui.css
└── public/                    # résumé PDF, fonts, favicon
```

---

## 7. Editing the content

Everything a reviewer sees is config-driven — no 3D code required:

| To change… | Edit |
|------------|------|
| Name, role, email, links, résumé | [`personal.config.js`](src/data/personal.config.js) |
| Projects & flagships (title, description, stack, metrics, GitHub) | [`projects.config.js`](src/data/projects.config.js) |
| Skills and their clusters | [`skills.config.js`](src/data/skills.config.js) |
| Where you can fast-travel | [`routes.config.js`](src/data/routes.config.js) |
| The guided-tour path | [`cinematic.config.js`](src/data/cinematic.config.js) |

The résumé PDF lives at [`public/bhavik_resume.pdf`](public/bhavik_resume.pdf); replace it in place. Per-project GitHub links are set in the config; a couple of flagships are intentionally left blank until their dossiers ship.

---

## 8. Design language

- **Palette:** cyan `#00FFCC` (primary/AI-ML), blue `#4488FF` (data), warm `#FFF5E0` (contact), on pure black. Each project carries its own accent colour through its corridor, map node, and index row.
- **Type:** Space Mono for the interface (the "machine" voice), DM Sans for body copy.
- **Rule I held to:** the background stays pure black. Immersion comes from glow, motion, fog, and depth — never from lightening the void.

---

## 9. Defending the decisions

The questions I expect when I present this, and my honest answers:

**"Why a 3D world instead of a normal site?"**
Because the medium is the message. I'm an AI/ML engineer who also ships full-stack and 3D — a scrollable page proves none of that in the first five seconds. The world does. And I hedged the risk: the exact same content is one tap away in a flat index, so I get the wow factor without trapping anyone who just wants the facts.

**"Isn't a first-person camera a usability risk?"**
Yes, which is why free roam is only *one* of four ways in. Map fast-travel, the guided tour, and the index all reach the same content, and mobile drops FPS entirely for a guided experience. I designed for the visitor who doesn't want to pilot anything.

**"Why no physics engine / shadows?"**
I removed Rapier — nothing in the experience needs collision simulation, and it was pure bundle weight. Shadows are off because in a black void they cost real GPU time and add nothing; emissive materials, bloom, and fog carry all the depth. Both are deliberate subtractions, not omissions.

**"How does the 3D scene talk to the HTML UI?"**
One Zustand store is the single source of truth. The render loop reads it imperatively so hot paths don't trigger React re-renders; overlays subscribe reactively. That's how a proximity check in the frame loop can open a DOM panel, and a button in the index can fly the camera.

**"Will it hold up on a recruiter's laptop?"**
Manual chunk splitting keeps Three, R3F, and post-processing cached separately; geometry is instanced; proximity checks are throttled; mobile runs a lighter pipeline. It builds clean and lints clean.

**"What's honest about it?"**
The flagships that aren't finished say so — "dossier in preparation" or a redacted "undisclosed" slot — rather than faking depth. I'd rather show a truthful roadmap than a padded one, and the Retail project write-up even documents its failed experiments.

---

*Built by Bhavik Malik — AI/ML Engineer. Reach me through the Contact monument, or the links in the index.*
