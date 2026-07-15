import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ZONE_DESC, ZONE_NAMES } from '../data/zoneCopy'
import useWorldStore from '../store/useWorldStore'

export default function ZoneLabel() {
  const labelRef = useRef()
  const sweepRef = useRef()
  const currentZone = useWorldStore((state) => state.currentZone)
  const label = ZONE_NAMES[currentZone]
  const desc = ZONE_DESC[currentZone]

  useLayoutEffect(() => {
    if (!label || !labelRef.current) return undefined
    const timeline = gsap.timeline()
    timeline
      .fromTo(
        labelRef.current,
        { opacity: 0, y: -8 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      )
      .to(labelRef.current, {
        opacity: 0,
        duration: 0.4,
        ease: 'power2.in',
        delay: 2.5,
      })

    if (sweepRef.current) {
      gsap.fromTo(
        sweepRef.current,
        { scaleX: 0, opacity: 0.9 },
        { scaleX: 1, opacity: 0, duration: 0.7, ease: 'power2.out' },
      )
    }
    return () => timeline.kill()
  }, [currentZone, label])

  return (
    <div ref={labelRef} className="zone-label">
      {label}
      {desc && <div className="zone-label-desc">{desc}</div>}
      <span ref={sweepRef} className="zone-label-sweep" />
    </div>
  )
}
