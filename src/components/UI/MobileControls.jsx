import { useRef, useState } from 'react';
import { useExperienceStore } from '../../store/experienceStore';

export function MobileControls() {
  const screenMode = useExperienceStore((s) => s.screenMode);
  const isMobile = useExperienceStore((s) => s.isMobile);
  const forceTouchControls = useExperienceStore((s) => s.forceTouchControls);
  const isPaused = useExperienceStore((s) => s.isPaused);
  const currentDialogue = useExperienceStore((s) => s.currentDialogue);
  const bookingOpen = useExperienceStore((s) => s.bookingOpen);
  const interactionTarget = useExperienceStore((s) => s.interactionTarget);
  const setMobileJoystick = useExperienceStore((s) => s.setMobileJoystick);

  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [runActive, setRunActive] = useState(false);
  const baseRef = useRef(null);
  const pointerIdRef = useRef(null);

  if (screenMode !== 'experience' || (!isMobile && !forceTouchControls) || isPaused || currentDialogue || bookingOpen) {
    return null;
  }

  const updateFromClient = (clientX, clientY) => {
    const rect = baseRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    setMobileJoystick({
      x: dx / maxR,
      y: dy / maxR,
      run: runActive,
    });
  };

  return (
    <div className="mobile-controls-layer">
      {/* Virtual Thumbstick */}
      <div
        ref={baseRef}
        className="virtual-joystick-base"
        onPointerDown={(e) => {
          e.stopPropagation();
          pointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClient(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.pointerId !== pointerIdRef.current) return;
          updateFromClient(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (e.pointerId !== pointerIdRef.current) return;
          pointerIdRef.current = null;
          setKnob({ x: 0, y: 0 });
          setMobileJoystick({ x: 0, y: 0, run: runActive });
        }}
        onPointerCancel={() => {
          pointerIdRef.current = null;
          setKnob({ x: 0, y: 0 });
          setMobileJoystick({ x: 0, y: 0, run: runActive });
        }}
      >
        <div
          className="virtual-joystick-knob"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Right Action Buttons */}
      <div className="mobile-action-cluster">
        <button
          type="button"
          className={`mobile-action-pill ${runActive ? 'is-active' : ''}`}
          onClick={() => {
            const next = !runActive;
            setRunActive(next);
            const cur = useExperienceStore.getState().mobileJoystick;
            setMobileJoystick({ ...cur, run: next });
          }}
        >
          {runActive ? 'Running' : 'Walk'}
        </button>

        {interactionTarget && (
          <button
            type="button"
            className="mobile-interact-big"
            onClick={() => window.__sentientTriggerInteract?.(interactionTarget)}
          >
            {interactionTarget.prompt}
          </button>
        )}
      </div>
    </div>
  );
}
