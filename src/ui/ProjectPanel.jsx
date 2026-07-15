import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { getProjectById } from '../data/projects.config'
import { personal } from '../data/personal.config'
import { skills } from '../data/skills.config'
import useWorldStore from '../store/useWorldStore'

const CLUSTER_LABELS = {
  aiml: 'AI / ML',
  data: 'Data',
  web: 'Web',
  tools: 'Tools',
}

const panelStyle = {
  position: 'fixed',
  right: '24px',
  top: '50%',
  transform: 'translateY(-50%)',
  width: '460px',
  maxHeight: '80vh',
  overflowY: 'auto',
  background: 'rgba(0,0,0,0.82)',
  border: '1px solid rgba(0,255,204,0.18)',
  backdropFilter: 'blur(12px)',
  borderRadius: '4px',
  padding: '24px',
  pointerEvents: 'auto',
  zIndex: 200,
  fontFamily: 'Space Mono, monospace',
}

// Mobile: a bottom sheet rather than a side panel.
const panelStyleMobile = {
  ...panelStyle,
  right: '12px',
  left: '12px',
  top: 'auto',
  bottom: '12px',
  transform: 'none',
  width: 'auto',
  maxHeight: '62vh',
}

const badgeStyle = {
  fontSize: '10px',
  color: '#00FFCC',
  letterSpacing: '0.2em',
  opacity: 0.7,
}

const closeButtonStyle = {
  color: '#00FFCC',
  background: 'none',
  border: 'none',
  fontSize: '18px',
  cursor: 'pointer',
}

const titleStyle = {
  fontSize: '22px',
  color: '#fff',
  marginTop: '12px',
  lineHeight: 1.3,
}

const subtitleStyle = {
  fontSize: '12px',
  color: '#8899AA',
  marginTop: '4px',
}

const dividerStyle = {
  borderTop: '1px solid rgba(255,255,255,0.08)',
  margin: '16px 0',
}

const descriptionStyle = {
  fontSize: '13.5px',
  color: '#CCDDDD',
  lineHeight: 1.75,
  fontFamily: 'DM Sans, sans-serif',
}

const labelStyle = {
  fontSize: '10px',
  color: '#00FFCC',
  letterSpacing: '0.15em',
  marginTop: '16px',
}

const chipStyle = {
  background: 'rgba(0,255,204,0.08)',
  border: '1px solid rgba(0,255,204,0.28)',
  borderRadius: '3px',
  padding: '2px 8px',
  fontSize: '10px',
  color: '#00FFCC',
}

const actionButtonStyle = {
  border: '1px solid #00FFCC',
  color: '#00FFCC',
  background: 'transparent',
  padding: '8px 16px',
  fontSize: '11px',
  cursor: 'pointer',
  letterSpacing: '0.1em',
}

function openExternal(link) {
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

/** Skills constellation and Contact both render their own inspect content. */
function SectionBody({ project, accent }) {
  if (project.id === 'skills') {
    const clusters = {}
    for (const skill of skills) {
      ;(clusters[skill.cluster] ||= []).push(skill.name)
    }
    return (
      <div style={{ marginTop: '6px' }}>
        {Object.entries(clusters).map(([cluster, names]) => (
          <div key={cluster} style={{ marginTop: '14px' }}>
            <div style={{ ...labelStyle, color: accent, marginTop: 0 }}>
              {CLUSTER_LABELS[cluster] || cluster.toUpperCase()}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
              {names.map((name) => (
                <span key={name} style={{ ...chipStyle, color: accent, borderColor: `${accent}48`, background: `${accent}12` }}>
                  {name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Contact
  const links = [
    personal.email && { label: 'EMAIL', href: `mailto:${personal.email}` },
    personal.github && { label: 'GITHUB', href: personal.github },
    personal.linkedin && { label: 'LINKEDIN', href: personal.linkedin },
    personal.resumeUrl && { label: 'RESUME', href: personal.resumeUrl, download: true },
  ].filter(Boolean)

  return (
    <div style={{ marginTop: '8px' }}>
      {personal.email && (
        <div style={{ fontSize: '14px', color: '#EAFBF6', fontFamily: 'DM Sans, sans-serif', marginTop: '6px' }}>
          {personal.email}
        </div>
      )}
      {personal.location && (
        <div style={{ fontSize: '12px', color: '#8899AA', marginTop: '4px' }}>{personal.location}</div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
        {links.map((link) => (
          <button
            key={link.label}
            type="button"
            onClick={() => openExternal(link)}
            style={{
              border: `1px solid ${accent}`,
              color: accent,
              background: `${accent}12`,
              padding: '10px 18px',
              fontSize: '12px',
              cursor: 'pointer',
              letterSpacing: '0.1em',
              borderRadius: '4px',
            }}
          >
            {link.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ProjectPanel() {
  const panelRef = useRef()
  const panelOpen = useWorldStore((state) => state.panelOpen)
  const activeCorridor = useWorldStore((state) => state.activeCorridor)
  const closePanel = useWorldStore((state) => state.closePanel)
  const isMobile = useWorldStore((state) => state.isMobile)
  const tourStarted = useWorldStore((state) => state.tourStarted)
  const project = getProjectById(activeCorridor)

  useEffect(() => {
    if (!panelRef.current) return undefined

    // Slide from the bottom on mobile (sheet), from the right on desktop.
    const axis = isMobile ? 'y' : 'x'
    const from = isMobile ? 200 : 400

    if (panelOpen) {
      gsap.fromTo(
        panelRef.current,
        { [axis]: from, opacity: 0 },
        { [axis]: 0, opacity: 1, duration: 0.4, ease: 'power2.out' },
      )
    } else {
      gsap.to(panelRef.current, {
        [axis]: from,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in',
      })
    }

    return undefined
  }, [panelOpen, isMobile])

  if (!project) return null

  const isFlagship = project.tier === 'flagship'
  const isSection = project.tier === 'section'
  const isUndisclosed = project.status === 'undisclosed'
  // A flagship with real metrics/details (e.g. the Mind Space itself) gets the
  // full write-up; the placeholder box is only for empty dossiers.
  const flagshipPlaceholder =
    isFlagship && !(project.details?.length || project.metrics?.length)
  const accent = (isFlagship || isSection) && project.color ? project.color : '#00FFCC'

  const badgeLabel = isUndisclosed
    ? 'CLASSIFIED SIGNAL'
    : isSection
      ? project.id === 'skills'
        ? 'SKILL CONSTELLATION'
        : 'CONTACT'
      : isFlagship
        ? 'FLAGSHIP PROJECT'
        : project.type === 'aiml'
          ? 'AI / ML PROJECT'
          : project.type === 'research'
            ? 'RESEARCH'
            : 'WEB PROJECT'

  // During the tour on mobile, the control bar owns the bottom edge — float the
  // sheet above it (and trim its height) so the two never overlap.
  const mobileSheet =
    isMobile && tourStarted
      ? { ...panelStyleMobile, bottom: '128px', maxHeight: '46vh' }
      : panelStyleMobile

  return (
    <aside ref={panelRef} className="themed-scroll" style={{ ...(isMobile ? mobileSheet : panelStyle), borderColor: `${accent}30` }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ ...badgeStyle, color: accent }}>{badgeLabel}</div>
        <button type="button" onClick={closePanel} style={{ ...closeButtonStyle, color: accent }}>
          ×
        </button>
      </div>

      <h2 style={titleStyle}>{project.title}</h2>
      <div style={subtitleStyle}>{project.subtitle}</div>
      <div style={dividerStyle} />
      <p style={descriptionStyle}>{project.description}</p>

      {isSection ? (
        <SectionBody project={project} accent={accent} />
      ) : flagshipPlaceholder ? (
        <div
          style={{
            marginTop: '20px',
            padding: '12px 14px',
            border: `1px solid ${accent}40`,
            borderRadius: '4px',
            background: `${accent}0d`,
            fontSize: '11px',
            letterSpacing: '0.14em',
            color: accent,
            textAlign: 'center',
          }}
        >
          {isUndisclosed
            ? '▓ UNDISCLOSED PROJECT · DETAILS CLASSIFIED ▓'
            : '★ FLAGSHIP · FULL DOSSIER IN PREPARATION'}
        </div>
      ) : (
        <>
          {project.metrics.length > 0 && (
            <div>
              <div style={labelStyle}>METRICS</div>
              {project.metrics.map((metric) => (
                <div
                  key={metric}
                  style={{
                    fontSize: '12px',
                    color: '#aaa',
                    marginTop: '6px',
                    fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  ◉ {metric}
                </div>
              ))}
            </div>
          )}

          {project.details?.length > 0 && (
            <div>
              <div style={labelStyle}>HIGHLIGHTS</div>
              {project.details.map((item) => (
                <div
                  key={item}
                  style={{
                    display: 'flex',
                    gap: '8px',
                    fontSize: '12px',
                    color: '#bcd4ce',
                    lineHeight: 1.5,
                    marginTop: '7px',
                    fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  <span style={{ color: '#00FFCC', flexShrink: 0 }}>›</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          )}

          {project.stack.length > 0 && (
            <>
              <div style={labelStyle}>STACK</div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '6px',
                  marginTop: '8px',
                }}
              >
                {project.stack.map((item) => (
                  <span key={item} style={chipStyle}>
                    {item}
                  </span>
                ))}
              </div>
            </>
          )}

          {project.github || project.demo ? (
            <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
              {project.github && (
                <button
                  type="button"
                  onClick={() => window.open(project.github, '_blank', 'noopener')}
                  style={actionButtonStyle}
                >
                  → GITHUB
                </button>
              )}
              {project.demo && (
                <button
                  type="button"
                  onClick={() => window.open(project.demo, '_blank', 'noopener')}
                  style={actionButtonStyle}
                >
                  ⟶ DEMO
                </button>
              )}
            </div>
          ) : (
            <div
              style={{
                marginTop: '20px',
                fontSize: '10px',
                color: '#667788',
                letterSpacing: '0.1em',
                fontFamily: 'DM Sans, sans-serif',
              }}
            >
              Links coming soon
            </div>
          )}
        </>
      )}
    </aside>
  )
}
