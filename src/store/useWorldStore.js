import { create } from 'zustand'
import { cinematicWaypoints } from '../data/cinematic.config'

// Detected synchronously at module load so the Canvas can pick mobile settings
// (DPR, postprocessing) before it mounts. `?mobile=1` forces it on for testing.
function detectMobile() {
  if (typeof window === 'undefined') return false
  if (new URLSearchParams(window.location.search).get('mobile') === '1') return true
  return (
    window.matchMedia('(pointer: coarse)').matches &&
    window.matchMedia('(hover: none)').matches
  )
}

const useWorldStore = create((set) => ({
  loadingComplete: false,
  loadingProgress: 0,
  setLoadingComplete: () => set({ loadingComplete: true }),
  setLoadingProgress: (loadingProgress) => set({ loadingProgress }),

  hasInteracted: false,
  pointerLocked: false,
  setHasInteracted: () => set({ hasInteracted: true }),
  setPointerLocked: (pointerLocked) => set({ pointerLocked }),

  currentZone: 'entry',
  previousZone: null,
  setZone: (currentZone) =>
    set((state) =>
      state.currentZone === currentZone
        ? state
        : { previousZone: state.currentZone, currentZone },
    ),

  panelOpen: false,
  activeCorridor: null,
  hasInspected: false,
  openPanel: (activeCorridor) =>
    set({ panelOpen: true, activeCorridor, hasInspected: true }),
  closePanel: () => set({ panelOpen: false, activeCorridor: null }),

  inspectPromptVisible: false,
  inspectTarget: null,
  showInspectPrompt: (inspectTarget) =>
    set({ inspectPromptVisible: true, inspectTarget }),
  hideInspectPrompt: () =>
    set({ inspectPromptVisible: false, inspectTarget: null }),

  hoveredSkill: null,
  setHoveredSkill: (hoveredSkill) => set({ hoveredSkill }),

  hoveredLandmark: null,
  nearbyLandmark: null,
  setHoveredLandmark: (hoveredLandmark) => set({ hoveredLandmark }),
  setNearbyLandmark: (nearbyLandmark) => set({ nearbyLandmark }),

  hoveredDiscovery: null,
  nearbyDiscovery: null,
  activeDiscovery: null,
  setHoveredDiscovery: (hoveredDiscovery) => set({ hoveredDiscovery }),
  setNearbyDiscovery: (nearbyDiscovery) => set({ nearbyDiscovery }),
  setActiveDiscovery: (activeDiscovery) =>
    set({ activeDiscovery, hasInspected: true }),
  closeDiscovery: () => set({ activeDiscovery: null }),

  audioEnabled: false,
  audioInitialized: false,
  toggleAudio: () =>
    set((state) => ({ audioEnabled: !state.audioEnabled })),
  setAudioInitialized: () => set({ audioInitialized: true }),

  cameraPosition: { x: 0, y: 1.7, z: -160 },
  cameraHeading: 0,
  setCameraPosition: (cameraPosition) => set({ cameraPosition }),
  setCameraHeading: (cameraHeading) => set({ cameraHeading }),

  minimapOpen: false,
  toggleMinimap: () =>
    set((state) => ({ minimapOpen: !state.minimapOpen })),
  setMinimapOpen: (minimapOpen) => set({ minimapOpen }),

  // Single-page "index" overlay for impatient reviewers.
  quickViewOpen: false,
  toggleQuickView: () =>
    set((state) => ({ quickViewOpen: !state.quickViewOpen })),
  setQuickViewOpen: (quickViewOpen) => set({ quickViewOpen }),

  // Help overlay (controls + what-this-is).
  helpOpen: false,
  toggleHelp: () => set((state) => ({ helpOpen: !state.helpOpen })),
  setHelpOpen: (helpOpen) => set({ helpOpen }),

  // One-time nudges.
  mobileNoticeDismissed: false,
  dismissMobileNotice: () => set({ mobileNoticeDismissed: true }),

  // Landing intro card — who this is + the three ways in, before any travel.
  introDismissed: false,
  dismissIntro: () => set({ introDismissed: true }),

  // Tour can be paused so the visitor reads at their own pace.
  tourPaused: false,
  setTourPaused: (tourPaused) => set({ tourPaused }),
  toggleTourPaused: () => set((state) => ({ tourPaused: !state.tourPaused })),

  // Fast travel: set by the map, consumed and cleared by TravelController.
  travelTarget: null,
  setTravelTarget: (travelTarget) => set({ travelTarget }),
  clearTravelTarget: () => set({ travelTarget: null }),

  isMobile: detectMobile(),
  // The guided tour (desktop + mobile) runs whenever tourStarted is true.
  tourStarted: false,
  setTourStarted: (tourStarted) => set({ tourStarted }),
  cinematicPlaying: false,
  cinematicZoneIndex: 0,
  setIsMobile: (isMobile) => set({ isMobile }),
  setCinematicPlaying: (cinematicPlaying) => set({ cinematicPlaying }),
  setCinematicZoneIndex: (cinematicZoneIndex) =>
    set({ cinematicZoneIndex }),
  advanceCinematicZone: () =>
    set((state) => ({
      cinematicZoneIndex:
        (state.cinematicZoneIndex + 1) % cinematicWaypoints.length,
    })),
  prevCinematicZone: () =>
    set((state) => ({
      cinematicZoneIndex:
        (state.cinematicZoneIndex - 1 + cinematicWaypoints.length) %
        cinematicWaypoints.length,
    })),
  startTour: () =>
    set({
      tourStarted: true,
      tourPaused: false,
      cinematicZoneIndex: 0,
      quickViewOpen: false,
      helpOpen: false,
      hasInteracted: true,
    }),
  endTour: () =>
    set({
      tourStarted: false,
      cinematicPlaying: false,
      tourPaused: false,
      cinematicZoneIndex: 0,
      panelOpen: false,
      activeCorridor: null,
      hasInteracted: true,
    }),

  // Bumped on fast-travel / tour arrival so a DOM flash can play.
  arrivalPulse: 0,
  triggerArrivalPulse: () =>
    set((state) => ({ arrivalPulse: state.arrivalPulse + 1 })),
}))

export default useWorldStore
