import { useRef } from 'react';
import { INTERACTION_ZONES } from '../config/scenes';
import { useExperienceStore } from '../store/experienceStore';

export function useInteractions(poseRef) {
  const lastIdRef = useRef(null);

  const updateInteractionTarget = () => {
    const state = useExperienceStore.getState();
    if (state.screenMode !== 'experience' || state.isPaused || state.currentDialogue) {
      if (lastIdRef.current !== null) {
        lastIdRef.current = null;
        state.setInteractionTarget(null);
      }
      return;
    }

    const px = poseRef.current.position.x;
    const pz = poseRef.current.position.z;

    let best = null;
    let bestDistSq = Infinity;

    for (let i = 0; i < INTERACTION_ZONES.length; i++) {
      const zone = INTERACTION_ZONES[i];
      // Skip entrance prompt once already deep inside lobby
      if (zone.id === 'entrance' && pz < 8.5) continue;
      // Skip closed gate prompt once gate is already open and past it
      if (zone.id === 'security_gate' && state.gateOpen && pz < 3.6) continue;

      const dx = px - zone.position[0];
      const dz = pz - zone.position[2];
      const d2 = dx * dx + dz * dz;
      if (d2 <= zone.radius * zone.radius && d2 < bestDistSq) {
        bestDistSq = d2;
        best = zone;
      }
    }

    const nextId = best?.id || null;
    if (nextId !== lastIdRef.current) {
      lastIdRef.current = nextId;
      state.setInteractionTarget(best);
    }
  };

  const triggerInteraction = (zoneOverride = null) => {
    const state = useExperienceStore.getState();
    const target = zoneOverride || state.interactionTarget;
    if (!target) return false;

    switch (target.id) {
      case 'entrance':
        state.enterOfficeFromOutside();
        return true;
      case 'security_guard':
      case 'security_gate':
        if (!state.gateOpen) {
          state.setGuardGreeted(true);
          state.openDialogue('security_greeting');
        } else {
          state.openDialogue('security_approved');
        }
        return true;
      case 'receptionist':
        state.setReceptionGreeted(true);
        state.openDialogue('reception_greeting');
        return true;
      case 'meeting_room':
        state.openDialogue('meeting_arrival');
        return true;
      case 'workstations':
        state.openDialogue('workstations_arrival');
        return true;
      case 'ai_lab':
        state.openDialogue('lab_arrival');
        return true;
      default:
        return false;
    }
  };

  return { updateInteractionTarget, triggerInteraction };
}
