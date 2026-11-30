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
  role = 'guard', // 'guard' | 'receptionist'
  position = [0, 0, 0],
  baseRotationY = 0,
  customerPoseRef,
  onInteract,
}) {
  const groupRef = useRef();
  const isGuard = role === 'guard';
  const modelUrl = isGuard
    ? ASSETS_MANIFEST.models.securityGuard.url
    : ASSETS_MANIFEST.models.receptionist.url;

  const { scene, animations } = useGLTF(modelUrl);
  const animState = useExperienceStore((s) =>
    isGuard ? s.guardAnimation : s.receptionistAnimation
  );
  const setAnimState = useExperienceStore((s) =>
    isGuard ? s.setGuardAnimation : s.setReceptionistAnimation
  );
  const escortTeleport = useExperienceStore((s) => s.escortTeleport);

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
    if (!isGuard && store.escortActive && store.escortQueue.length > 0) {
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
    if (isGuard) return undefined;
    window.__sentientEscortPose = escortPoseRef;
    return () => {
      delete window.__sentientEscortPose;
    };
  }, [isGuard]);

  useEffect(() => {
    if (isGuard || !escortTeleport || !groupRef.current) return;
    if (escortTeleport.nonce !== lastTeleportNonceRef.current) {
      lastTeleportNonceRef.current = escortTeleport.nonce;
      groupRef.current.position.set(...escortTeleport.position);
      groupRef.current.rotation.y = escortTeleport.rotationY ?? 0;
      escortPoseRef.current.position.set(...escortTeleport.position);
      escortPoseRef.current.rotationY = escortTeleport.rotationY ?? 0;
    }
  }, [isGuard, escortTeleport]);

  useFrame((_, delta) => {
    if (!groupRef.current || !customerPoseRef?.current) return;
    const state = useExperienceStore.getState();
    if (state.isPaused) return;

    const dt = Math.min(delta, 0.14);

    // Real AI-Guided Escort Walking Logic for Elena Rostova (Receptionist)
    if (!isGuard && state.escortActive && state.escortQueue.length > 0) {
      const target = state.escortQueue[0];
      const curPos = groupRef.current.position;
      const dx = target[0] - curPos.x;
      const dz = target[2] - curPos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.25) {
        state.advanceEscortWaypoint();
        return;
      }

      const speed = 3.65;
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

    if (!isGuard && state.receptionistAnimation === 'Walking' && state.escortQueue.length === 0) {
      state.setReceptionistAnimation('Idle');
    }

    // Idle / Dialogue Tracking: turn toward approaching customer
    const curPos = groupRef.current.position;
    const cPos = customerPoseRef.current.position;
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

    if (!isGuard) {
      escortPoseRef.current.position.copy(curPos);
      escortPoseRef.current.rotationY = groupRef.current.rotation.y;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, baseRotationY, 0]}
      name={isGuard ? 'SecurityGuardCharacter' : 'ReceptionistCharacter'}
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
