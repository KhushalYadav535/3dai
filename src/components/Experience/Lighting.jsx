import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment, useEnvironment } from '@react-three/drei';
import * as THREE from 'three';
import { ASSETS_MANIFEST } from '../../assets/assetsManifest';
import { useExperienceStore } from '../../store/experienceStore';

const SKY_VERT = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunGlowColor;
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;
  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.58));
    float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
    col += uSunGlowColor * pow(sunAmt, 6.0) * 0.55;
    col += vec3(1.0, 0.88, 0.72) * pow(sunAmt, 90.0) * 0.9;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function Lighting() {
  const isMobile = useExperienceStore((s) => s.isMobile);
  const atmosphereMode = useExperienceStore((s) => s.atmosphereMode);
  const aiLabMode = useExperienceStore((s) => s.aiLabMode);
  const gl = useThree((s) => s.gl);
  const shadowRes = isMobile ? 512 : 1024;
  const isTwilight = atmosphereMode === 'twilight';

  // Load single compact twilight HDR cubemap cleanly without synchronous dual-PMREM stalls
  const twilightEnv = useEnvironment({ files: ASSETS_MANIFEST.env.corporateTwilight });

  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color('#0f1c3f') },
      uHorizonColor: { value: new THREE.Color('#4c3b6e') },
      uSunGlowColor: { value: new THREE.Color('#f59e6c') },
      uSunDir: { value: new THREE.Vector3(-0.6, 0.25, -0.7) },
    }),
    []
  );

  useEffect(() => {
    skyUniforms.uTopColor.value.set(isTwilight ? '#0f1c3f' : '#588cd4');
    skyUniforms.uHorizonColor.value.set(isTwilight ? '#4c3b6e' : '#dce8f8');
    skyUniforms.uSunGlowColor.value.set(isTwilight ? '#f59e6c' : '#fff4db');
    skyUniforms.uSunDir.value.set(
      isTwilight ? -0.6 : 0.45,
      isTwilight ? 0.25 : 0.62,
      isTwilight ? -0.7 : 0.64
    );
    gl.toneMappingExposure = isTwilight ? 0.85 : 0.76;
  }, [isTwilight, skyUniforms, gl]);

  const labAccentColor =
    aiLabMode === 'vision' ? '#38BDF8' : aiLabMode === 'telemetry' ? '#10B981' : '#7C3AED';

  return (
    <>
      <color attach="background" args={[isTwilight ? '#172347' : '#dbe6f4']} />
      <fog attach="fog" args={[isTwilight ? '#232c52' : '#dbe6f4', 42, 115]} />

      {/* Procedural GLSL Sky Dome */}
      <mesh scale={[110, 110, 110]} frustumCulled={false}>
        <sphereGeometry args={[1, 32, 20]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={SKY_VERT}
          fragmentShader={SKY_FRAG}
        />
      </mesh>

      <Environment
        map={twilightEnv}
        background={false}
        environmentIntensity={isTwilight ? 0.56 : 0.45}
      />

      <hemisphereLight
        args={[
          isTwilight ? '#9fb4ef' : '#dce8fa',
          isTwilight ? '#1e253d' : '#647084',
          isTwilight ? 0.48 : 0.44,
        ]}
      />

      <directionalLight
        position={isTwilight ? [-20, 18, 20] : [18, 28, 22]}
        intensity={isTwilight ? 1.15 : 1.18}
        color={isTwilight ? '#ffd8b0' : '#fffaf0'}
        castShadow
        shadow-mapSize-width={shadowRes}
        shadow-mapSize-height={shadowRes}
        shadow-camera-near={2}
        shadow-camera-far={90}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-bias={-0.0004}
      />

      {/* Exterior entrance canopy & violet atrium architectural glow */}
      <pointLight position={[0, 4.1, 12.2]} intensity={isTwilight ? 1.4 : 0.75} distance={14} decay={2} color="#ede9fe" />
      <pointLight position={[-11, 2.5, 9.2]} intensity={isTwilight ? 1.5 : 0.7} distance={13} decay={2} color="#8b5cf6" />
      <pointLight position={[11, 2.5, 9.2]} intensity={isTwilight ? 1.35 : 0.7} distance={13} decay={2} color="#7c3aed" />

      {/* Interior balanced architectural atrium illumination (calibrated to prevent floor blow-out) */}
      <pointLight position={[0, 4.0, 4.5]} intensity={isTwilight ? 0.95 : 0.72} distance={14} decay={2} color="#eef2ff" />
      <pointLight position={[0, 4.0, -4.5]} intensity={isTwilight ? 1.05 : 0.78} distance={15} decay={2} color="#fff3e0" />
      <pointLight position={[-11.5, 3.6, -13.5]} intensity={isTwilight ? 0.95 : 0.72} distance={13} decay={2} color="#f1f5f9" />
      <pointLight position={[11.5, 3.6, -13.5]} intensity={isTwilight ? 0.92 : 0.72} distance={13} decay={2} color="#eef2ff" />

      {/* Sentient Digital AI Innovation Lab dynamic core light */}
      <pointLight position={[0, 2.8, -15.5]} intensity={2.1} distance={11} decay={2} color={labAccentColor} />
    </>
  );
}
