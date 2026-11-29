import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';
import { animateDoorLeaves } from '../../animations/transitions';
import { useAudio } from '../../hooks/useAudio';

export function OutsideScene({ onEnterClick }) {
  const { scene: buildingScene } = useGLTF(ASSETS_MANIFEST.models.officeBuilding.url);
  const { scene: entranceScene } = useGLTF(ASSETS_MANIFEST.models.mainEntrance.url);

  const doorOpen = useExperienceStore((s) => s.doorOpen);
  const { playClip } = useAudio();
  const prevDoorRef = useRef(false);

  const doorNodes = useMemo(() => {
    buildingScene.traverse((obj) => {
      if (obj.isMesh) {
        const isGlass = obj.material?.transparent || obj.name.toLowerCase().includes('glass');
        obj.castShadow = !isGlass;
        obj.receiveShadow = true;
      }
    });

    let left = null;
    let right = null;
    entranceScene.traverse((obj) => {
      if (obj.name === 'DoorLeft') left = obj;
      if (obj.name === 'DoorRight') right = obj;
      if (obj.isMesh) {
        const isGlass = obj.material?.transparent || obj.name.toLowerCase().includes('glass');
        obj.castShadow = !isGlass;
        obj.receiveShadow = true;
      }
    });
    return { left, right };
  }, [buildingScene, entranceScene]);

  useEffect(() => {
    animateDoorLeaves(doorNodes.left, doorNodes.right, doorOpen);
    if (doorOpen !== prevDoorRef.current) {
      prevDoorRef.current = doorOpen;
      if (doorOpen) playClip('doorWhoosh');
    }
  }, [doorOpen, doorNodes, playClip]);

  return (
    <group name="OutsideOfficeScene">
      <primitive object={buildingScene} />
      <group
        onClick={(e) => {
          e.stopPropagation();
          onEnterClick?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <primitive object={entranceScene} />
      </group>
    </group>
  );
}

useGLTF.preload(ASSETS_MANIFEST.models.officeBuilding.url);
useGLTF.preload(ASSETS_MANIFEST.models.mainEntrance.url);
