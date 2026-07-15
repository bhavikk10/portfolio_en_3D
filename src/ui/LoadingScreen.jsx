import { useEffect, useState } from 'react'
import useWorldStore from '../store/useWorldStore'
import './ui.css'

const BOOT_LINES_DESKTOP = [
  '> INITIALIZING NEURAL SUBSTRATE...',
  '> LOADING SYNAPTIC PATHWAYS...',
  '> MAPPING KNOWLEDGE GRAPH...',
  '> ⚠ HEAVY REAL-TIME 3D · DEDICATED GPU RECOMMENDED',
  '> TIP: EACH PROJECT IS A MONUMENT — WALK UP, PRESS [E]',
  '> TIP: [I] INDEX   ·   [M] MAP   ·   [H] HELP',
  '> ENTERING MIND SPACE...',
]

// Mobile is a thumb-driven, guided experience — no keyboard shortcuts to teach.
const BOOT_LINES_MOBILE = [
  '> INITIALIZING NEURAL SUBSTRATE...',
  '> LOADING SYNAPTIC PATHWAYS...',
  '> MAPPING KNOWLEDGE GRAPH...',
  '> TIP: A GUIDED TOUR WALKS YOU PAST EVERY PROJECT',
  '> TIP: TAP INDEX FOR EVERYTHING ON ONE PAGE',
  '> ENTERING MIND SPACE...',
]
// 7 entries — desktop uses all (extra dGPU line); mobile uses the first 6.
const START_TIMES = [300, 1000, 1700, 2400, 3100, 3800, 4500]

export default function LoadingScreen() {
  const loadingProgress = useWorldStore((state) => state.loadingProgress)
  const isMobile = useWorldStore((state) => state.isMobile)
  const setLoadingComplete = useWorldStore(
    (state) => state.setLoadingComplete,
  )
  const BOOT_LINES = isMobile ? BOOT_LINES_MOBILE : BOOT_LINES_DESKTOP
  const [displayedLines, setDisplayedLines] = useState(() =>
    BOOT_LINES.map(() => ''),
  )
  const [typingComplete, setTypingComplete] = useState(false)
  const [dissolving, setDissolving] = useState(false)

  useEffect(() => {
    const timers = []

    BOOT_LINES.forEach((line, lineIndex) => {
      const startTimer = window.setTimeout(() => {
        let characterIndex = 0
        const typingTimer = window.setInterval(() => {
          characterIndex += 1
          setDisplayedLines((current) =>
            current.map((value, index) =>
              index === lineIndex ? line.slice(0, characterIndex) : value,
            ),
          )
          if (characterIndex >= line.length) {
            window.clearInterval(typingTimer)
            if (lineIndex === BOOT_LINES.length - 1) {
              setTypingComplete(true)
            }
          }
        }, 20)
        timers.push(typingTimer)
      }, START_TIMES[lineIndex])
      timers.push(startTimer)
    })

    return () => timers.forEach((timer) => window.clearTimeout(timer))
    // BOOT_LINES is stable per device (isMobile is seeded synchronously).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!typingComplete || loadingProgress < 100) return undefined
    const dissolveTimer = window.setTimeout(() => setDissolving(true), 800)
    return () => window.clearTimeout(dissolveTimer)
  }, [loadingProgress, typingComplete])

  return (
    <section
      className={`loading-screen ${dissolving ? 'is-dissolving' : ''}`}
      aria-label="Loading The Mind Space"
      onTransitionEnd={(event) => {
        if (
          dissolving &&
          event.target === event.currentTarget &&
          event.propertyName === 'clip-path'
        ) {
          setLoadingComplete()
        }
      }}
    >
      <div className="loading-terminal">
        <div className="loading-copy" aria-live="polite">
          {displayedLines.map((line, index) => (
            <div key={BOOT_LINES[index]}>{line || '\u00A0'}</div>
          ))}
          <span className="loading-cursor" aria-hidden="true">
            |
          </span>
        </div>
        <div className="loading-track" aria-hidden="true">
          <div
            className="loading-progress"
            style={{ width: `${Math.min(loadingProgress, 100)}%` }}
          />
        </div>
        <div className="loading-percentage">
          {Math.round(Math.min(loadingProgress, 100))}%
        </div>
      </div>
    </section>
  )
}
