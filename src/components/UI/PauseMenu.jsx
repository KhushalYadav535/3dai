import { SCENE_ORDER, SCENES } from '../../config/scenes';
import { useExperienceStore } from '../../store/experienceStore';
import { useAudio } from '../../hooks/useAudio';

export function PauseMenu() {
  const screenMode = useExperienceStore((s) => s.screenMode);
  const isPaused = useExperienceStore((s) => s.isPaused);
  const currentScene = useExperienceStore((s) => s.currentScene);
  const setPaused = useExperienceStore((s) => s.setPaused);
  const restartExperience = useExperienceStore((s) => s.restartExperience);
  const jumpToScene = useExperienceStore((s) => s.jumpToScene);
  const setScreenMode = useExperienceStore((s) => s.setScreenMode);
  const { playClip } = useAudio();

  if (screenMode !== 'experience' || !isPaused) return null;

  const idx = SCENE_ORDER.indexOf(currentScene);
  const nextScene = SCENE_ORDER[(idx + 1) % SCENE_ORDER.length];

  return (
    <div className="pause-overlay" role="dialog" aria-label="Pause Menu">
      <div className="pause-card">
        <span className="pause-kicker">Sentient Digital Virtual Office</span>
        <h2>Experience Paused</h2>
        <p className="pause-current">
          Current Zone: <strong>{SCENES[currentScene]?.label}</strong>
        </p>

        <div className="pause-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              playClip('uiClick');
              setPaused(false);
            }}
          >
            Resume
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              playClip('uiClick');
              jumpToScene(nextScene);
            }}
          >
            Skip Scene ({SCENES[nextScene]?.label})
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              playClip('uiClick');
              restartExperience();
            }}
          >
            Restart Experience
          </button>

          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              playClip('uiClick');
              setPaused(false);
              setScreenMode('menu');
            }}
          >
            Return to Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
