/**
 * Emissive intensity tiers.
 *
 * Bloom (see PostProcessing.jsx) has a luminance threshold: only pixels above it
 * glow. These tiers exist so the world has a readable hierarchy instead of every
 * object sitting in the same timid mid-range.
 *
 *   LANDMARK — the Core, corridor mouths, active beacons. Blooms hard. Rare.
 *   NAV      — routes, gates, waypoints. Blooms softly. Guides the player.
 *   DECOR    — set dressing. Sits just under the bloom threshold; visible, never loud.
 *   FAINT    — deep background. Reads as texture, not as an object.
 */
export const TIER = {
  LANDMARK: 2.2,
  NAV: 1.3,
  DECOR: 0.45,
  FAINT: 0.15,
}

/** Neutral colour for decorative lines/cables, so zone colours stay meaningful. */
export const DECOR_LINE_COLOR = '#2b3a52'

export default TIER
