import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { getProjectById } from '../data/projects.config'
import useWorldStore from '../store/useWorldStore'

export default function InspectPrompt() {
  const promptRef = useRef(null)
  const rawVisible = useWorldStore((state) => state.inspectPromptVisible)
  const inspectTarget = useWorldStore((state) => state.inspectTarget)
  const isMobile = useWorldStore((state) => state.isMobile)
  const tourStarted = useWorldStore((state) => state.tourStarted)
  const panelOpen = useWorldStore((state) => state.panelOpen)
  const quickViewOpen = useWorldStore((state) => state.quickViewOpen)
  const project = getProjectById(inspectTarget)

  // The [E] prompt is a keyboard affordance. Suppress it on mobile (thumb-only),
  // during the guided tour (panels open automatically), and whenever a reading
  // surface is already up — otherwise it collides with the tour bar / panel.
  const inspectPromptVisible =
    rawVisible && !isMobile && !tourStarted && !panelOpen && !quickViewOpen

  useEffect(() => {
    if (!promptRef.current) return

    gsap.killTweensOf(promptRef.current)

    if (inspectPromptVisible) {
      gsap.fromTo(
        promptRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
      )
    } else {
      gsap.to(promptRef.current, {
        opacity: 0,
        y: 8,
        duration: 0.2,
        ease: 'power2.in',
      })
    }
  }, [inspectPromptVisible, inspectTarget])

  return (
    <div
      ref={promptRef}
      aria-hidden={!inspectPromptVisible}
      style={{
        position: 'fixed',
        bottom: '80px',
        left: '50%',
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
        opacity: 0,
        textAlign: 'center',
        zIndex: 180,
        fontFamily: 'Space Mono, monospace',
      }}
    >
      <div>
        <span
          style={{
            display: 'inline-block',
            border: '1px solid #00FFCC',
            padding: '2px 8px',
            fontFamily: 'Space Mono, monospace',
            fontSize: '12px',
            color: '#00FFCC',
            marginRight: '10px',
          }}
        >
          [ E ]
        </span>
        <span
          style={{
            fontSize: '12px',
            color: '#ffffff',
            letterSpacing: '0.2em',
          }}
        >
          INSPECT
          {project ? ` — ${project.title.toUpperCase()}` : ''}
        </span>
      </div>
      <div
        style={{
          fontSize: '10px',
          color: '#445566',
          marginTop: '4px',
        }}
      >
        {project?.subtitle || ''}
      </div>
    </div>
  )
}
