import { useEffect, useRef } from 'react';
import { useExperienceStore } from '../store/experienceStore';

export function useKeyboardControls(onInteract) {
  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    run: false,
  });

  useEffect(() => {
    const mapKey = (code, pressed) => {
      const state = useExperienceStore.getState();
      if (code === 'Escape' && pressed) {
        if (state.currentDialogue) {
          state.closeDialogue();
        } else if (state.screenMode === 'experience') {
          state.togglePause();
        }
        return;
      }

      if (code === 'KeyE' && pressed) {
        if (state.screenMode === 'experience' && !state.isPaused && !state.currentDialogue) {
          onInteract?.();
        }
        return;
      }

      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = pressed;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = pressed;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = pressed;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = pressed;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.run = pressed;
          break;
        default:
          break;
      }
    };

    const onKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      mapKey(e.code, true);
    };

    const onKeyUp = (e) => {
      mapKey(e.code, false);
    };

    const onBlur = () => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.run = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [onInteract]);

  return keysRef;
}
