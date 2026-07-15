import ArrivalFlash from './ArrivalFlash'
import AudioToggle from './AudioToggle'
import CinematicProgress from './CinematicProgress'
import Crosshair from './Crosshair'
import DiscoveryCard from './DiscoveryCard'
import FocusDim from './FocusDim'
import HelpOverlay from './HelpOverlay'
import IdentityBadge from './IdentityBadge'
import InspectPrompt from './InspectPrompt'
import IntroCard from './IntroCard'
import InteractionPrompt from './InteractionPrompt'
import LandingToast from './LandingToast'
import MapHintToast from './MapHintToast'
import MiniCompass from './MiniCompass'
import MinimapPopup from './MinimapPopup'
import MobileNotice from './MobileNotice'
import NavHint from './NavHint'
import ProjectPanel from './ProjectPanel'
import QuickView from './QuickView'
import SkillTooltip from './SkillTooltip'
import TourLetterbox from './TourLetterbox'
import ZoneLabel from './ZoneLabel'
import './ui.css'

export default function UIOverlay() {
  return (
    <div
      className="ui-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 100,
      }}
    >
      <FocusDim />
      <Crosshair />
      <IdentityBadge />
      <NavHint />
      <ZoneLabel />
      <InspectPrompt />
      <InteractionPrompt />
      <DiscoveryCard />
      <SkillTooltip />
      <MiniCompass />
      <MinimapPopup />
      <ProjectPanel />
      <AudioToggle />
      <LandingToast />
      <MapHintToast />
      <MobileNotice />
      <CinematicProgress />
      <TourLetterbox />
      <ArrivalFlash />
      <IntroCard />
      <QuickView />
      <HelpOverlay />
    </div>
  )
}
