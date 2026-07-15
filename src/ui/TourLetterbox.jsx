import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import useWorldStore from '../store/useWorldStore'

/** Cinematic black bars that slide in during the guided tour. */
export default function TourLetterbox() {
  const topRef = useRef(null)
  const bottomRef = useRef(null)
  const tourStarted = useWorldStore((state) => state.tourStarted)

  useEffect(() => {
    const h = tourStarted ? '7vh' : '0vh'
    gsap.to([topRef.current, bottomRef.current], {
      height: h,
      duration: 0.5,
      ease: 'power2.inOut',
    })
  }, [tourStarted])

  const barStyle = {
    position: 'fixed',
    left: 0,
    right: 0,
    height: 0,
    background: '#000',
    pointerEvents: 'none',
    zIndex: 210,
  }

  return (
    <>
      <div ref={topRef} style={{ ...barStyle, top: 0 }} />
      <div ref={bottomRef} style={{ ...barStyle, bottom: 0 }} />
    </>
  )
}
