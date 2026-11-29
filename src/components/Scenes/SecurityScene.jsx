import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import gsap from 'gsap';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';
import { animateSecurityGateLeaves } from '../../animations/transitions';
import { useAudio } from '../../hooks/useAudio';
import { Employee } from '../Characters/Employee';

export function SecurityScene({ customerPoseRef, onInteractSecurity }) {
  const { scene: checkpointScene } = useGLTF(ASSETS_MANIFEST.models.securityCheckpoint.url);
  const gateOpen = useExperienceStore((s) => s.gateOpen);
  const { playClip } = useAudio();
  const prevGateRef = useRef(false);

  const gateNodes = useMemo(() => {
    let left = null;
    let right = null;
    let passCard = null;
    const ledMaterials = [];
    checkpointScene.traverse((obj) => {
      if (obj.name === 'GateLeafLeft') left = obj;
      if (obj.name === 'GateLeafRight') right = obj;
      if (obj.name === 'VisitorPassCard') passCard = obj;
      if (obj.name.startsWith('TurnstileLED') && obj.material) {
        ledMaterials.push(obj.material);
      }
      if (obj.isMesh) {
        const isGlass = obj.material?.transparent || obj.name.toLowerCase().includes('glass');
        obj.castShadow = !isGlass;
        obj.receiveShadow = true;
      }
    });
    return { left, right, passCard, ledMaterials };
  }, [checkpointScene]);

  useEffect(() => {
    animateSecurityGateLeaves(gateNodes.left, gateNodes.right, gateOpen);
    if (gateNodes.passCard) {
      gsap.to(gateNodes.passCard.position, {
        z: gateOpen ? 0.42 : 0.22,
        duration: 0.7,
        ease: 'back.out(1.4)',
      });
    }
    for (const m of gateNodes.ledMaterials) {
      if (gateOpen) {
        m.color.set('#10B981');
        m.emissive.set('#059669');
      } else {
        m.color.set('#7C3AED');
        m.emissive.set('#6D28D9');
      }
    }
    if (gateOpen !== prevGateRef.current) {
      prevGateRef.current = gateOpen;
      if (gateOpen) playClip('gateOpen');
    }
  }, [gateOpen, gateNodes, playClip]);

  return (
    <group name="SecurityCheckpointScene">
      <group
        onClick={(e) => {
          e.stopPropagation();
          onInteractSecurity?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <primitive object={checkpointScene} />
      </group>

      <Employee
        role="guard"
        position={[-1.85, 0, 5.75]}
        baseRotationY={0.42}
        customerPoseRef={customerPoseRef}
        onInteract={onInteractSecurity}
      />
    </group>
  );
}

useGLTF.preload(ASSETS_MANIFEST.models.securityCheckpoint.url);
