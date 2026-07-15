import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { skills } from '../data/skills.config'
import useWorldStore from '../store/useWorldStore'

export default function SkillTooltip() {
  const tooltipRef = useRef(null)
  const hoveredSkill = useWorldStore((state) => state.hoveredSkill)
  const skill = skills.find((item) => item.name === hoveredSkill)

  useEffect(() => {
    if (!tooltipRef.current) return

    gsap.killTweensOf(tooltipRef.current)

    if (hoveredSkill) {
      gsap.fromTo(
        tooltipRef.current,
        { opacity: 0, y: -8 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
      )
    } else {
      gsap.to(tooltipRef.current, {
        opacity: 0,
        y: -8,
        duration: 0.2,
        ease: 'power2.in',
      })
    }
  }, [hoveredSkill])

  return (
    <div
      ref={tooltipRef}
      aria-hidden={!hoveredSkill}
      style={{
        position: 'fixed',
        top: '42px',
        left: '50%',
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
        zIndex: 180,
        opacity: 0,
        padding: '12px 16px',
        border: '1px solid rgba(0,255,204,0.18)',
        background: 'rgba(0,0,0,0.62)',
        backdropFilter: 'blur(10px)',
        fontFamily: 'Space Mono, monospace',
        textAlign: 'center',
        minWidth: '160px',
      }}
    >
      <div
        style={{
          color: '#ffffff',
          fontSize: '13px',
          letterSpacing: '0.08em',
        }}
      >
        {skill?.name || ''}
      </div>
      <div
        style={{
          width: '120px',
          height: '2px',
          background: 'rgba(255,255,255,0.08)',
          margin: '8px auto 0',
        }}
      >
        <div
          style={{
            width: `${(skill?.proficiency || 0) * 100}%`,
            height: '2px',
            background: 'linear-gradient(90deg, #00FFCC, #4488FF)',
          }}
        />
      </div>
    </div>
  )
}
