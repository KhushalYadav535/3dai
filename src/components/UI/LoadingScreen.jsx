import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';

export function LoadingScreen() {
  const isLoaded = useExperienceStore((s) => s.isLoaded);
  const loadProgress = useExperienceStore((s) => s.loadProgress);

  if (isLoaded) return null;

  return (
    <div className="loading-overlay" role="status" aria-live="polite">
      <div className="loading-card">
        <img
          src={ASSETS_MANIFEST.images.logoLight}
          alt="Sentient Digital"
          className="loading-logo"
        />
        <p className="loading-tagline">Step Inside. Experience Innovation.</p>
        <div className="loading-bar-track">
          <div
            className="loading-bar-fill"
            style={{ width: `${Math.max(8, loadProgress)}%` }}
          />
        </div>
        <span className="loading-percent">
          Loading 3D Virtual Office Environment… {loadProgress}%
        </span>
      </div>
    </div>
  );
}
