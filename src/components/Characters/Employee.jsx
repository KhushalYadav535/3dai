import { useMemo, useRef } from 'react';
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
    const dlg = useExperienceStore.getState().currentDialogue;
    if (dlg) {
      setAnimState('Talking');
    } else {
      setAnimState('Idle');
    }
  });

  const posVec = useMemo(() => new THREE.Vector3(...position), [position]);

  useFrame((_, delta) => {
    if (!groupRef.current || !customerPoseRef?.current) return;
    const isPaused = useExperienceStore.getState().isPaused;
    if (isPaused) return;

    const cPos = customerPoseRef.current.position;
    const dx = cPos.x - posVec.x;
    const dz = cPos.z - posVec.z;
    const dist = Math.hypot(dx, dz);

    // Smoothly turn toward approaching customer when within 6m
    let targetYaw = baseRotationY;
    if (dist < 6.0 && dist > 0.3) {
      targetYaw = Math.atan2(dx, dz);
    }
    const diff = shortestAngleDiff(groupRef.current.rotation.y, targetYaw);
    groupRef.current.rotation.y += diff * Math.min(1, delta * 4.0);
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
