import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';
import { useCharacterAnimationController } from './CharacterAnimations';

export function Customer({ poseRef }) {
  const groupRef = useRef();
  const { scene, animations } = useGLTF(ASSETS_MANIFEST.models.customer.url);
  const customerAnimation = useExperienceStore((s) => s.customerAnimation);
  const setCustomerAnimation = useExperienceStore((s) => s.setCustomerAnimation);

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

  useEffect(() => {
    if (groupRef.current && poseRef?.current) {
      groupRef.current.position.copy(poseRef.current.position);
      groupRef.current.rotation.y = poseRef.current.rotationY;
    }
  }, [poseRef]);

  useCharacterAnimationController(groupRef, animations, customerAnimation, () => {
    if (!poseRef.current.isMoving) {
      setCustomerAnimation('Idle');
    }
  });

  useFrame(() => {
    if (!groupRef.current || !poseRef?.current) return;
    groupRef.current.position.copy(poseRef.current.position);
    groupRef.current.rotation.y = poseRef.current.rotationY;
  });

  return (
    <group ref={groupRef} name="CustomerCharacter">
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload(ASSETS_MANIFEST.models.customer.url);
