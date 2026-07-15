import useWorldStore from '../store/useWorldStore'

export default function AudioToggle() {
  const audioEnabled = useWorldStore((state) => state.audioEnabled)
  const toggleAudio = useWorldStore((state) => state.toggleAudio)

  return (
    <button
      className={`audio-toggle ${audioEnabled ? 'is-on' : ''}`}
      type="button"
      onClick={toggleAudio}
      aria-pressed={audioEnabled}
      aria-label={`${audioEnabled ? 'Disable' : 'Enable'} ambient audio`}
    >
      [♪ {audioEnabled ? 'ON' : 'OFF'}]
    </button>
  )
}
