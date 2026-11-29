import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useExperienceStore } from '../../store/experienceStore';

export function ReflectiveSurfaces() {
  const atmosphereMode = useExperienceStore((s) => s.atmosphereMode);
  const leftPoolRef = useRef();
  const rightPoolRef = useRef();

  const isTwilight = atmosphereMode === 'twilight';
  const poolColor = isTwilight ? '#0c1b3a' : '#1e4278';

  useFrame((state) => {
    if (useExperienceStore.getState().isPaused) return;
    const t = state.clock.elapsedTime;
    if (leftPoolRef.current) leftPoolRef.current.opacity = 0.88 + Math.sin(t * 1.4) * 0.04;
    if (rightPoolRef.current) rightPoolRef.current.opacity = 0.88 + Math.cos(t * 1.4) * 0.04;
  });

  return (
    <group name="PlanarReflectiveSurfaces">
      {/* Lightweight HDRI-reflective twin plaza reflecting pools (no multi-pass FBO black-screen stalls) */}
      <mesh position={[-8.2, 0.218, 16.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.0, 10.0]} />
        <meshStandardMaterial
          ref={leftPoolRef}
          color={poolColor}
          roughness={0.07}
          metalness={0.9}
          envMapIntensity={1.65}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh position={[8.2, 0.218, 16.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.0, 10.0]} />
        <meshStandardMaterial
          ref={rightPoolRef}
          color={poolColor}
          roughness={0.07}
          metalness={0.9}
          envMapIntensity={1.65}
          transparent
          opacity={0.9}
        />
      </mesh>
    </group>
  );
}
