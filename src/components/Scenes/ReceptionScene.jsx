import { useEffect, useMemo } from 'react';
import { useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';
import { Employee } from '../Characters/Employee';
import { AmbientStaff } from '../Characters/AmbientStaff';
import { AIHoloCore } from './AIHoloCore';

export function ReceptionScene({ customerPoseRef, onInteractReception, onInteractMeeting, onInteractLab }) {
  const { scene: receptionScene } = useGLTF(ASSETS_MANIFEST.models.receptionArea.url);
  const { scene: furnitureScene } = useGLTF(ASSETS_MANIFEST.models.officeFurniture.url);
  const { scene: meetingScene } = useGLTF(ASSETS_MANIFEST.models.meetingRoom.url);
  const { scene: workstationsScene } = useGLTF(ASSETS_MANIFEST.models.workstations.url);
  const { scene: aiLabScene } = useGLTF(ASSETS_MANIFEST.models.aiInnovationLab.url);

  const meetingSlide = useExperienceStore((s) => s.meetingSlide);
  const [dashTex, roadmapTex] = useTexture([
    ASSETS_MANIFEST.textures.meetingDashboard,
    ASSETS_MANIFEST.textures.meetingRoadmap,
  ]);

  const meetingScreenMat = useMemo(() => {
    let targetMat = null;
    const prep = (root) => {
      root.traverse((obj) => {
        if (obj.isMesh) {
          const isGlass = obj.material?.transparent || obj.name.toLowerCase().includes('glass');
          obj.castShadow = !isGlass;
          obj.receiveShadow = true;
        }
      });
    };
    prep(receptionScene);
    prep(furnitureScene);
    prep(meetingScene);
    prep(workstationsScene);
    prep(aiLabScene);

    meetingScene.traverse((obj) => {
      if (obj.name === 'PresentationScreen' && obj.isMesh) {
        targetMat = obj.material;
      }
    });
    return targetMat;
  }, [receptionScene, furnitureScene, meetingScene, workstationsScene, aiLabScene]);

  useEffect(() => {
    if (!meetingScreenMat) return;
    const tex = meetingSlide === 1 ? roadmapTex : dashTex;
    if (tex) {
      tex.flipY = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      meetingScreenMat.map = tex;
      meetingScreenMat.emissiveMap = tex;
      meetingScreenMat.needsUpdate = true;
    }
  }, [meetingSlide, meetingScreenMat, dashTex, roadmapTex]);

  return (
    <group name="ReceptionAndOfficeInterior">
      {/* Reception Desk, Logo Wall & Waiting Lounge */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onInteractReception?.();
        }}
      >
        <primitive object={receptionScene} />
      </group>

      {/* Modular Executive Desk & Office Furniture set placed in Consultation Alcove */}
      <group position={[-11.4, 0, -2.2]} rotation={[0, Math.PI / 2, 0]}>
        <primitive object={furnitureScene} />
      </group>

      {/* Glass-walled Executive Meeting Room */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onInteractMeeting?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <primitive object={meetingScene} />
      </group>

      {/* Engineering Workstations Bay */}
      <primitive object={workstationsScene} />

      {/* AI Innovation Lab */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onInteractLab?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <primitive object={aiLabScene} />
        <AIHoloCore />
      </group>

      {/* Ambient Staff Seated at Workstations */}
      <AmbientStaff />

      {/* Receptionist / Client Concierge */}
      <Employee
        role="receptionist"
        position={[0.45, 0, -5.05]}
        baseRotationY={0}
        customerPoseRef={customerPoseRef}
        onInteract={onInteractReception}
      />
    </group>
  );
}

useGLTF.preload(ASSETS_MANIFEST.models.receptionArea.url);
useGLTF.preload(ASSETS_MANIFEST.models.officeFurniture.url);
useGLTF.preload(ASSETS_MANIFEST.models.meetingRoom.url);
useGLTF.preload(ASSETS_MANIFEST.models.workstations.url);
useGLTF.preload(ASSETS_MANIFEST.models.aiInnovationLab.url);
