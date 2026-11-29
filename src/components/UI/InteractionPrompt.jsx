import { useExperienceStore } from '../../store/experienceStore';

export function InteractionPrompt() {
  const screenMode = useExperienceStore((s) => s.screenMode);
  const isPaused = useExperienceStore((s) => s.isPaused);
  const currentDialogue = useExperienceStore((s) => s.currentDialogue);
  const interactionTarget = useExperienceStore((s) => s.interactionTarget);
  const isMobile = useExperienceStore((s) => s.isMobile);

  if (screenMode !== 'experience' || isPaused || currentDialogue || !interactionTarget) {
    return null;
  }

  return (
    <button
      type="button"
      className="interaction-prompt-btn"
      onClick={() => window.__sentientTriggerInteract?.(interactionTarget)}
    >
      <span className="prompt-key">{isMobile ? 'TAP' : 'E'}</span>
      <span className="prompt-copy">
        <small>{interactionTarget.title}</small>
        <strong>{interactionTarget.prompt}</strong>
      </span>
    </button>
  );
}
