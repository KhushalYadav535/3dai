import { useState } from 'react';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { SCENES, SCENE_ORDER } from '../../config/scenes';
import { useExperienceStore } from '../../store/experienceStore';
import { useAudio } from '../../hooks/useAudio';
import { InteractionPrompt } from './InteractionPrompt';
import { CampusMinimap } from './CampusMinimap';

const MOBILE_SHORT_LABELS = {
  outside: 'Exterior',
  security: 'Security',
  reception: 'Reception',
  meeting: 'Meeting',
  workstations: 'Engineering',
  lab: 'AI Lab',
};

const DESKTOP_NAV_LABELS = {
  outside: 'Outside HQ',
  security: 'Security',
  reception: 'Reception',
  meeting: 'Meeting Room',
  workstations: 'Engineering',
  lab: 'AI Lab',
};

export function GameHUD() {
  const screenMode = useExperienceStore((s) => s.screenMode);
  const isLoaded = useExperienceStore((s) => s.isLoaded);
  const currentScene = useExperienceStore((s) => s.currentScene);
  const currentDialogue = useExperienceStore((s) => s.currentDialogue);
  const bookingOpen = useExperienceStore((s) => s.bookingOpen);
  const bookingSubmitted = useExperienceStore((s) => s.bookingSubmitted);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);
  const voiceEnabled = useExperienceStore((s) => s.voiceEnabled);
  const isMobile = useExperienceStore((s) => s.isMobile);
  const forceTouchControls = useExperienceStore((s) => s.forceTouchControls);
  const cameraConfig = useExperienceStore((s) => s.cameraConfig);
  const gateOpen = useExperienceStore((s) => s.gateOpen);
  const guardGreeted = useExperienceStore((s) => s.guardGreeted);
  const receptionGreeted = useExperienceStore((s) => s.receptionGreeted);
  const escortActive = useExperienceStore((s) => s.escortActive);
  const exteriorTourActive = useExperienceStore((s) => s.exteriorTourActive);
  const narrationLine = useExperienceStore((s) => s.narrationLine);
  const selectedRequirement = useExperienceStore((s) => s.selectedRequirement);
  const atmosphereMode = useExperienceStore((s) => s.atmosphereMode);
  const bloomEnabled = useExperienceStore((s) => s.bloomEnabled);
  const aiLabMode = useExperienceStore((s) => s.aiLabMode);
  const meetingSlide = useExperienceStore((s) => s.meetingSlide);
  const customerSitting = useExperienceStore((s) => s.customerSitting);
  const showMinimap = useExperienceStore((s) => s.showMinimap);

  const toggleSound = useExperienceStore((s) => s.toggleSound);
  const toggleVoice = useExperienceStore((s) => s.toggleVoice);
  const toggleAtmosphere = useExperienceStore((s) => s.toggleAtmosphere);
  const setBloomEnabled = useExperienceStore((s) => s.setBloomEnabled);
  const setForceTouchControls = useExperienceStore((s) => s.setForceTouchControls);
  const setExteriorTourActive = useExperienceStore((s) => s.setExteriorTourActive);
  const openBooking = useExperienceStore((s) => s.openBooking);
  const setAiLabMode = useExperienceStore((s) => s.setAiLabMode);
  const toggleMeetingSlide = useExperienceStore((s) => s.toggleMeetingSlide);
  const toggleMinimap = useExperienceStore((s) => s.toggleMinimap);
  const togglePause = useExperienceStore((s) => s.togglePause);
  const navigateToZone = useExperienceStore((s) => s.navigateToZone);
  const enterOfficeFromOutside = useExperienceStore((s) => s.enterOfficeFromOutside);
  const handleAction = useExperienceStore((s) => s.handleAction);
  const setCameraDistance = useExperienceStore((s) => s.setCameraDistance);
  const setCameraHeight = useExperienceStore((s) => s.setCameraHeight);
  const { playClip } = useAudio();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);

  if (screenMode !== 'experience' || !isLoaded) return null;

  let currentObjective = exteriorTourActive
    ? 'Architectural Exterior Tour — Drag to inspect manually or click Enter Office'
    : 'Walk into the automatic entrance or click Enter Office';
  if (escortActive) {
    currentObjective = 'Concierge Elena Rostova is escorting you through Sentient Digital HQ';
  } else if (currentScene === 'security' && !gateOpen) {
    currentObjective = guardGreeted
      ? 'Select your visit purpose with Security Officer Marcus Vance'
      : 'Approach Security Checkpoint to check in';
  } else if (gateOpen && !receptionGreeted && currentScene !== 'outside') {
    currentObjective = 'Proceed inside to Reception to meet Concierge Elena Rostova';
  } else if (receptionGreeted && currentScene === 'reception') {
    currentObjective = 'Ask Elena to escort you to Meeting Room, Engineering Wing, or AI Lab';
  } else if (currentScene === 'meeting') {
    currentObjective = bookingSubmitted
      ? `Briefing Confirmed (${bookingSubmitted.referenceId}) — Continue exploring HQ anytime`
      : 'Executive Meeting Room — Sit at the table, switch slides, or Book Consultation';
  } else if (currentScene === 'workstations') {
    currentObjective = 'Product Engineering Wing — Inspect SentientCore, CoreBank & HRMS Copilot';
  } else if (currentScene === 'lab') {
    currentObjective = 'AI Innovation Lab — Switch live holographic neural modes below';
  }

  const togglePointerLock = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock?.();
      setPointerLocked(false);
    } else {
      canvas.requestPointerLock?.();
      setPointerLocked(true);
    }
  };

  return (
    <div className="game-hud" aria-label="Virtual Office Controls and Status">
      {/* Top Row: Logo | Scene Progress | Settings & Pause */}
      <header className="hud-top">
        <div className="hud-brand-pill">
          <img
            src={isMobile ? ASSETS_MANIFEST.images.mark : ASSETS_MANIFEST.images.logoLight}
            alt="Sentient Digital"
            className={isMobile ? 'hud-mark' : 'hud-logo'}
          />
        </div>

        <nav className="hud-scene-progress" aria-label="Office zones">
          {isMobile ? (
            <div className="mobile-scene-pill">
              <button
                type="button"
                className="mobile-scene-nav"
                aria-label="Previous zone"
                onClick={() => {
                  playClip('uiClick');
                  const idx = SCENE_ORDER.indexOf(currentScene);
                  navigateToZone(SCENE_ORDER[(idx - 1 + SCENE_ORDER.length) % SCENE_ORDER.length]);
                }}
              >
                ‹
              </button>
              <span className="mobile-scene-name">
                {SCENE_ORDER.indexOf(currentScene) + 1}/{SCENE_ORDER.length}{' '}
                {MOBILE_SHORT_LABELS[currentScene] || SCENES[currentScene]?.label}
              </span>
              <button
                type="button"
                className="mobile-scene-nav"
                aria-label="Next zone"
                onClick={() => {
                  playClip('uiClick');
                  const idx = SCENE_ORDER.indexOf(currentScene);
                  navigateToZone(SCENE_ORDER[(idx + 1) % SCENE_ORDER.length]);
                }}
              >
                ›
              </button>
            </div>
          ) : (
            SCENE_ORDER.map((id, index) => {
              const active = currentScene === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`scene-step-btn ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    playClip('uiClick');
                    navigateToZone(id);
                  }}
                >
                  <span className="step-num">{index + 1}</span>
                  <span className="step-label">{DESKTOP_NAV_LABELS[id] || SCENES[id].label}</span>
                </button>
              );
            })
          )}
        </nav>

        <div className="hud-top-actions">
          {!isMobile && (
            <button
              type="button"
              className="hud-text-btn"
              aria-label={voiceEnabled ? 'Mute NPC Voice' : 'Enable NPC Voice'}
              title={voiceEnabled ? 'Elena & Marcus Voice On' : 'NPC Voice Off'}
              onClick={() => {
                playClip('uiClick');
                toggleVoice();
              }}
            >
              {voiceEnabled ? '🎙 Voice On' : '🎙 Voice Off'}
            </button>
          )}

          <button
            type="button"
            className={isMobile ? 'hud-icon-btn' : 'hud-text-btn'}
            aria-label="Switch Twilight or Daylight Atmosphere"
            title="Switch Twilight / Daylight Atmosphere"
            onClick={() => {
              playClip('uiClick');
              toggleAtmosphere();
            }}
          >
            {isMobile
              ? (atmosphereMode === 'twilight' ? '☾' : '☀')
              : (atmosphereMode === 'twilight' ? '☾ Twilight' : '☀ Daylight')}
          </button>

          <button
            type="button"
            className="hud-icon-btn"
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
            onClick={() => toggleSound()}
          >
            <img
              src={
                soundEnabled
                  ? '/assets/images/icons/icon-sound-on.svg'
                  : '/assets/images/icons/icon-sound-off.svg'
              }
              alt=""
            />
          </button>

          <button
            type="button"
            className={`hud-icon-btn ${settingsOpen ? 'is-active' : ''}`}
            aria-label="Camera and display settings"
            title="Settings"
            onClick={() => {
              playClip('uiClick');
              setSettingsOpen((v) => !v);
            }}
          >
            <img src="/assets/images/icons/icon-settings.svg" alt="" />
          </button>

          <button
            type="button"
            className="hud-text-btn"
            onClick={() => {
              playClip('uiClick');
              togglePause();
            }}
          >
            {isMobile ? 'Menu' : 'Pause (ESC)'}
          </button>
        </div>
      </header>

      {/* Guided Tour Concierge Voice Narration Toast */}
      {!currentDialogue && narrationLine && (
        <div className="narration-banner" role="status" aria-live="polite">
          <span className="narration-speaker">{narrationLine.speaker}</span>
          <span className="narration-text">{narrationLine.text}</span>
        </div>
      )}

      {/* Live Objective Tracker + Campus Radar Minimap */}
      {!isMobile && !currentDialogue && (
        <div className="hud-objective-bar">
          <span className="obj-dot" />
          <span>{currentObjective}</span>
        </div>
      )}
      <CampusMinimap />

      {/* Camera & Visual Settings Popover */}
      {settingsOpen && (
        <div className="hud-settings-popover">
          <h4>Camera &amp; Visual Quality</h4>
          <label className="setting-row">
            <span>Camera Distance ({cameraConfig.distance.toFixed(1)}m)</span>
            <input
              type="range"
              min="2.6"
              max="9.0"
              step="0.2"
              value={cameraConfig.distance}
              onChange={(e) => setCameraDistance(Number(e.target.value))}
            />
          </label>
          <label className="setting-row">
            <span>Camera Height ({cameraConfig.height.toFixed(1)}m)</span>
            <input
              type="range"
              min="1.5"
              max="4.5"
              step="0.1"
              value={cameraConfig.height}
              onChange={(e) => setCameraHeight(Number(e.target.value))}
            />
          </label>
          <label className="setting-toggle-row">
            <span>NPC Spoken Voice</span>
            <input
              type="checkbox"
              checked={voiceEnabled}
              onChange={() => toggleVoice()}
            />
          </label>
          {!isMobile && (
            <>
              <label className="setting-toggle-row">
                <span>Cinematic Bloom &amp; Vignette</span>
                <input
                  type="checkbox"
                  checked={bloomEnabled}
                  onChange={(e) => setBloomEnabled(e.target.checked)}
                />
              </label>
              <label className="setting-toggle-row">
                <span>Campus Minimap</span>
                <input
                  type="checkbox"
                  checked={showMinimap}
                  onChange={() => toggleMinimap()}
                />
              </label>
              <label className="setting-toggle-row">
                <span>On-Screen Touch Joystick</span>
                <input
                  type="checkbox"
                  checked={forceTouchControls}
                  onChange={(e) => setForceTouchControls(e.target.checked)}
                />
              </label>
              <button type="button" className="btn-outline btn-sm" onClick={togglePointerLock}>
                {pointerLocked ? 'Exit Free Look (ESC)' : 'Enable Free Look (Pointer Lock)'}
              </button>
            </>
          )}
          {selectedRequirement && (
            <div className="selected-req-badge">
              Active Inquiry: <strong>{selectedRequirement}</strong>
            </div>
          )}
        </div>
      )}

      {/* Quick Context Action Bar for Exterior & Post-Reception */}
      {!currentDialogue && !bookingOpen && (
        <div className="hud-quick-actions">
          {currentScene === 'outside' && (
            <>
              <button
                type="button"
                className="quick-pill primary"
                onClick={() => {
                  playClip('uiClick');
                  enterOfficeFromOutside();
                }}
              >
                Enter Office
              </button>
              <button
                type="button"
                className={`quick-pill ${exteriorTourActive ? 'primary' : ''}`}
                onClick={() => {
                  playClip('uiClick');
                  setExteriorTourActive(!exteriorTourActive);
                }}
              >
                {exteriorTourActive ? 'Stop Exterior Tour' : 'Explore Exterior'}
              </button>
            </>
          )}
          {currentScene === 'security' && !gateOpen && (
            <button
              type="button"
              className="quick-pill primary"
              onClick={() => {
                playClip('uiClick');
                window.__sentientTriggerInteract?.({ id: 'security_guard' });
              }}
            >
              Speak to Security Guard
            </button>
          )}
          {(currentScene === 'reception' || gateOpen) && currentScene !== 'outside' && (
            <>
              <button
                type="button"
                className={`quick-pill ${currentScene === 'reception' ? 'primary' : ''}`}
                onClick={() => {
                  playClip('uiClick');
                  handleAction('PROCEED_TO_MEETING');
                }}
              >
                Meeting Suite
              </button>
              <button
                type="button"
                className="quick-pill"
                onClick={() => {
                  playClip('uiClick');
                  handleAction('PROCEED_TO_WORKSTATIONS');
                }}
              >
                Engineering Wing
              </button>
              <button
                type="button"
                className="quick-pill"
                onClick={() => {
                  playClip('uiClick');
                  handleAction('PROCEED_TO_LAB');
                }}
              >
                AI Innovation Lab
              </button>
            </>
          )}
          {(currentScene === 'meeting' || currentScene === 'workstations' || currentScene === 'lab') && (
            <button
              type="button"
              className="quick-pill primary"
              onClick={() => {
                playClip('uiClick');
                openBooking();
              }}
            >
              {bookingSubmitted ? `Briefing ${bookingSubmitted.referenceId} ✓` : 'Book Consultation'}
            </button>
          )}
          {currentScene === 'meeting' && (
            <>
              <button
                type="button"
                className="quick-pill"
                onClick={() => {
                  playClip('uiClick');
                  toggleMeetingSlide();
                }}
              >
                Slide {meetingSlide + 1}/2: {meetingSlide === 0 ? 'Switch to Roadmap' : 'Switch to Telemetry'}
              </button>
              {!customerSitting && (
                <button
                  type="button"
                  className="quick-pill primary"
                  onClick={() => {
                    playClip('uiClick');
                    handleAction('SIT_MEETING_CHAIR');
                  }}
                >
                  Take a Seat
                </button>
              )}
            </>
          )}
          {currentScene === 'lab' && (
            <div className="lab-mode-switcher">
              {[
                ['agents', 'AI Agents'],
                ['vision', 'Vision Net'],
                ['telemetry', 'Cloud Ops'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`quick-pill ${aiLabMode === id ? 'primary' : ''}`}
                  onClick={() => {
                    playClip('uiClick');
                    setAiLabMode(id);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bottom Row: Keyboard Hints (desktop) & Interaction Prompt */}
      <footer className="hud-bottom">
        {!isMobile && !currentDialogue ? (
          <div className="keyboard-hints">
            <span><kbd>WASD</kbd> Move</span>
            <span><kbd>Shift</kbd> Run</span>
            <span><kbd>Drag</kbd> Look</span>
            <span><kbd>E</kbd> Interact</span>
            <span><kbd>Scroll</kbd> Next Scene</span>
          </div>
        ) : (
          <div />
        )}

        <InteractionPrompt />
      </footer>
    </div>
  );
}
