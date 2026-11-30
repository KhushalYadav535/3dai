import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';
import { Employee } from '../Characters/Employee';
import { AmbientStaff } from '../Characters/AmbientStaff';
import { AIHoloCore } from './AIHoloCore';

function WallClock({ position = [6.3, 2.9, -7.22] }) {
  const hourRef = useRef();
  const minuteRef = useRef();
  const secondRef = useRef();

  useFrame(() => {
    const now = new Date();
    const s = now.getSeconds() + now.getMilliseconds() * 0.001;
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    if (secondRef.current) secondRef.current.rotation.z = -(s / 60) * Math.PI * 2;
    if (minuteRef.current) minuteRef.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hourRef.current) hourRef.current.rotation.z = -(h / 12) * Math.PI * 2;
  });

  return (
    <group position={position} name="ArchitecturalWallClock">
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.05, 32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.028]}>
        <circleGeometry args={[0.37, 32]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      <group ref={hourRef} position={[0, 0, 0.036]}>
        <mesh position={[0, 0.10, 0]}>
          <boxGeometry args={[0.024, 0.20, 0.01]} />
          <meshStandardMaterial color="#101B3B" />
        </mesh>
      </group>
      <group ref={minuteRef} position={[0, 0, 0.042]}>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[0.016, 0.28, 0.01]} />
          <meshStandardMaterial color="#101B3B" />
        </mesh>
      </group>
      <group ref={secondRef} position={[0, 0, 0.048]}>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.008, 0.30, 0.008]} />
          <meshStandardMaterial color="#7C3AED" emissive="#7C3AED" emissiveIntensity={0.6} />
        </mesh>
      </group>
    </group>
  );
}

export function ReceptionScene({
  customerPoseRef,
  onInteractReception,
  onInteractMeeting,
  onInteractWorkstations,
  onInteractLab,
}) {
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

  const { meetingScreenMat, swayPlants } = useMemo(() => {
    let targetMat = null;
    const plants = [];
    const prep = (root) => {
      root.traverse((obj) => {
        if (obj.isMesh) {
          const isGlass = obj.material?.transparent || obj.name.toLowerCase().includes('glass');
          obj.castShadow = !isGlass;
          obj.receiveShadow = true;
        }
        if (
          obj.name === 'LobbyPlantL' ||
          obj.name === 'LobbyPlantR' ||
          obj.name === 'LoungePlant'
        ) {
          plants.push(obj);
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
    return { meetingScreenMat: targetMat, swayPlants: plants };
  }, [receptionScene, furnitureScene, meetingScene, workstationsScene, aiLabScene]);

  useFrame((state) => {
    if (useExperienceStore.getState().isPaused) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < swayPlants.length; i++) {
      swayPlants[i].rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.018;
    }
  });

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
      {/* Reception Desk, Logo Wall, Espresso Bar & Waiting Lounge */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onInteractReception?.();
        }}
      >
        <primitive object={receptionScene} />
      </group>

      {/* Live Ticking Architectural Wall Clock */}
      <WallClock />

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

      {/* Enclosed Product Engineering Workstations Wing */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onInteractWorkstations?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <primitive object={workstationsScene} />
      </group>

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

      {/* Dr. Amara Chen — Principal AI Architect stationed in AI Innovation Lab */}
      <Employee
        role="architect"
        position={[-1.65, 0, -14.15]}
        baseRotationY={0.42}
        customerPoseRef={customerPoseRef}
        onInteract={onInteractLab}
      />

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
