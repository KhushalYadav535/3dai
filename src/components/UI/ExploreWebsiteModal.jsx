import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';
import { useAudio } from '../../hooks/useAudio';

const SOLUTIONS = [
  {
    title: 'Enterprise AI Solutions',
    desc: 'Custom autonomous agents, RAG knowledge copilots, and computer vision pipelines engineered for production scale.',
    scene: 'lab',
    cta: 'Tour AI Innovation Lab',
  },
  {
    title: 'Websites & 3D Applications',
    desc: 'Interactive WebGL platforms, responsive enterprise portals, and consumer SaaS products built with modern architectures.',
    scene: 'reception',
    cta: 'Meet Our Reception Team',
  },
  {
    title: 'Custom Software Development',
    desc: 'Cloud-native microservices, API ecosystems, and mission-critical full-stack systems delivered by dedicated pods.',
    scene: 'meeting',
    cta: 'Enter Executive Meeting Room',
  },
];

export function ExploreWebsiteModal() {
  const screenMode = useExperienceStore((s) => s.screenMode);
  const setScreenMode = useExperienceStore((s) => s.setScreenMode);
  const jumpToScene = useExperienceStore((s) => s.jumpToScene);
  const { playClip } = useAudio();

  if (screenMode !== 'website') return null;

  const enterAtScene = (sceneId) => {
    playClip('uiClick');
    setScreenMode('experience');
    jumpToScene(sceneId);
  };

  return (
    <div className="website-overlay">
      <div className="website-shell">
        <header className="website-header">
          <img
            src={ASSETS_MANIFEST.images.logoLight}
            alt="Sentient Digital"
            className="website-logo"
          />
          <div className="website-header-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => enterAtScene('outside')}
            >
              Launch 3D Office
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                playClip('uiClick');
                setScreenMode('menu');
              }}
            >
              Back to Menu
            </button>
          </div>
        </header>

        <div className="website-hero">
          <div className="website-hero-copy">
            <span className="hero-kicker">Sentient Digital • IT &amp; AI Products</span>
            <h2>Intelligent Software &amp; Spatial Web Engineering</h2>
            <p>
              We partner with forward-looking enterprises to design, train, and ship AI-first
              platforms, full-stack software products, and interactive 3D web experiences.
            </p>
          </div>
          <div className="website-hero-media">
            <img
              src={ASSETS_MANIFEST.images.aiIllustration}
              alt="Sentient Digital AI Innovation Lab"
            />
          </div>
        </div>

        <div className="website-grid">
          {SOLUTIONS.map((item) => (
            <article key={item.title} className="solution-card">
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <button
                type="button"
                className="btn-outline"
                onClick={() => enterAtScene(item.scene)}
              >
                {item.cta}
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
