import { useCallback, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { INTERACTION_ZONES, SCENES } from '../../config/scenes';
import { useExperienceStore } from '../../store/experienceStore';
import { useKeyboardControls } from '../../hooks/useKeyboardControls';
import { useCharacterMovement } from '../../hooks/useCharacterMovement';
import { useInteractions } from '../../hooks/useInteractions';
import { useAudio } from '../../hooks/useAudio';
import { OutsideScene } from '../Scenes/OutsideScene';
import { SecurityScene } from '../Scenes/SecurityScene';
import { ReceptionScene } from '../Scenes/ReceptionScene';
import { ReflectiveSurfaces } from '../Scenes/ReflectiveSurfaces';
import { WayfindingAndLabels } from '../Scenes/WayfindingAndLabels';
import { Customer } from '../Characters/Customer';
import { CameraController } from './CameraController';

function WaypointBeacons() {
  const currentScene = useExperienceStore((s) => s.currentScene);
  const gateOpen = useExperienceStore((s) => s.gateOpen);
  const screenMode = useExperienceStore((s) => s.screenMode);
  const interactionTarget = useExperienceStore((s) => s.interactionTarget);

  if (screenMode !== 'experience') return null;

  const beacons = INTERACTION_ZONES.filter((z) => {
    if (z.id === 'entrance' && currentScene !== 'outside') return false;
    if (z.id === 'security_gate' && gateOpen) return false;
    return true;
  });

  return (
    <group name="WaypointBeacons">
      {beacons.map((b) => {
        const active = interactionTarget?.id === b.id;
        return (
          <mesh
            key={b.id}
            position={[b.position[0], 0.03, b.position[2]]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[active ? 0.55 : 0.42, active ? 0.72 : 0.54, 32]} />
            <meshBasicMaterial
              color={active ? '#A78BFA' : '#7C3AED'}
              transparent
              opacity={active ? 0.85 : 0.42}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export function SceneManager() {
  const startPose = SCENES.outside;
  const customerPoseRef = useRef({
    position: new THREE.Vector3(...startPose.spawnPosition),
    rotationY: startPose.spawnRotation,
    isMoving: false,
    speed: 0,
  });
  const cameraYawRef = useRef(0);

  const { playClip } = useAudio();
  const { updateInteractionTarget, triggerInteraction } = useInteractions(customerPoseRef);

  const handleInteract = useCallback(() => {
    const ok = triggerInteraction();
    if (ok) playClip('uiClick');
  }, [triggerInteraction, playClip]);

  const keysRef = useKeyboardControls(handleInteract);
  const movement = useCharacterMovement(keysRef, cameraYawRef, customerPoseRef);

  // Sync window hook for external click-based interaction prompt
  useEffect(() => {
    window.__sentientTriggerInteract = (zone) => {
      const ok = triggerInteraction(zone);
      if (ok) playClip('uiClick');
    };
    window.__sentientCustomerPose = customerPoseRef;
    return () => {
      delete window.__sentientTriggerInteract;
      delete window.__sentientCustomerPose;
    };
  }, [triggerInteraction, playClip]);

  useFrame((_, delta) => {
    movement.updateMovement(delta);
    updateInteractionTarget();

    const state = useExperienceStore.getState();
    if (state.screenMode !== 'experience' || state.isPaused) return;

    const { x, z } = customerPoseRef.current.position;

    // 1. Automatic sliding glass entrance doors proximity sensor
    const nearEntrance = z < 13.2 && z > 7.8 && Math.abs(x) < 2.8;
    if (nearEntrance && !state.doorOpen) {
      state.setDoorOpen(true);
    } else if (!nearEntrance && state.doorOpen && z > 14.5 && state.walkQueue.length === 0) {
      state.setDoorOpen(false);
    }

    // 2. Dynamic scene state detection when freely walking with WASD
    if (state.walkQueue.length === 0) {
      if (z >= 9.6) {
        if (state.currentScene !== 'outside') state.setCurrentScene('outside');
      } else if (z >= 3.6 && z < 9.6) {
        if (state.currentScene !== 'security') state.setCurrentScene('security');
        // Auto-greet once as visitor walks up to the security checkpoint
        if (z < 7.2 && !state.guardGreeted && !state.currentDialogue) {
          state.setGuardGreeted(true);
          state.setGuardAnimation('Greeting');
          state.openDialogue('security_greeting');
        }
      } else if (x < -6.8 && z < -8.6 && z > -18.2) {
        if (state.currentScene !== 'meeting') state.setCurrentScene('meeting');
      } else if (x > 6.8 && z < -8.6 && z > -18.2) {
        if (state.currentScene !== 'workstations') state.setCurrentScene('workstations');
      } else if (Math.abs(x) < 5.4 && z < -10.2 && z > -20.5) {
        if (state.currentScene !== 'lab') state.setCurrentScene('lab');
      } else if (z < 3.6) {
        if (state.currentScene !== 'reception') state.setCurrentScene('reception');
        if (z < -1.1 && Math.abs(x) < 3.5 && !state.receptionGreeted && !state.currentDialogue) {
          state.setReceptionGreeted(true);
          state.setReceptionistAnimation('Greeting');
          state.openDialogue('reception_greeting');
        }
      }
    }
  });

  return (
    <>
      <CameraController customerPoseRef={customerPoseRef} cameraYawRef={cameraYawRef} />

      <OutsideScene
        onEnterClick={() => {
          playClip('uiClick');
          const s = useExperienceStore.getState();
          if (s.screenMode === 'experience' && !s.currentDialogue) {
            s.enterOfficeFromOutside();
          }
        }}
      />

      <SecurityScene
        customerPoseRef={customerPoseRef}
        onInteractSecurity={() => {
          playClip('uiClick');
          triggerInteraction({ id: 'security_guard' });
        }}
      />

      <ReceptionScene
        customerPoseRef={customerPoseRef}
        onInteractReception={() => {
          playClip('uiClick');
          triggerInteraction({ id: 'receptionist' });
        }}
        onInteractMeeting={() => {
          playClip('uiClick');
          triggerInteraction({ id: 'meeting_room' });
        }}
        onInteractWorkstations={() => {
          playClip('uiClick');
          triggerInteraction({ id: 'workstations' });
        }}
        onInteractLab={() => {
          playClip('uiClick');
          triggerInteraction({ id: 'ai_lab' });
        }}
      />

      <Customer poseRef={customerPoseRef} />
      <ReflectiveSurfaces />
      <WayfindingAndLabels
        onPinClick={(pin) => {
          playClip('uiClick');
          useExperienceStore.getState().navigateToZone(pin.scene);
        }}
      />
      <WaypointBeacons />
    </>
  );
}
