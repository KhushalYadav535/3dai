import { useEffect } from 'react';
import { useExperienceStore } from '../store/experienceStore';

function pickVoice(voices, isElena) {
  if (!voices || voices.length === 0) return null;
  const english = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  const pool = english.length > 0 ? english : voices;
  const femaleHints = ['zira', 'aria', 'jenny', 'samantha', 'victoria', 'karen', 'female', 'natural'];
  const maleHints = ['david', 'mark', 'guy', 'daniel', 'alex', 'ryan', 'male'];
  const hints = isElena ? femaleHints : maleHints;
  const matched = pool.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
  return matched || pool[0];
}

export function useVoice(dialogue) {
  const voiceEnabled = useExperienceStore((s) => s.voiceEnabled);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
    const synth = window.speechSynthesis;

    try {
      synth.cancel();
    } catch {
      return undefined;
    }

    if (!dialogue?.text || !voiceEnabled || !soundEnabled) {
      return undefined;
    }

    const speak = () => {
      try {
        const utterance = new SpeechSynthesisUtterance(dialogue.text);
        const isElena = dialogue.speaker?.toLowerCase().includes('elena');
        const chosen = pickVoice(synth.getVoices(), isElena);
        if (chosen) utterance.voice = chosen;
        utterance.pitch = isElena ? 1.08 : 0.92;
        utterance.rate = isElena ? 0.98 : 0.96;
        utterance.volume = 0.85;
        synth.speak(utterance);
      } catch {
        // Gracefully ignore browser speech restrictions if autoplay/voice unavailable
      }
    };

    const timer = setTimeout(speak, 120);
    return () => {
      clearTimeout(timer);
      try {
        synth.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [dialogue, voiceEnabled, soundEnabled]);
}
