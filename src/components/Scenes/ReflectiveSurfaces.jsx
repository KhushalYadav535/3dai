import { MeshReflectorMaterial } from '@react-three/drei';
import { useExperienceStore } from '../../store/experienceStore';

export function ReflectiveSurfaces() {
  const isMobile = useExperienceStore((s) => s.isMobile);
  const currentScene = useExperienceStore((s) => s.currentScene);
  const atmosphereMode = useExperienceStore((s) => s.atmosphereMode);

  if (isMobile) return null;

  const isOutside = currentScene === 'outside';
  const poolColor = atmosphereMode === 'twilight' ? '#0b1836' : '#1b3b6f';

  return (
    <group name="PlanarReflectiveSurfaces">
      {/* Twin Exterior Reflecting Water Pools (active when outside) */}
      {isOutside ? (
        <>
          <mesh position={[-8.2, 0.218, 16.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[8.0, 10.0]} />
            <MeshReflectorMaterial
              blur={[240, 60]}
              resolution={256}
              mixBlur={0.85}
              mixStrength={1.65}
              roughness={0.18}
              depthScale={0.5}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color={poolColor}
              metalness={0.82}
              mirror={0.65}
            />
          </mesh>
          <mesh position={[8.2, 0.218, 16.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[8.0, 10.0]} />
            <MeshReflectorMaterial
              blur={[240, 60]}
              resolution={256}
              mixBlur={0.85}
              mixStrength={1.65}
              roughness={0.18}
              depthScale={0.5}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color={poolColor}
              metalness={0.82}
              mirror={0.65}
            />
          </mesh>
        </>
      ) : (
        /* Subtle mirror polish clearcoat over interior Carrara stone lobby floor */
        <mesh position={[0, 0.016, -6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[34, 30]} />
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={256}
            mixBlur={1.0}
            mixStrength={0.42}
            roughness={0.45}
            color="#d8e0ef"
            metalness={0.25}
            mirror={0.28}
            transparent
            opacity={0.34}
          />
        </mesh>
      )}
    </group>
  );
}
