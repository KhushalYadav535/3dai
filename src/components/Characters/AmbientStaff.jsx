import { useEffect, useMemo, useRef, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useCharacterAnimationController } from './CharacterAnimations';

function StaffMember({ modelUrl, position, rotationY, primaryClip = 'Sitting', alternateClip = null, intervalMs = 6500 }) {
  const groupRef = useRef();
  const { scene, animations } = useGLTF(modelUrl);
  const [clipName, setClipName] = useState(primaryClip);

  useEffect(() => {
    if (!alternateClip) return undefined;
    const timer = setInterval(() => {
      setClipName((prev) => (prev === primaryClip ? alternateClip : primaryClip));
    }, intervalMs);
    return () => clearInterval(timer);
  }, [primaryClip, alternateClip, intervalMs]);

  const cloned = useMemo(() => {
    const c = cloneSkinned(scene);
    c.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);

  useCharacterAnimationController(groupRef, animations, clipName);

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]}>
      <primitive object={cloned} />
    </group>
  );
}

export function AmbientStaff() {
  return (
    <group name="AmbientEngineeringStaff">
      {/* Workstation pod seats inside Product Engineering Wing */}
      <StaffMember
        modelUrl={ASSETS_MANIFEST.models.receptionist.url}
        position={[10.45, 0.02, -14.68]}
        rotationY={0}
        primaryClip="Sitting"
      />
      <StaffMember
        modelUrl={ASSETS_MANIFEST.models.customer.url}
        position={[12.55, 0.02, -12.32]}
        rotationY={Math.PI}
        primaryClip="Sitting"
      />

      {/* Engineering Lead reviewing live Product Showcase screen */}
      <StaffMember
        modelUrl={ASSETS_MANIFEST.models.customer.url}
        position={[10.2, 0.02, -11.35]}
        rotationY={-0.35}
        primaryClip="Idle"
        alternateClip="HandGestures"
        intervalMs={7200}
      />
    </group>
  );
}
