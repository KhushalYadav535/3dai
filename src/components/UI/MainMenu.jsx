import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';
import { useAudio } from '../../hooks/useAudio';

export function MainMenu() {
  const screenMode = useExperienceStore((s) => s.screenMode);
  const isLoaded = useExperienceStore((s) => s.isLoaded);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);
  const toggleSound = useExperienceStore((s) => s.toggleSound);
  const setScreenMode = useExperienceStore((s) => s.setScreenMode);
  const restartExperience = useExperienceStore((s) => s.restartExperience);
  const startGuidedTour = useExperienceStore((s) => s.startGuidedTour);
  const { playClip } = useAudio();

  if (screenMode !== 'menu' || !isLoaded) return null;

  return (
    <div className="main-menu-overlay">
      <div className="main-menu-backdrop" />
      <div className="main-menu-card">
        <div className="menu-preview-banner">
          <img
            src={ASSETS_MANIFEST.images.heroBackdrop}
            alt="Sentient Digital Corporate Headquarters"
            className="menu-preview-img"
          />
          <div className="menu-preview-scrim" />
          <span className="menu-badge">Interactive 3D Campus</span>
        </div>

        <div className="menu-content">
          <img
            src={ASSETS_MANIFEST.images.logoLight}
            alt="Sentient Digital"
            className="menu-logo"
          />
          <h1 className="menu-title">Step Inside. Experience Innovation.</h1>
          <p className="menu-subtitle">
            Explore Sentient Digital&apos;s AI &amp; software engineering headquarters in real-time 3D.
            Check in at security, meet our concierge at reception, and tour our meeting suite and AI Innovation Lab.
          </p>

          <div className="menu-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                playClip('uiClick');
                restartExperience();
              }}
            >
              <img src="/assets/images/icons/icon-enter.svg" alt="" className="btn-icon" />
              Enter Virtual Office
            </button>

            <button
              type="button"
              className="btn-accent"
              onClick={() => {
                playClip('uiClick');
                startGuidedTour();
              }}
            >
              Guided Walk-In Tour
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                playClip('uiClick');
                setScreenMode('website');
              }}
            >
              Explore Website
            </button>
          </div>

          <div className="menu-footer">
            <button
              type="button"
              className="sound-pill"
              onClick={() => {
                toggleSound();
              }}
            >
              <img
                src={
                  soundEnabled
                    ? '/assets/images/icons/icon-sound-on.svg'
                    : '/assets/images/icons/icon-sound-off.svg'
                }
                alt=""
                className="btn-icon-sm"
              />
              <span>Sound: {soundEnabled ? 'On' : 'Off'}</span>
            </button>
            <span className="menu-controls-tip">
              WASD / Joystick to Move • Drag to Look • E / Click to Interact
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
