import { useEffect, useRef } from 'react';
import { SCENE_ORDER } from './config/scenes';
import { useExperienceStore } from './store/experienceStore';
import { setupScrollSceneTriggers } from './animations/transitions';
import { Experience } from './components/Experience/Experience';
import { LoadingScreen } from './components/UI/LoadingScreen';
import { MainMenu } from './components/UI/MainMenu';
import { ExploreWebsiteModal } from './components/UI/ExploreWebsiteModal';
import { GameHUD } from './components/UI/GameHUD';
import { DialogueBox } from './components/UI/DialogueBox';
import { PauseMenu } from './components/UI/PauseMenu';
import { MobileControls } from './components/UI/MobileControls';
import { ConsultationModal } from './components/UI/ConsultationModal';
import { useGlobalVoiceCoordinator } from './hooks/useVoice';

export default function App() {
  const setIsMobile = useExperienceStore((s) => s.setIsMobile);
  const screenMode = useExperienceStore((s) => s.screenMode);
  const scrollRailRef = useRef(null);
  const wheelCooldownRef = useRef(0);
  useGlobalVoiceCoordinator();

  useEffect(() => {
    const checkViewport = () => {
      const mobile =
        window.innerWidth <= 900 ||
        window.matchMedia('(pointer: coarse)').matches;
      setIsMobile(mobile);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, [setIsMobile]);

  useEffect(() => {
    if (screenMode !== 'experience') return undefined;
    const cleanupScrollTrigger = setupScrollSceneTriggers(scrollRailRef.current);

    const onWheel = (e) => {
      const state = useExperienceStore.getState();
      if (state.screenMode !== 'experience' || state.isPaused || state.currentDialogue) return;
      if (Math.abs(e.deltaY) < 18) return;

      const now = Date.now();
      if (now - wheelCooldownRef.current < 850) return;
      wheelCooldownRef.current = now;

      const idx = SCENE_ORDER.indexOf(state.currentScene);
      const nextIdx =
        e.deltaY > 0
          ? Math.min(SCENE_ORDER.length - 1, idx + 1)
          : Math.max(0, idx - 1);

      if (nextIdx !== idx) {
        state.jumpToScene(SCENE_ORDER[nextIdx]);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      cleanupScrollTrigger();
      window.removeEventListener('wheel', onWheel);
    };
  }, [screenMode]);

  return (
    <main className="app-root">
      <Experience />
      <LoadingScreen />
      <MainMenu />
      <ExploreWebsiteModal />
      <GameHUD />
      <DialogueBox />
      <PauseMenu />
      <MobileControls />
      <ConsultationModal />

      {screenMode === 'experience' && (
        <div
          ref={scrollRailRef}
          className="scroll-story-rail"
          aria-hidden="true"
          title="Scroll to step between office scenes"
        >
          {SCENE_ORDER.map((id) => (
            <div key={id} data-scene={id} className="scroll-story-section" />
          ))}
        </div>
      )}
    </main>
  );
}
