import { useEffect, useRef } from 'react';
import { useExperienceStore } from '../../store/experienceStore';
import { useAudio } from '../../hooks/useAudio';

const MINIMAP_ZONES = [
  { id: 'outside', label: 'Plaza', x: 0, z: 20 },
  { id: 'security', label: 'Security', x: 0, z: 5.5 },
  { id: 'reception', label: 'Reception', x: 0, z: -4.2 },
  { id: 'meeting', label: 'Meeting', x: -11.5, z: -13.5 },
  { id: 'workstations', label: 'Engineering Wing', x: 11.5, z: -13.5 },
  { id: 'lab', label: 'AI Lab', x: 0, z: -15.5 },
];

// Map world coords x=[-18..18], z=[-22..26] into SVG viewBox 0..120 x 0..144
function toMapXY(wx, wz) {
  const x = ((wx + 18) / 36) * 120;
  const y = ((wz + 22) / 48) * 144;
  return [Math.max(4, Math.min(116, x)), Math.max(4, Math.min(140, y))];
}

export function CampusMinimap() {
  const showMinimap = useExperienceStore((s) => s.showMinimap);
  const currentScene = useExperienceStore((s) => s.currentScene);
  const isMobile = useExperienceStore((s) => s.isMobile);
  const jumpToScene = useExperienceStore((s) => s.jumpToScene);
  const { playClip } = useAudio();
  const dotRef = useRef(null);

  useEffect(() => {
    if (!showMinimap || isMobile) return undefined;
    const timer = setInterval(() => {
      const pose = window.__sentientCustomerPose?.current;
      if (!pose || !dotRef.current) return;
      const [mx, my] = toMapXY(pose.position.x, pose.position.z);
      dotRef.current.setAttribute('cx', mx.toFixed(1));
      dotRef.current.setAttribute('cy', my.toFixed(1));
    }, 100);
    return () => clearInterval(timer);
  }, [showMinimap, isMobile]);

  if (!showMinimap || isMobile) return null;

  return (
    <div className="campus-minimap" aria-label="Interactive Campus Floorplan">
      <div className="minimap-header">
        <span>Campus Map</span>
        <span className="minimap-live-dot">LIVE</span>
      </div>
      <svg viewBox="0 0 120 144" className="minimap-svg">
        {/* Plaza */}
        <rect x="6" y="96" width="108" height="44" rx="4" fill="rgba(255,255,255,0.04)" />
        {/* Building interior footprint */}
        <rect x="6" y="4" width="108" height="92" rx="4" fill="rgba(124,58,237,0.10)" stroke="rgba(167,139,250,0.38)" strokeWidth="1" />
        {/* Meeting Room */}
        <rect x="10" y="14" width="32" height="32" rx="2" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />
        {/* AI Lab */}
        <circle cx="60" cy="24" r="10" fill="rgba(124,58,237,0.22)" stroke="#A78BFA" strokeWidth="0.8" />
        {/* Workstations */}
        <rect x="78" y="16" width="30" height="28" rx="2" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />
        {/* Reception */}
        <rect x="44" y="50" width="32" height="8" rx="2" fill="rgba(255,255,255,0.22)" />
        {/* Security Gate line */}
        <line x1="20" y1="78" x2="100" y2="78" stroke="rgba(167,139,250,0.45)" strokeWidth="1" strokeDasharray="3 2" />

        {/* Clickable Zone Pins */}
        {MINIMAP_ZONES.map((z) => {
          const [zx, zy] = toMapXY(z.x, z.z);
          const active = currentScene === z.id;
          return (
            <g
              key={z.id}
              className="minimap-pin"
              onClick={() => {
                playClip('uiClick');
                jumpToScene(z.id);
              }}
            >
              <circle
                cx={zx}
                cy={zy}
                r={active ? 4.5 : 3.2}
                fill={active ? '#7C3AED' : 'rgba(255,255,255,0.45)'}
                stroke="#fff"
                strokeWidth="0.8"
              />
              <title>Quick Jump to {z.label}</title>
            </g>
          );
        })}

        {/* Live Customer Position Dot */}
        <circle ref={dotRef} cx="60" cy="129" r="4.2" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.4" />
      </svg>
    </div>
  );
}
