import { useEffect, useRef } from 'react';
import { useExperienceStore } from '../store/experienceStore';

let cachedVoices = [];

function refreshVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    cachedVoices = window.speechSynthesis.getVoices() || [];
  } catch {
    cachedVoices = [];
  }
  return cachedVoices;
}

export function unlockSpeechSynthesis() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    refreshVoices();
    if (synth.paused) synth.resume();
    if (!window.__sentientSpeechUnlocked) {
      window.__sentientSpeechUnlocked = true;
      const silent = new SpeechSynthesisUtterance(' ');
      silent.volume = 0;
      synth.speak(silent);
    }
  } catch {
    // Ignore browser speech unlock errors
  }
}

function pickVoice(voices, profile) {
  if (!voices || voices.length === 0) return null;
  const english = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  const pool = english.length > 0 ? english : voices;
  const femaleHints = ['zira', 'aria', 'jenny', 'samantha', 'victoria', 'karen', 'sonia', 'libby', 'female', 'natural'];
  const maleHints = ['david', 'mark', 'guy', 'daniel', 'alex', 'ryan', 'christopher', 'male'];
  const hints = profile === 'male' ? maleHints : femaleHints;
  const matched = pool.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
  return matched || pool[0];
}

export function useGlobalVoiceCoordinator() {
  const screenMode = useExperienceStore((s) => s.screenMode);
  const currentDialogue = useExperienceStore((s) => s.currentDialogue);
  const narrationLine = useExperienceStore((s) => s.narrationLine);
  const voiceEnabled = useExperienceStore((s) => s.voiceEnabled);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);
  const isPaused = useExperienceStore((s) => s.isPaused);
  const lastSpokenKeyRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    const synth = window.speechSynthesis;
    refreshVoices();
    const onVoices = () => refreshVoices();
    synth.addEventListener?.('voiceschanged', onVoices);

    const onGesture = () => unlockSpeechSynthesis();
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });

    return () => {
      synth.removeEventListener?.('voiceschanged', onVoices);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    const synth = window.speechSynthesis;
    const activeLine = currentDialogue || narrationLine;

    if (screenMode !== 'experience' || isPaused || !voiceEnabled || !soundEnabled || !activeLine?.text) {
      lastSpokenKeyRef.current = null;
      try {
        synth.cancel();
      } catch {
        // Ignore cleanup errors
      }
      return undefined;
    }

    const lineKey = `${activeLine.id || ''}:${activeLine.text}`;
    if (lastSpokenKeyRef.current === lineKey) return undefined;
    lastSpokenKeyRef.current = lineKey;

    const speakNow = () => {
      try {
        if (synth.speaking || synth.pending) synth.cancel();
        if (synth.paused) synth.resume();

        const voices = cachedVoices.length > 0 ? cachedVoices : refreshVoices();
        const speakerLower = (activeLine.speaker || '').toLowerCase();
        const isGuard = speakerLower.includes('marcus');
        const isArchitect = speakerLower.includes('amara');

        const utterance = new SpeechSynthesisUtterance(activeLine.text);
        const chosen = pickVoice(voices, isGuard ? 'male' : 'female');
        if (chosen) utterance.voice = chosen;
        utterance.pitch = isGuard ? 0.88 : isArchitect ? 1.02 : 1.08;
        utterance.rate = isGuard ? 0.96 : isArchitect ? 1.0 : 0.99;
        utterance.volume = 0.92;

        // Retain active utterance globally to avoid Chrome premature GC muting speech
        window.__sentientActiveUtterance = utterance;
        utterance.onend = () => {
          if (window.__sentientActiveUtterance === utterance) {
            window.__sentientActiveUtterance = null;
          }
        };
        synth.speak(utterance);
      } catch {
        // Gracefully ignore restricted speech calls
      }
    };

    speakNow();
    return undefined;
  }, [screenMode, isPaused, currentDialogue, narrationLine, voiceEnabled, soundEnabled]);
}
