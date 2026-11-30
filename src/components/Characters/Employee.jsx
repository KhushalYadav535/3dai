import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import * as THREE from 'three';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';
import { useCharacterAnimationController } from './CharacterAnimations';

function shortestAngleDiff(from, to) {
  let diff = (to - from + Math.PI) % (Math.PI * 2);
  if (diff < 0) diff += Math.PI * 2;
  return diff - Math.PI;
}

export function Employee({
  role = 'guard', // 'guard' | 'receptionist' | 'architect'
  position = [0, 0, 0],
  baseRotationY = 0,
  customerPoseRef,
  onInteract,
}) {
  const groupRef = useRef();
  const isGuard = role === 'guard';
  const isReceptionist = role === 'receptionist';
  const isArchitect = role === 'architect';

  const modelUrl = isGuard
    ? ASSETS_MANIFEST.models.securityGuard.url
    : isArchitect
      ? ASSETS_MANIFEST.models.aiArchitect.url
      : ASSETS_MANIFEST.models.receptionist.url;

  const animState = useExperienceStore((s) =>
    isGuard ? s.guardAnimation : isArchitect ? s.architectAnimation : s.receptionistAnimation
  );
  const setAnimState = useExperienceStore((s) =>
    isGuard ? s.setGuardAnimation : isArchitect ? s.setArchitectAnimation : s.setReceptionistAnimation
  );
  const escortTeleport = useExperienceStore((s) => s.escortTeleport);

  const { scene, animations } = useGLTF(modelUrl);

  const clonedScene = useMemo(() => {
    const clone = cloneSkinned(scene);
    clone.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);

  useCharacterAnimationController(groupRef, animations, animState, () => {
    const store = useExperienceStore.getState();
    if (isReceptionist && store.escortActive && store.escortQueue.length > 0) {
      setAnimState('Walking');
    } else if (store.currentDialogue) {
      setAnimState('Talking');
    } else {
      setAnimState('Idle');
    }
  });

  const escortPoseRef = useRef({
    position: new THREE.Vector3(...position),
    rotationY: baseRotationY,
  });
  const lastTeleportNonceRef = useRef(escortTeleport?.nonce ?? 1);

  useEffect(() => {
    if (!isReceptionist) return undefined;
    window.__sentientEscortPose = escortPoseRef;
    return () => {
      delete window.__sentientEscortPose;
    };
  }, [isReceptionist]);

  useEffect(() => {
    if (!isReceptionist || !escortTeleport || !groupRef.current) return;
    if (escortTeleport.nonce !== lastTeleportNonceRef.current) {
      lastTeleportNonceRef.current = escortTeleport.nonce;
      groupRef.current.position.set(...escortTeleport.position);
      groupRef.current.rotation.y = escortTeleport.rotationY ?? 0;
      escortPoseRef.current.position.set(...escortTeleport.position);
      escortPoseRef.current.rotationY = escortTeleport.rotationY ?? 0;
    }
  }, [isReceptionist, escortTeleport]);

  useFrame((_, delta) => {
    if (!groupRef.current || !customerPoseRef?.current) return;
    const state = useExperienceStore.getState();
    if (state.isPaused) return;

    const dt = Math.min(delta, 0.14);
    const curPos = groupRef.current.position;
    const cPos = customerPoseRef.current.position;

    // Distance-paced AI-Guided Escort Walking Logic for Elena Rostova (Receptionist)
    if (isReceptionist && state.escortActive && state.escortQueue.length > 0) {
      const target = state.escortQueue[0];
      const dx = target[0] - curPos.x;
      const dz = target[2] - curPos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.25) {
        state.advanceEscortWaypoint();
        return;
      }

      const distToCustomer = Math.hypot(curPos.x - cPos.x, curPos.z - cPos.z);
      const isShortDeskDetour = curPos.z < -4.2 && curPos.z > -6.2 && Math.abs(curPos.x) < 2.9;
      const cFinal = state.walkQueue[state.walkQueue.length - 1];
      const eFinal = state.escortQueue[state.escortQueue.length - 1];
      const sameDestination =
        cFinal &&
        eFinal &&
        Math.hypot(cFinal[0] - eFinal[0], cFinal[2] - eFinal[2]) < 3.6;

      // Stay visibly in camera frame ahead of customer when walking down corridors together
      if (
        sameDestination &&
        !isShortDeskDetour &&
        state.walkQueue.length > 0 &&
        distToCustomer > 3.2 &&
        Math.hypot(curPos.x - eFinal[0], curPos.z - eFinal[2]) < Math.hypot(cPos.x - cFinal[0], cPos.z - cFinal[2])
      ) {
        const faceYaw = Math.atan2(cPos.x - curPos.x, cPos.z - curPos.z);
        groupRef.current.rotation.y += shortestAngleDiff(groupRef.current.rotation.y, faceYaw) * Math.min(1, dt * 6.0);
        if (state.receptionistAnimation !== 'Greeting' && state.receptionistAnimation !== 'Idle') {
          state.setReceptionistAnimation('Greeting');
        }
        return;
      }

      const speed = isShortDeskDetour ? 3.2 : sameDestination && distToCustomer > 2.2 ? 1.85 : 2.75;
      const step = Math.min(dist, speed * dt);
      curPos.x += (dx / dist) * step;
      curPos.z += (dz / dist) * step;

      const targetYaw = Math.atan2(dx, dz);
      const diff = shortestAngleDiff(groupRef.current.rotation.y, targetYaw);
      groupRef.current.rotation.y += diff * Math.min(1, dt * 8.5);

      escortPoseRef.current.position.copy(curPos);
      escortPoseRef.current.rotationY = groupRef.current.rotation.y;

      if (state.receptionistAnimation !== 'Walking') {
        state.setReceptionistAnimation('Walking');
      }
      return;
    }

    if (isReceptionist && state.receptionistAnimation === 'Walking' && state.escortQueue.length === 0) {
      state.setReceptionistAnimation('Idle');
    }

    // Idle / Dialogue Tracking: turn toward approaching customer
    const dx = cPos.x - curPos.x;
    const dz = cPos.z - curPos.z;
    const dist = Math.hypot(dx, dz);

    const nearDefaultLobby = Math.hypot(curPos.x - position[0], curPos.z - position[2]) < 0.85;
    let targetYaw = nearDefaultLobby ? baseRotationY : groupRef.current.rotation.y;
    const lookRadius = isGuard ? 6.0 : 8.5;
    if (dist < lookRadius && dist > 0.35) {
      targetYaw = Math.atan2(dx, dz);
    }
    const diff = shortestAngleDiff(groupRef.current.rotation.y, targetYaw);
    groupRef.current.rotation.y += diff * Math.min(1, dt * 4.2);

    if (isReceptionist) {
      escortPoseRef.current.position.copy(curPos);
      escortPoseRef.current.rotationY = groupRef.current.rotation.y;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, baseRotationY, 0]}
      name={isGuard ? 'SecurityGuardCharacter' : isArchitect ? 'AIArchitectCharacter' : 'ReceptionistCharacter'}
      onClick={(e) => {
        e.stopPropagation();
        onInteract?.();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload(ASSETS_MANIFEST.models.securityGuard.url);
useGLTF.preload(ASSETS_MANIFEST.models.receptionist.url);
useGLTF.preload(ASSETS_MANIFEST.models.aiArchitect.url);
