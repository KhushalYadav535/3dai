import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useExperienceStore } from '../../store/experienceStore';
import { useAudio } from '../../hooks/useAudio';
import { useVoice } from '../../hooks/useVoice';

export function DialogueBox() {
  const currentDialogue = useExperienceStore((s) => s.currentDialogue);
  const handleDialogueOption = useExperienceStore((s) => s.handleDialogueOption);
  const closeDialogue = useExperienceStore((s) => s.closeDialogue);
  const { playClip } = useAudio();
  useVoice(currentDialogue);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!currentDialogue || !boxRef.current) return;
    gsap.fromTo(
      boxRef.current,
      { y: 24, opacity: 0, scale: 0.98 },
      { y: 0, opacity: 1, scale: 1, duration: 0.34, ease: 'power3.out' }
    );
  }, [currentDialogue]);

  if (!currentDialogue) return null;

  return (
    <div className="dialogue-wrapper" role="dialog" aria-label={currentDialogue.speaker}>
      <div className="dialogue-card" ref={boxRef}>
        <div className="dialogue-header">
          <div className="dialogue-speaker-meta">
            <span className="dialogue-speaker-name">{currentDialogue.speaker}</span>
            {currentDialogue.role && (
              <span className="dialogue-speaker-role">{currentDialogue.role}</span>
            )}
          </div>
          <button
            type="button"
            className="dialogue-close-btn"
            aria-label="Close dialogue"
            onClick={() => {
              playClip('uiClick');
              closeDialogue();
            }}
          >
            ✕
          </button>
        </div>

        {currentDialogue.highlightZone && (
          <div className="dialogue-zone-tag">
            Recommended Zone: {currentDialogue.highlightZone}
          </div>
        )}

        <p className="dialogue-text">{currentDialogue.text}</p>

        <div className="dialogue-options">
          {currentDialogue.options?.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className="dialogue-option-btn"
              onClick={() => {
                playClip('uiClick');
                handleDialogueOption(opt);
              }}
            >
              <span>{opt.label}</span>
              <span className="option-arrow">→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
