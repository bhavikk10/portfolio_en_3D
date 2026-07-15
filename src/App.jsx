import { useEffect } from 'react'
import ExperienceRoot from './ExperienceRoot'
import useWorldStore from './store/useWorldStore'
import LoadingScreen from './ui/LoadingScreen'

export default function App() {
  const loadingComplete = useWorldStore((state) => state.loadingComplete)
  const isMobile = useWorldStore((state) => state.isMobile)
  const setIsMobile = useWorldStore((state) => state.setIsMobile)

  useEffect(() => {
    const checkDevice = () => {
      const forced =
        new URLSearchParams(window.location.search).get('mobile') === '1'
      const hasTouchOnlyPointer = window.matchMedia(
        '(pointer: coarse)',
      ).matches
      const cannotHover = window.matchMedia('(hover: none)').matches

      setIsMobile(forced || (hasTouchOnlyPointer && cannotHover))
    }

    checkDevice()
    window.addEventListener('resize', checkDevice)
    return () => window.removeEventListener('resize', checkDevice)
  }, [setIsMobile])

  // Index-first on mobile: present the scannable single-page view the moment the
  // world finishes loading, with the tour behind an explicit tap.
  useEffect(() => {
    if (isMobile && loadingComplete) {
      useWorldStore.getState().setQuickViewOpen(true)
    }
  }, [isMobile, loadingComplete])

  return (
    <main className="app-shell">
      {!loadingComplete && <LoadingScreen />}
      <ExperienceRoot />
    </main>
  )
}
