import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useExperienceStore } from '../../store/experienceStore';

const FLOOR_CHEVRON_PATHS = {
  toEntrance: [
    [0, 0.032, 18.0],
    [0, 0.032, 15.5],
    [0, 0.032, 13.0],
    [0, 0.032, 10.6],
  ],
  toReception: [
    [0, 0.032, 3.2],
    [0, 0.032, 1.2],
    [0, 0.032, -0.8],
    [0, 0.032, -2.5],
  ],
  toWings: [
    [-2.8, 0.032, -3.5],
    [-4.8, 0.032, -6.5],
    [-5.4, 0.032, -10.5],
    [3.5, 0.032, -5.5],
    [5.0, 0.032, -9.5],
    [1.8, 0.032, -11.4],
  ],
};

const ZONE_PINS = [
  { id: 'security_guard', label: 'Security Check-In', position: [-1.85, 2.25, 5.75], scene: 'security' },
  { id: 'receptionist', label: 'Reception Concierge', position: [0.45, 2.25, -5.05], scene: 'reception' },
  { id: 'meeting_room', label: 'Meeting Suite', position: [-10.8, 2.55, -13.5], scene: 'meeting' },
  { id: 'workstations', label: 'Engineering Wing', position: [10.8, 2.55, -13.5], scene: 'workstations' },
  { id: 'ai_lab', label: 'AI Innovation Lab', position: [0, 3.15, -15.5], scene: 'lab' },
];

export function WayfindingAndLabels({ onPinClick }) {
  const screenMode = useExperienceStore((s) => s.screenMode);
  const currentScene = useExperienceStore((s) => s.currentScene);
  const gateOpen = useExperienceStore((s) => s.gateOpen);
  const receptionGreeted = useExperienceStore((s) => s.receptionGreeted);
  const currentDialogue = useExperienceStore((s) => s.currentDialogue);
  const isPaused = useExperienceStore((s) => s.isPaused);
  const isMobile = useExperienceStore((s) => s.isMobile);
  const chevronsRef = useRef();

  useFrame((state) => {
    if (!chevronsRef.current || isPaused) return;
    const t = state.clock.elapsedTime;
    chevronsRef.current.children.forEach((mesh, idx) => {
      const wave = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.4 - idx * 0.9));
      if (mesh.material) mesh.material.opacity = wave;
    });
  });

  if (screenMode !== 'experience') return null;

  let activeNodes = FLOOR_CHEVRON_PATHS.toEntrance;
  if (currentScene !== 'outside' && gateOpen && !receptionGreeted) {
    activeNodes = FLOOR_CHEVRON_PATHS.toReception;
  } else if (receptionGreeted) {
    activeNodes = FLOOR_CHEVRON_PATHS.toWings;
  }

  return (
    <group name="WayfindingAndLabels">
      {/* Subtle pulsing floor light guides */}
      <group ref={chevronsRef}>
        {activeNodes.map((pos, idx) => (
          <mesh key={idx} position={pos} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.16, 0.26, 24]} />
            <meshBasicMaterial color="#A78BFA" transparent opacity={0.6} />
          </mesh>
        ))}
      </group>

      {/* Clean floating spatial landmarks (only show contextually relevant next zones) */}
      {!currentDialogue && !isPaused && !isMobile &&
        ZONE_PINS.filter((p) => {
          if (p.scene === currentScene) return false;
          if (currentScene === 'outside') return p.scene === 'security';
          if (currentScene === 'security') return p.scene === 'reception';
          return p.scene === 'meeting' || p.scene === 'workstations' || p.scene === 'lab';
        }).map((pin) => (
          <Html
            key={pin.id}
            position={pin.position}
            center
            distanceFactor={15}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              className="spatial-pin-badge"
              onClick={() => onPinClick?.(pin)}
            >
              <span className="spatial-pin-dot" />
              {pin.label}
            </button>
          </Html>
        ))}
    </group>
  );
}
