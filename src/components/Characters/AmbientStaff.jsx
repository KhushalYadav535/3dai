import { useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useCharacterAnimationController } from './CharacterAnimations';

function SeatedEngineer({ modelUrl, position, rotationY, clipName = 'Sitting' }) {
  const groupRef = useRef();
  const { scene, animations } = useGLTF(modelUrl);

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
      {/* Workstation pod seats: WS_Chair1 at [11.5 - 1.05, 0, -13.5 - 1.20] facing +Z, WS_Chair4 at [11.5 + 1.05, 0, -13.5 + 1.20] facing -Z */}
      <SeatedEngineer
        modelUrl={ASSETS_MANIFEST.models.receptionist.url}
        position={[10.45, 0.02, -14.68]}
        rotationY={0}
        clipName="Sitting"
      />
      <SeatedEngineer
        modelUrl={ASSETS_MANIFEST.models.customer.url}
        position={[12.55, 0.02, -12.32]}
        rotationY={Math.PI}
        clipName="Sitting"
      />
    </group>
  );
}
