import useWorldStore from '../store/useWorldStore'

/**
 * A centered reticle so the player knows what they're aiming at when clicking
 * world nodes. Hidden whenever an overlay is up or the player hasn't entered yet,
 * and never shown on mobile (no free-roam there).
 */
export default function Crosshair() {
  const hasInteracted = useWorldStore((state) => state.hasInteracted)
  const isMobile = useWorldStore((state) => state.isMobile)
  const panelOpen = useWorldStore((state) => state.panelOpen)
  const quickViewOpen = useWorldStore((state) => state.quickViewOpen)
  const minimapOpen = useWorldStore((state) => state.minimapOpen)
  const helpOpen = useWorldStore((state) => state.helpOpen)
  const activeDiscovery = useWorldStore((state) => state.activeDiscovery)
  const tourStarted = useWorldStore((state) => state.tourStarted)

  const hidden =
    isMobile ||
    !hasInteracted ||
    tourStarted ||
    panelOpen ||
    quickViewOpen ||
    minimapOpen ||
    helpOpen ||
    Boolean(activeDiscovery)

  if (hidden) return null

  return <div className="crosshair" aria-hidden="true" />
}
