import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { getDiscoveryById } from '../data/discoveries.config'
import useWorldStore from '../store/useWorldStore'

export default function DiscoveryCard() {
  const cardRef = useRef(null)
  const activeDiscovery = useWorldStore((state) => state.activeDiscovery)
  const closeDiscovery = useWorldStore((state) => state.closeDiscovery)
  const openPanel = useWorldStore((state) => state.openPanel)
  const discovery = getDiscoveryById(activeDiscovery)

  useEffect(() => {
    if (!discovery || !cardRef.current) return

    gsap.fromTo(
      cardRef.current,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.32, ease: 'power2.out' },
    )
  }, [discovery])

  if (!discovery) return null

  return (
    <aside
      ref={cardRef}
      style={{
        position: 'fixed',
        left: '24px',
        bottom: '96px',
        width: '320px',
        padding: '18px',
        background: 'rgba(0,0,0,0.84)',
        border: `1px solid ${discovery.color}55`,
        borderRadius: '6px',
        backdropFilter: 'blur(14px)',
        pointerEvents: 'auto',
        zIndex: 260,
        fontFamily: 'Space Mono, monospace',
        boxShadow: `0 0 28px ${discovery.color}22`,
      }}
    >
      <button
        type="button"
        aria-label="Close discovery"
        onClick={closeDiscovery}
        style={{
          position: 'absolute',
          top: '10px',
          right: '12px',
          color: discovery.color,
          background: 'none',
          border: 'none',
          fontSize: '16px',
          cursor: 'pointer',
        }}
      >
        ×
      </button>

      <div
        style={{
          fontSize: '10px',
          letterSpacing: '0.18em',
          color: discovery.color,
          opacity: 0.72,
          textTransform: 'uppercase',
          marginBottom: '10px',
        }}
      >
        {discovery.eyebrow}
      </div>

      <h2
        style={{
          margin: 0,
          color: '#ffffff',
          fontSize: '18px',
          lineHeight: 1.25,
        }}
      >
        {discovery.title}
      </h2>

      <p
        style={{
          margin: '10px 0 0',
          color: '#AAB8C5',
          fontSize: '12px',
          lineHeight: 1.65,
          fontFamily: 'DM Sans, sans-serif',
        }}
      >
        {discovery.description}
      </p>

      {discovery.projectId && (
        <button
          type="button"
          onClick={() => openPanel(discovery.projectId)}
          style={{
            marginTop: '16px',
            border: `1px solid ${discovery.color}`,
            color: discovery.color,
            background: 'transparent',
            padding: '8px 12px',
            fontSize: '10px',
            letterSpacing: '0.12em',
            cursor: 'pointer',
            fontFamily: 'Space Mono, monospace',
          }}
        >
          OPEN PROJECT
        </button>
      )}
    </aside>
  )
}
