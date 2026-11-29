import { useEffect, useRef, useCallback } from 'react';
import { ASSETS_MANIFEST } from '../assets/assetsManifest';
import { useExperienceStore } from '../store/experienceStore';

let sharedAudio = null;

function ensureAudioBank() {
  if (sharedAudio || typeof Audio === 'undefined') return sharedAudio;
  const ambient = new Audio(ASSETS_MANIFEST.audio.ambient);
  ambient.loop = true;
  ambient.volume = 0.22;

  const gateOpen = new Audio(ASSETS_MANIFEST.audio.gateOpen);
  gateOpen.volume = 0.45;

  const doorWhoosh = new Audio(ASSETS_MANIFEST.audio.doorWhoosh);
  doorWhoosh.volume = 0.35;

  const uiClick = new Audio(ASSETS_MANIFEST.audio.uiClick);
  uiClick.volume = 0.32;

  sharedAudio = { ambient, gateOpen, doorWhoosh, uiClick };
  return sharedAudio;
}

export function useAudio() {
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);
  const screenMode = useExperienceStore((s) => s.screenMode);
  const unlockedRef = useRef(false);

  const playClip = useCallback(
    (key) => {
      if (!useExperienceStore.getState().soundEnabled) return;
      const bank = ensureAudioBank();
      const clip = bank?.[key];
      if (!clip) return;
      try {
        clip.currentTime = 0;
        const p = clip.play();
        if (p?.catch) p.catch(() => {});
      } catch {
        // Ignore autoplay restrictions before user gesture
      }
    },
    []
  );

  useEffect(() => {
    const bank = ensureAudioBank();
    if (!bank) return;

    if (soundEnabled && screenMode === 'experience' && unlockedRef.current) {
      const p = bank.ambient.play();
      if (p?.catch) p.catch(() => {});
    } else {
      bank.ambient.pause();
    }
  }, [soundEnabled, screenMode]);

  useEffect(() => {
    const unlock = () => {
      unlockedRef.current = true;
      const bank = ensureAudioBank();
      const state = useExperienceStore.getState();
      if (bank && state.soundEnabled && state.screenMode === 'experience') {
        const p = bank.ambient.play();
        if (p?.catch) p.catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  return { playClip };
}
