import gsap from 'gsap'
import { useEffect, useMemo, useRef, useState } from 'react'
import useWorldStore from '../store/useWorldStore'
import { personal } from '../data/personal.config'
import { flagshipProjects, standardProjects } from '../data/projects.config'
import { skills } from '../data/skills.config'
import { TRAVEL_DESTINATIONS } from '../data/routes.config'

const DEST_BY_ID = Object.fromEntries(TRAVEL_DESTINATIONS.map((d) => [d.id, d]))
const MM = 0.11 // mini-map scale (world units → px in the header map)

const CLUSTER_LABELS = {
  aiml: 'AI / ML',
  data: 'Data',
  web: 'Web',
  tools: 'Tools',
}

const linkButtonStyle = {
  pointerEvents: 'auto',
  border: '1px solid rgba(0,255,204,0.32)',
  borderRadius: '4px',
  background: 'rgba(0,255,204,0.06)',
  color: '#00FFCC',
  padding: '6px 14px',
  fontSize: '11px',
  letterSpacing: '0.12em',
  cursor: 'pointer',
  fontFamily: 'Space Mono, monospace',
}

const chipStyle = {
  border: '1px solid rgba(0,255,204,0.24)',
  borderRadius: '3px',
  padding: '2px 8px',
  fontSize: '10px',
  color: '#9fd9cf',
  fontFamily: 'Space Mono, monospace',
}

function openLink(link) {
  if (link.download) {
    const el = document.createElement('a')
    el.href = link.href
    el.download = ''
    document.body.appendChild(el)
    el.click()
    el.remove()
    return
  }
  window.open(link.href, '_blank', 'noopener')
}

/**
 * The impatient-reviewer escape hatch: everything the portfolio contains, as
 * crisp scannable DOM over the world, no 3D navigation required. Opened with `I`
 * or the INDEX button; closed with ESC or the scrim.
 */
export default function QuickView() {
  const scrimRef = useRef(null)
  const panelRef = useRef(null)
  const sectionRefs = useRef({})
  const [activeSection, setActiveSection] = useState('projects')
  const [copied, setCopied] = useState(false)
  const quickViewOpen = useWorldStore((state) => state.quickViewOpen)
  const setQuickViewOpen = useWorldStore((state) => state.setQuickViewOpen)
  const isMobile = useWorldStore((state) => state.isMobile)

  // Highlight the section chip you're scrolled to.
  useEffect(() => {
    if (!quickViewOpen) return undefined
    const root = panelRef.current
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.dataset.section) {
            setActiveSection(entry.target.dataset.section)
          }
        }
      },
      { root, rootMargin: '-10% 0px -70% 0px', threshold: 0 },
    )
    Object.values(sectionRefs.current).forEach((node) => node && observer.observe(node))
    return () => observer.disconnect()
  }, [quickViewOpen])

  const copyEmail = () => {
    if (!personal.email) return
    const flash = () => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    }
    // Prefer the async Clipboard API; fall back to execCommand where it's
    // blocked (older browsers, no focus/permission) so the button never dead-ends.
    const legacyCopy = () => {
      try {
        const el = document.createElement('textarea')
        el.value = personal.email
        el.style.position = 'fixed'
        el.style.opacity = '0'
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        el.remove()
        flash()
      } catch {
        /* clipboard unavailable — nothing more we can do */
      }
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(personal.email).then(flash, legacyCopy)
    } else {
      legacyCopy()
    }
  }

  const startTour = () => {
    useWorldStore.getState().startTour()
  }

  const scrollToSection = (key) => {
    sectionRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // "Visit" a project: close the index and fast-travel the camera there (free roam,
  // not the guided tour).
  const visit = (id) => {
    const dest = DEST_BY_ID[id]
    if (!dest) return
    const store = useWorldStore.getState()
    setQuickViewOpen(false)
    store.setHasInteracted()
    store.setTravelTarget({
      position: dest.position,
      heading: dest.heading,
      label: dest.label,
    })
  }

  const links = useMemo(
    () =>
      [
        personal.resumeUrl && { label: 'RESUME', href: personal.resumeUrl, download: true },
        personal.github && { label: 'GITHUB', href: personal.github },
        personal.linkedin && { label: 'LINKEDIN', href: personal.linkedin },
        personal.email && { label: 'EMAIL', href: `mailto:${personal.email}` },
      ].filter(Boolean),
    [],
  )

  const skillClusters = useMemo(() => {
    const grouped = {}
    for (const skill of skills) {
      ;(grouped[skill.cluster] ||= []).push(skill.name)
    }
    return Object.entries(grouped)
  }, [])

  useEffect(() => {
    if (!panelRef.current || !scrimRef.current) return
    if (quickViewOpen) {
      gsap.to(scrimRef.current, { opacity: 1, duration: 0.25, ease: 'power2.out' })
      gsap.fromTo(
        panelRef.current,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.34, ease: 'power3.out' },
      )
      return
    }
    gsap.to(scrimRef.current, { opacity: 0, duration: 0.2, ease: 'power2.in' })
    gsap.to(panelRef.current, { y: 24, opacity: 0, duration: 0.2, ease: 'power2.in' })
  }, [quickViewOpen])

  return (
    <div
      ref={scrimRef}
      aria-hidden={!quickViewOpen}
      onClick={() => setQuickViewOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(2,4,10,0.6)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        opacity: 0,
        pointerEvents: quickViewOpen ? 'auto' : 'none',
        zIndex: 500,
        fontFamily: 'Space Mono, monospace',
      }}
    >
      <section
        ref={panelRef}
        className="themed-scroll"
        aria-label="Portfolio index"
        onClick={(event) => event.stopPropagation()}
        style={{
          width: isMobile ? '94vw' : 'min(86vw, 760px)',
          maxHeight: isMobile ? '88vh' : '84vh',
          overflowY: 'auto',
          background: 'rgba(0,4,8,0.78)',
          border: '1px solid rgba(0,255,204,0.22)',
          borderRadius: '10px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          padding: isMobile ? '20px 18px' : '30px 34px',
          opacity: 0,
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: '22px', color: '#EAFBF6', letterSpacing: '0.1em' }}>
              {(personal.fullName || personal.name || 'BHAVIK').toUpperCase()}
            </div>
            <div style={{ fontSize: '12px', color: '#00FFCC', letterSpacing: '0.2em', marginTop: '5px' }}>
              {(personal.role || 'AI / ML ENGINEER').toUpperCase()}
              {personal.location ? `  ·  ${personal.location}` : ''}
            </div>
            {personal.tagline && (
              <div style={{ fontSize: '13px', color: '#8fb8b0', marginTop: '8px', fontFamily: 'DM Sans, sans-serif' }}>
                {personal.tagline}
              </div>
            )}
            {personal.education && (
              <div style={{ fontSize: '11px', color: '#667788', marginTop: '6px', fontFamily: 'DM Sans, sans-serif' }}>
                {personal.education}
              </div>
            )}
          </div>
          <button type="button" onClick={() => setQuickViewOpen(false)} style={{ ...linkButtonStyle, padding: '4px 10px' }}>
            {isMobile ? '✕ CLOSE' : 'ESC ✕'}
          </button>
        </div>

        {links.length > 0 && (
          <div style={{ display: 'flex', gap: '10px', marginTop: '18px', flexWrap: 'wrap' }}>
            {links.map((link) => (
              <button key={link.label} type="button" onClick={() => openLink(link)} style={linkButtonStyle}>
                {link.label}
              </button>
            ))}
          </div>
        )}

        {/* Mini world-map — a visual table of contents. */}
        <div style={{ marginTop: '18px', border: '1px solid rgba(0,255,204,0.14)', borderRadius: '8px', padding: '6px', background: 'rgba(0,255,204,0.02)' }}>
          <svg viewBox="-190 -190 380 380" width="100%" height="132" style={{ display: 'block' }}>
            {[60, 120, 180].map((r) => (
              <circle key={`mm-ring-${r}`} cx="0" cy="0" r={r * MM * (180 / 20)} stroke="#00FFCC" strokeWidth="0.4" fill="none" opacity="0.06" />
            ))}
            {TRAVEL_DESTINATIONS.filter((d) => d.id !== 'core' && d.id !== 'entry').map((dest) => (
              <line key={`mm-route-${dest.id}`} x1="0" y1="0" x2={dest.map[0] * MM * 9} y2={dest.map[1] * MM * 9} stroke={dest.color} strokeWidth="0.5" opacity="0.2" strokeDasharray="3,4" />
            ))}
            <circle cx="0" cy="0" r="5" fill="#8BE9FD" />
            {TRAVEL_DESTINATIONS.filter((d) => d.id !== 'core' && d.id !== 'entry').map((dest) => {
              const cx = dest.map[0] * MM * 9
              const cy = dest.map[1] * MM * 9
              const canVisit = Boolean(DEST_BY_ID[dest.id]) && dest.label !== '???'
              return (
                <g key={`mm-${dest.id}`} style={{ cursor: canVisit ? 'pointer' : 'default' }} onClick={() => canVisit && visit(dest.id)}>
                  <circle cx={cx} cy={cy} r="14" fill="transparent" />
                  <circle cx={cx} cy={cy} r={dest.tier === 'flagship' ? 4.5 : 4} fill={dest.color} opacity={dest.label === '???' ? 0.45 : 0.9} />
                  <text x={cx} y={cy - 8} textAnchor="middle" fontSize="9" fill={dest.color} opacity="0.75" fontFamily="Space Mono, monospace">
                    {dest.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Section jump nav */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
          {[
            ['projects', 'PROJECTS'],
            ['flagships', 'FLAGSHIPS'],
            ['skills', 'SKILLS'],
            ['contact', 'CONTACT'],
          ].map(([key, label]) => {
            const active = activeSection === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => scrollToSection(key)}
                style={{
                  ...linkButtonStyle,
                  fontSize: '10px',
                  padding: '4px 10px',
                  opacity: active ? 1 : 0.6,
                  borderColor: active ? 'rgba(0,255,204,0.7)' : 'rgba(0,255,204,0.24)',
                  background: active ? 'rgba(0,255,204,0.12)' : 'rgba(0,255,204,0.04)',
                }}
              >
                {label}
              </button>
            )
          })}
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '20px 0 18px' }} />

        {/* Projects */}
        <div
          ref={(node) => {
            sectionRefs.current.projects = node
          }}
          data-section="projects"
          style={{ fontSize: '11px', color: '#00FFCC', letterSpacing: '0.22em', marginBottom: '16px' }}
        >
          PROJECTS
        </div>
        {standardProjects.map((project) => {
          const projectLinks = [
            project.github && { label: 'GitHub ↗', href: project.github },
            project.demo && { label: 'Demo ↗', href: project.demo },
          ].filter(Boolean)
          return (
            <div key={project.id} className="qv-row" style={{ marginBottom: '22px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '15px', color: '#fff' }}>{project.title}</span>
                <span style={{ fontSize: '11px', color: '#8899AA' }}>{project.subtitle}</span>
              </div>
              <div style={{ fontSize: '12.5px', color: '#bcd4ce', lineHeight: 1.6, marginTop: '6px', fontFamily: 'DM Sans, sans-serif' }}>
                {project.description}
              </div>
              {project.metrics?.length > 0 && (
                <div style={{ fontSize: '11px', color: '#7fb0a6', marginTop: '6px' }}>
                  {project.metrics.join('  ·  ')}
                </div>
              )}
              {project.details?.length > 0 && (
                <ul style={{ margin: '8px 0 0', padding: 0, listStyle: 'none' }}>
                  {project.details.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: 'flex',
                        gap: '8px',
                        fontSize: '11.5px',
                        color: '#9fb8b2',
                        lineHeight: 1.5,
                        marginTop: '4px',
                        fontFamily: 'DM Sans, sans-serif',
                      }}
                    >
                      <span style={{ color: '#00FFCC', flexShrink: 0 }}>›</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '9px' }}>
                {project.stack.map((item) => (
                  <span key={item} style={chipStyle}>{item}</span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '14px', marginTop: '11px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => visit(project.id)}
                  style={{
                    ...linkButtonStyle,
                    fontSize: '11px',
                    padding: '5px 12px',
                    color: project.corridorTheme?.color || '#00FFCC',
                    borderColor: `${project.corridorTheme?.color || '#00FFCC'}88`,
                  }}
                >
                  ◈ VISIT
                </button>
                {projectLinks.map((link) => (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => openLink(link)}
                    style={{ ...linkButtonStyle, border: 'none', background: 'none', padding: 0, fontSize: '11px' }}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>
          )
        })}

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '6px 0 18px' }} />

        {/* Flagship — in preparation */}
        <div
          ref={(node) => {
            sectionRefs.current.flagships = node
          }}
          data-section="flagships"
          style={{ fontSize: '11px', color: '#38BDF8', letterSpacing: '0.22em', marginBottom: '4px' }}
        >
          FLAGSHIP · IN PREPARATION
        </div>
        <div style={{ fontSize: '10px', color: '#667788', marginBottom: '16px', fontFamily: 'DM Sans, sans-serif' }}>
          Deeper research & platform work — full dossiers landing soon.
        </div>
        {flagshipProjects.map((project) => {
          const undisclosed = project.status === 'undisclosed'
          return (
            <div key={project.id} className="qv-row" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '14px', color: undisclosed ? '#5b6472' : (project.color || '#fff') }}>
                  {project.title}
                </span>
                <span style={{ fontSize: '10px', color: '#8899AA', letterSpacing: '0.08em' }}>
                  {undisclosed ? 'UNDISCLOSED' : 'FLAGSHIP'}
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#9fb0ab', lineHeight: 1.6, marginTop: '5px', fontFamily: 'DM Sans, sans-serif' }}>
                {undisclosed ? 'Details classified until release.' : project.subtitle}
              </div>
              {!undisclosed && DEST_BY_ID[project.id] && (
                <button
                  type="button"
                  onClick={() => visit(project.id)}
                  style={{ ...linkButtonStyle, fontSize: '10px', padding: '4px 10px', marginTop: '8px', borderColor: `${project.color}77`, color: project.color }}
                >
                  ◈ VISIT
                </button>
              )}
            </div>
          )
        })}

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '6px 0 18px' }} />

        {/* Skills */}
        <div
          ref={(node) => {
            sectionRefs.current.skills = node
          }}
          data-section="skills"
          style={{ fontSize: '11px', color: '#00FFCC', letterSpacing: '0.22em', marginBottom: '14px' }}
        >
          SKILLS
        </div>
        {skillClusters.map(([cluster, names]) => (
          <div key={cluster} style={{ marginBottom: '10px', display: 'flex', gap: '12px' }}>
            <span style={{ fontSize: '11px', color: '#00FFCC', minWidth: '64px', letterSpacing: '0.1em' }}>
              {CLUSTER_LABELS[cluster] || cluster}
            </span>
            <span style={{ fontSize: '12px', color: '#bcd4ce', fontFamily: 'DM Sans, sans-serif' }}>
              {names.join(', ')}
            </span>
          </div>
        ))}

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', margin: '18px 0' }} />

        {/* Contact — the closing call to action */}
        <div
          ref={(node) => {
            sectionRefs.current.contact = node
          }}
          data-section="contact"
          style={{ fontSize: '11px', color: '#FFF5E0', letterSpacing: '0.22em', marginBottom: '12px' }}
        >
          CONTACT
        </div>
        {personal.email && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '14px', color: '#EAFBF6', fontFamily: 'DM Sans, sans-serif' }}>
              {personal.email}
            </span>
            <button
              type="button"
              onClick={copyEmail}
              style={{
                ...linkButtonStyle,
                fontSize: '10px',
                padding: '3px 10px',
                color: copied ? '#7dffb0' : '#00FFCC',
                borderColor: copied ? 'rgba(125,255,176,0.6)' : 'rgba(0,255,204,0.3)',
              }}
            >
              {copied ? 'COPIED ✓' : 'COPY'}
            </button>
          </div>
        )}
        {links.length > 0 && (
          <div style={{ display: 'flex', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
            {links.map((link) => (
              <button
                key={`contact-${link.label}`}
                type="button"
                onClick={() => openLink(link)}
                style={{ ...linkButtonStyle, borderColor: 'rgba(255,245,224,0.4)', color: '#FFF5E0' }}
              >
                {link.label}
              </button>
            ))}
          </div>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={startTour}
            style={{
              ...linkButtonStyle,
              display: 'block',
              width: '100%',
              marginTop: '24px',
              padding: '14px',
              fontSize: '13px',
              textAlign: 'center',
              borderColor: 'rgba(0,255,204,0.5)',
              background: 'rgba(0,255,204,0.1)',
            }}
          >
            ▶  EXPLORE THE WORLD
          </button>
        ) : (
          <div style={{ marginTop: '22px', fontSize: '10px', color: '#556677', letterSpacing: '0.12em', textAlign: 'center' }}>
            PREFER TO EXPLORE?  ESC TO RETURN  ·  M FOR MAP
          </div>
        )}
      </section>
    </div>
  )
}
