import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useExperienceStore } from '../../store/experienceStore';

const HOLO_VERT = `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HOLO_FRAG = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uAccent;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.1);
    float scan = 0.5 + 0.5 * sin(vLocalPos.y * 22.0 - uTime * 3.8);
    vec3 col = mix(uColor, uAccent, fresnel * 0.8 + scan * 0.25);
    float alpha = clamp(0.28 + fresnel * 0.72 + scan * 0.14, 0.0, 0.95);
    gl_FragColor = vec4(col * (1.2 + fresnel * 0.9), alpha);
  }
`;

const MODE_PALETTES = {
  agents: { primary: '#7C3AED', accent: '#C4B5FD', speed: 1.0 },
  vision: { primary: '#0284C7', accent: '#7DD3FC', speed: 1.35 },
  telemetry: { primary: '#059669', accent: '#6EE7B7', speed: 0.85 },
};

export function AIHoloCore() {
  const aiLabMode = useExperienceStore((s) => s.aiLabMode);
  const isPaused = useExperienceStore((s) => s.isPaused);
  const groupRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const latticeRef = useRef();

  const palette = MODE_PALETTES[aiLabMode] || MODE_PALETTES.agents;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(palette.primary) },
      uAccent: { value: new THREE.Color(palette.accent) },
    }),
    []
  );

  // Build neural constellation vertices & connecting filament line geometry
  const { nodePositions, lineGeo } = useMemo(() => {
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    const count = 16;
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const r = 0.54;
      pts.push(new THREE.Vector3(Math.cos(theta) * radius * r, y * r, Math.sin(theta) * radius * r));
    }
    const edgeVerts = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < 0.66) {
          edgeVerts.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(edgeVerts, 3));
    return { nodePositions: pts, lineGeo: geo };
  }, []);

  useFrame((state, delta) => {
    if (isPaused) return;
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    uniforms.uColor.value.lerp(new THREE.Color(palette.primary), 0.08);
    uniforms.uAccent.value.lerp(new THREE.Color(palette.accent), 0.08);

    const sp = palette.speed;
    if (groupRef.current) {
      groupRef.current.position.y = 2.02 + Math.sin(t * 1.7) * 0.09;
      groupRef.current.rotation.y += delta * 0.42 * sp;
    }
    if (latticeRef.current) {
      latticeRef.current.rotation.y -= delta * 0.28 * sp;
      latticeRef.current.rotation.z += delta * 0.16 * sp;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.y -= delta * 0.65 * sp;
      ring1Ref.current.rotation.x += delta * 0.25 * sp;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z += delta * 0.72 * sp;
      ring2Ref.current.rotation.y += delta * 0.35 * sp;
    }
  });

  return (
    <group position={[0, 0, -15.5]} name="AIHoloCoreAssembly">
      <group ref={groupRef} position={[0, 2.02, 0]}>
        {/* GLSL Fresnel Hologram Core */}
        <mesh>
          <icosahedronGeometry args={[0.31, 2]} />
          <shaderMaterial
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            uniforms={uniforms}
            vertexShader={HOLO_VERT}
            fragmentShader={HOLO_FRAG}
          />
        </mesh>

        {/* Neural Constellation Nodes & Filaments */}
        <group ref={latticeRef}>
          <lineSegments geometry={lineGeo}>
            <lineBasicMaterial color={palette.accent} transparent opacity={0.78} />
          </lineSegments>
          {nodePositions.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.026, 10, 10]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive={palette.accent}
                emissiveIntensity={2.2}
                roughness={0.1}
              />
            </mesh>
          ))}
        </group>

        {/* Orbiting Gimbal Rings */}
        <mesh ref={ring1Ref} rotation={[0.55, 0, 0.25]}>
          <torusGeometry args={[0.72, 0.018, 12, 48]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[-0.65, 0.45, 0]}>
          <torusGeometry args={[0.62, 0.014, 12, 48]} />
          <meshStandardMaterial
            color={palette.accent}
            emissive={palette.primary}
            emissiveIntensity={1.6}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Floating Quantum Sparkles around Pedestal */}
      <Sparkles
        count={42}
        scale={[2.2, 1.8, 2.2]}
        position={[0, 2.0, 0]}
        size={2.8}
        speed={0.45}
        color={palette.accent}
      />
    </group>
  );
}
