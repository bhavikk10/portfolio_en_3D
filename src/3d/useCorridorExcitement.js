import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import useWorldStore from '../store/useWorldStore'

/**
 * Shared "excitement" level per project, in [0, 1], driving how strongly a
 * corridor + its island react.
 *
 *   0     idle
 *   0.35  player is near the landmark
 *   1     panel open (settles to 0.55 while it stays open)
 *
 * Kept as a module-level registry of plain objects rather than React state so
 * consumers can read it inside useFrame without triggering re-renders. A single
 * lazy store subscription tweens the values with GSAP; `surgeAt` is a timestamp
 * that consumers use to fire a one-shot travelling wave when a panel opens.
 */
const registry = new Map()
let subscribed = false

function entryFor(id) {
  let entry = registry.get(id)
  if (!entry) {
    entry = { value: 0, surgeAt: 0 }
    registry.set(id, entry)
  }
  return entry
}

function applyTargets(state) {
  registry.forEach((entry, id) => {
    const open = state.activeCorridor === id && state.panelOpen
    const near = state.nearbyLandmark === id

    if (open && !entry.open) {
      entry.surgeAt = performance.now()
    }
    entry.open = open

    const target = open ? 0.55 : near ? 0.35 : 0
    gsap.killTweensOf(entry)
    gsap.to(entry, {
      value: target,
      // Snap brighter on open, ease back down on close.
      duration: target >= entry.value ? 0.5 : 0.8,
      ease: 'power2.out',
      overwrite: true,
    })
  })
}

function ensureSubscription() {
  if (subscribed) return
  subscribed = true
  useWorldStore.subscribe((state, previous) => {
    if (
      state.activeCorridor === previous.activeCorridor &&
      state.panelOpen === previous.panelOpen &&
      state.nearbyLandmark === previous.nearbyLandmark
    ) {
      return
    }
    applyTargets(state)
  })
}

export function useCorridorExcitement(id) {
  const ref = useRef(entryFor(id))

  useEffect(() => {
    ref.current = entryFor(id)
    ensureSubscription()
    // Sync immediately in case the player is already near / panel already open.
    applyTargets(useWorldStore.getState())
  }, [id])

  return ref
}

export default useCorridorExcitement
