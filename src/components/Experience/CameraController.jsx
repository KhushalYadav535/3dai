import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useExperienceStore } from '../../store/experienceStore';

// Pre-allocated scratch vectors (zero per-frame allocations)
const _desiredTarget = new THREE.Vector3();
const _desiredPos = new THREE.Vector3();
const _smoothTarget = new THREE.Vector3(0, 1.5, 16);

export function CameraController({ customerPoseRef, cameraYawRef }) {
  const { camera, gl } = useThree();
  const pitchRef = useRef(0.10);
  const draggingRef = useRef(false);
  const prevPointerRef = useRef({ x: 0, y: 0 });
  const touchLookIdRef = useRef(null);
  const lastSceneRef = useRef('outside');
  const prevScreenModeRef = useRef('menu');
  const lastTeleportNonceRef = useRef(null);

  useEffect(() => {
    const canvas = gl.domElement;

    const onPointerDown = (e) => {
      const state = useExperienceStore.getState();
      if (state.screenMode !== 'experience' || state.isPaused) return;
      if (state.exteriorTourActive) state.setExteriorTourActive(false);
      if (e.pointerType === 'touch') {
        // Only treat touches on the right half of screen as camera look (left half is joystick)
        if (e.clientX > window.innerWidth * 0.42 && touchLookIdRef.current === null) {
          touchLookIdRef.current = e.pointerId;
          prevPointerRef.current = { x: e.clientX, y: e.clientY };
        }
        return;
      }
      draggingRef.current = true;
      prevPointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      const state = useExperienceStore.getState();
      if (state.screenMode !== 'experience' || state.isPaused) return;

      if (document.pointerLockElement === canvas) {
        cameraYawRef.current -= e.movementX * 0.0032;
        pitchRef.current = Math.max(-0.15, Math.min(0.85, pitchRef.current + e.movementY * 0.0028));
        return;
      }

      if (e.pointerType === 'touch') {
        if (e.pointerId === touchLookIdRef.current) {
          const dx = e.clientX - prevPointerRef.current.x;
          const dy = e.clientY - prevPointerRef.current.y;
          prevPointerRef.current = { x: e.clientX, y: e.clientY };
          cameraYawRef.current -= dx * 0.0055;
          pitchRef.current = Math.max(-0.12, Math.min(0.85, pitchRef.current + dy * 0.0045));
        }
        return;
      }

      if (!draggingRef.current) return;
      const dx = e.clientX - prevPointerRef.current.x;
      const dy = e.clientY - prevPointerRef.current.y;
      prevPointerRef.current = { x: e.clientX, y: e.clientY };

      cameraYawRef.current -= dx * 0.0052;
      pitchRef.current = Math.max(-0.12, Math.min(0.85, pitchRef.current + dy * 0.0042));
    };

    const onPointerUp = (e) => {
      if (e.pointerId === touchLookIdRef.current) {
        touchLookIdRef.current = null;
      }
      draggingRef.current = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl, cameraYawRef]);

  useFrame((state, delta) => {
    const store = useExperienceStore.getState();
    const { cameraConfig, screenMode, currentScene, currentDialogue, isMobile, exteriorTourActive } = store;

    const targetFov = isMobile && state.size.width < state.size.height ? Math.max(cameraConfig.fov, 60) : cameraConfig.fov;
    if (camera.fov !== targetFov) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }

    // Menu architectural preview orbit showcasing twilight cantilevered HQ & reflecting pools
    if (screenMode !== 'experience') {
      prevScreenModeRef.current = screenMode;
      const t = state.clock.elapsedTime * 0.14;
      _desiredTarget.set(0, 6.2, 8.0);
      _desiredPos.set(Math.sin(t) * 15.0 + 4.5, 5.4, 27.5 + Math.cos(t) * 2.5);
      camera.position.lerp(_desiredPos, 0.04);
      _smoothTarget.lerp(_desiredTarget, 0.06);
      camera.lookAt(_smoothTarget);
      return;
    }

    // Active "Explore Exterior" architectural flyaround tour while on the outside plaza
    if (exteriorTourActive && currentScene === 'outside') {
      const t = state.clock.elapsedTime * 0.28;
      _desiredTarget.set(0, 4.6, 8.2);
      _desiredPos.set(Math.sin(t) * 19.5, 5.6 + Math.sin(t * 2) * 0.6, 17.5 + Math.cos(t) * 11.5);
      camera.position.lerp(_desiredPos, 0.035);
      _smoothTarget.lerp(_desiredTarget, 0.05);
      camera.lookAt(_smoothTarget);
      return;
    }

    let snapNow = false;
    if (prevScreenModeRef.current !== 'experience') {
      prevScreenModeRef.current = 'experience';
      snapNow = true;
      pitchRef.current = 0.15;
      cameraYawRef.current = 0;
    }
    if (store.teleportPose && store.teleportPose.nonce !== lastTeleportNonceRef.current) {
      lastTeleportNonceRef.current = store.teleportPose.nonce;
      snapNow = true;
    }

    // Subtle yaw hint on scene jumps while preserving manual orbit freedom
    if (currentScene !== lastSceneRef.current) {
      lastSceneRef.current = currentScene;
      if (currentScene === 'meeting') {
        cameraYawRef.current = 0.65;
        pitchRef.current = 0.18;
      } else if (currentScene === 'workstations') {
        cameraYawRef.current = -0.65;
        pitchRef.current = 0.18;
      } else if (currentScene === 'outside') {
        cameraYawRef.current = 0;
        pitchRef.current = 0.15;
      } else if (currentScene === 'lab') {
        cameraYawRef.current = 0.35;
        pitchRef.current = 0.16;
      } else {
        cameraYawRef.current = 0;
        pitchRef.current = 0.16;
      }
    }

    const p = customerPoseRef.current.position;
    const dist = currentDialogue ? Math.min(cameraConfig.distance, 4.0) : cameraConfig.distance;
    const height = cameraConfig.height;
    const smoothness = Math.min(1, cameraConfig.smoothness * (Math.min(delta, 0.05) * 60));

    // Focus point at character shoulder/head height
    _desiredTarget.set(p.x, p.y + 1.38, p.z);

    // Offset slightly toward speaker/architect/escort during active dialogue for cinematic framing
    if (currentDialogue?.id?.startsWith('security')) {
      _desiredTarget.set((p.x - 1.85) * 0.5, 1.38, (p.z + 5.75) * 0.5);
    } else if (currentDialogue?.id === 'lab_arrival') {
      _desiredTarget.set((p.x - 1.55) * 0.45, 1.42, (p.z - 14.3) * 0.5);
    } else if (currentDialogue && window.__sentientEscortPose?.current?.position) {
      const ep = window.__sentientEscortPose.current.position;
      if (Math.hypot(ep.x - p.x, ep.z - p.z) < 7.5) {
        _desiredTarget.set((p.x + ep.x) * 0.5, 1.38, (p.z + ep.z) * 0.5);
      }
    }

    const yaw = cameraYawRef.current;
    const pitch = pitchRef.current;
    const horizDist = Math.cos(pitch) * dist;
    let camX = _desiredTarget.x + Math.sin(yaw) * horizDist;
    let camZ = _desiredTarget.z + Math.cos(yaw) * horizDist;
    let camY = _desiredTarget.y + Math.sin(pitch) * dist * 0.55 + (height - 2.0) * 0.6;

    // Wall-clip prevention inside building interior (z < 9.8)
    const insideBuilding = p.z < 9.8;
    if (insideBuilding) {
      camX = Math.max(-17.1, Math.min(17.1, camX));
      camZ = Math.max(-21.0, Math.min(9.4, camZ));
      camY = Math.max(0.95, Math.min(4.15, camY));

      // Keep camera from clipping behind Reception Logo Feature Wall (either side)
      if (p.z > -7.2 && camZ < -6.9 && Math.abs(camX) < 4.5) {
        camZ = -6.9;
      } else if (p.z <= -7.6 && camZ > -7.95 && Math.abs(camX) < 4.5) {
        camZ = -7.95;
      }
      // Keep camera inside Meeting Room when customer is inside Meeting Room
      if (p.x < -6.8 && p.z < -8.8 && p.z > -18.2) {
        camX = Math.max(-15.8, Math.min(-7.1, camX));
        camZ = Math.max(-17.8, Math.min(-9.2, camZ));
        camY = Math.min(3.5, camY);
      }
      // Keep camera inside Engineering Workstations Wing when customer is inside Workstations
      if (p.x > 6.8 && p.z < -8.6 && p.z > -18.2) {
        camX = Math.max(7.1, Math.min(15.8, camX));
        camZ = Math.max(-17.8, Math.min(-9.2, camZ));
        camY = Math.min(3.5, camY);
      }
    } else {
      // Outside plaza: prevent camera from dipping below ground or inside exterior wall wings
      camY = Math.max(0.9, Math.min(18.0, camY));
      if (camZ < 10.6 && Math.abs(camX) > 2.2) {
        camZ = 10.6;
      }
    }

    _desiredPos.set(camX, camY, camZ);
    const bigJump = _desiredPos.distanceTo(camera.position) > 12.0;
    if (snapNow || bigJump) {
      camera.position.copy(_desiredPos);
      _smoothTarget.copy(_desiredTarget);
    } else {
      camera.position.lerp(_desiredPos, smoothness);
      _smoothTarget.lerp(_desiredTarget, Math.min(1, smoothness * 1.4));
    }
    camera.lookAt(_smoothTarget);
  });

  return null;
}
