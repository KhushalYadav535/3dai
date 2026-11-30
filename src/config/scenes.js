export const SCENE_ORDER = ['outside', 'security', 'reception', 'meeting', 'workstations', 'lab'];

export const SCENES = {
  outside: {
    id: 'outside',
    label: 'Outside HQ',
    subtitle: 'Sentient Digital Campus Plaza',
    spawnPosition: [0, 0, 21.0],
    spawnRotation: Math.PI,
    cameraOffset: { distance: 6.2, height: 2.3, yaw: 0, pitch: 0.14 },
    scrollProgress: 0.0,
  },
  security: {
    id: 'security',
    label: 'Security Checkpoint',
    subtitle: 'Visitor Check-In & Access Gate',
    spawnPosition: [0, 0, 6.8],
    spawnRotation: Math.PI,
    cameraOffset: { distance: 4.5, height: 2.3, yaw: 0, pitch: 0.16 },
    scrollProgress: 0.2,
  },
  reception: {
    id: 'reception',
    label: 'Reception Lobby',
    subtitle: 'Welcome & Business Consultation',
    spawnPosition: [0, 0, -1.6],
    spawnRotation: Math.PI,
    cameraOffset: { distance: 4.8, height: 2.4, yaw: 0, pitch: 0.16 },
    scrollProgress: 0.4,
  },
  meeting: {
    id: 'meeting',
    label: 'Meeting Room',
    subtitle: 'Executive Strategy & Architecture Suite',
    spawnPosition: [-8.4, 0, -12.6],
    spawnRotation: Math.PI / 2,
    cameraOffset: { distance: 4.8, height: 2.5, yaw: 0.65, pitch: 0.18 },
    scrollProgress: 0.6,
  },
  workstations: {
    id: 'workstations',
    label: 'Engineering Wing',
    subtitle: 'Product Engineering & Software Demos',
    spawnPosition: [8.4, 0, -12.6],
    spawnRotation: -Math.PI / 2,
    cameraOffset: { distance: 4.8, height: 2.5, yaw: -0.65, pitch: 0.18 },
    scrollProgress: 0.8,
  },
  lab: {
    id: 'lab',
    label: 'AI Innovation Lab',
    subtitle: 'Neural Systems & Live Hologram',
    spawnPosition: [0, 0, -11.4],
    spawnRotation: Math.PI,
    cameraOffset: { distance: 5.0, height: 2.5, yaw: 0.35, pitch: 0.16 },
    scrollProgress: 1.0,
  },
};

export const WORLD_BOUNDS = {
  minX: -16.8,
  maxX: 16.8,
  minZ: -20.8,
  maxZ: 28.0,
};

// Analytic 2D AABB colliders used by BOTH character movement & A* pathfinding
export const STATIC_COLLIDERS = [
  // Front glass building wings leaving x=[-2.15, 2.15] open for automatic doors
  { id: 'front-wall-left', minX: -18.2, maxX: -2.15, minZ: 9.55, maxZ: 10.45 },
  { id: 'front-wall-right', minX: 2.15, maxX: 18.2, minZ: 9.55, maxZ: 10.45 },
  // Exterior plaza reflecting pool basins
  { id: 'planter-left', minX: -12.5, maxX: -3.9, minZ: 11.3, maxZ: 21.9 },
  { id: 'planter-right', minX: 3.9, maxX: 12.5, minZ: 11.3, maxZ: 21.9 },
  // Security desk & side glass balustrades (leaving x=[-1.15, 1.15] open when gateOpen)
  { id: 'security-desk', minX: -4.6, maxX: -2.0, minZ: 4.6, maxZ: 5.9 },
  { id: 'gate-wing-left', minX: -6.3, maxX: -1.15, minZ: 3.9, maxZ: 4.5 },
  { id: 'gate-wing-right', minX: 1.15, maxX: 6.3, minZ: 3.9, maxZ: 4.5 },
  // Reception desk, logo feature wall, and lobby plants
  { id: 'reception-desk', minX: -2.35, maxX: 2.35, minZ: -4.75, maxZ: -3.65 },
  { id: 'logo-wall', minX: -4.4, maxX: 4.4, minZ: -7.65, maxZ: -7.15 },
  { id: 'lobby-plant-left', minX: -5.1, maxX: -4.5, minZ: -6.9, maxZ: -6.3 },
  { id: 'lobby-plant-right', minX: 4.5, maxX: 5.1, minZ: -6.9, maxZ: -6.3 },
  // Lounge sofa, coffee table, plant & espresso bar
  { id: 'lounge-sofa', minX: 5.8, maxX: 8.6, minZ: -4.0, maxZ: -2.9 },
  { id: 'lounge-coffee', minX: 6.4, maxX: 8.0, minZ: -2.6, maxZ: -1.6 },
  { id: 'lounge-plant', minX: 9.0, maxX: 9.6, minZ: -4.1, maxZ: -3.5 },
  { id: 'espresso-bar', minX: 10.9, maxX: 12.1, minZ: -4.2, maxZ: -1.6 },
  // Meeting room glass perimeter (doorway open on east wall at z=[-14.3, -11.5])
  { id: 'meeting-north', minX: -16.4, maxX: -6.6, minZ: -18.5, maxZ: -18.0 },
  { id: 'meeting-south', minX: -16.4, maxX: -6.6, minZ: -9.0, maxZ: -8.5 },
  { id: 'meeting-west', minX: -16.5, maxX: -16.0, minZ: -18.5, maxZ: -8.5 },
  { id: 'meeting-east-n', minX: -6.9, maxX: -6.5, minZ: -18.5, maxZ: -14.3 },
  { id: 'meeting-east-s', minX: -6.9, maxX: -6.5, minZ: -11.5, maxZ: -8.5 },
  { id: 'conference-table', minX: -13.9, maxX: -9.1, minZ: -14.4, maxZ: -12.6 },
  // Engineering Workstations glass perimeter (doorway open on west wall at z=[-14.3, -11.5])
  { id: 'ws-north', minX: 6.6, maxX: 16.4, minZ: -18.5, maxZ: -18.0 },
  { id: 'ws-south', minX: 6.6, maxX: 16.4, minZ: -9.0, maxZ: -8.5 },
  { id: 'ws-east', minX: 16.0, maxX: 16.5, minZ: -18.5, maxZ: -8.5 },
  { id: 'ws-west-n', minX: 6.5, maxX: 6.9, minZ: -18.5, maxZ: -14.3 },
  { id: 'ws-west-s', minX: 6.5, maxX: 6.9, minZ: -11.5, maxZ: -8.5 },
  { id: 'workstations-pod', minX: 9.1, maxX: 13.9, minZ: -14.6, maxZ: -12.4 },
  // AI Lab portal wings (leaving center doorway x=[-2.2..2.2] open), pedestal & server racks
  { id: 'ai-portal-left', minX: -5.4, maxX: -2.2, minZ: -10.5, maxZ: -10.1 },
  { id: 'ai-portal-right', minX: 2.2, maxX: 5.4, minZ: -10.5, maxZ: -10.1 },
  { id: 'ai-pedestal', minX: -2.4, maxX: 2.4, minZ: -17.9, maxZ: -13.1 },
  { id: 'ai-rack-left', minX: -4.4, maxX: -3.2, minZ: -18.3, maxZ: -17.1 },
  { id: 'ai-rack-right', minX: 3.2, maxX: 4.4, minZ: -18.3, maxZ: -17.1 },
];

export const INTERACTION_ZONES = [
  {
    id: 'entrance',
    title: 'Sentient Digital Main Entrance',
    prompt: 'Enter Sentient Digital HQ',
    position: [0, 1.4, 10.2],
    radius: 3.8,
    scene: 'outside',
  },
  {
    id: 'security_guard',
    title: 'Security Checkpoint Officer',
    prompt: 'Speak with Security Officer Marcus',
    position: [-1.8, 1.3, 5.8],
    radius: 3.4,
    scene: 'security',
  },
  {
    id: 'security_gate',
    title: 'Automated Access Gate',
    prompt: 'Check In at Security Gate',
    position: [0, 1.2, 4.2],
    radius: 2.8,
    scene: 'security',
  },
  {
    id: 'receptionist',
    title: 'Sentient Digital Reception',
    prompt: 'Talk to Concierge Elena',
    position: [0, 1.3, -3.5],
    radius: 3.6,
    scene: 'reception',
  },
  {
    id: 'meeting_room',
    title: 'Executive Meeting Room',
    prompt: 'Meeting Options & Booking',
    position: [-9.8, 1.2, -12.3],
    radius: 3.6,
    scene: 'meeting',
  },
  {
    id: 'workstations',
    title: 'Product Engineering Wing',
    prompt: 'Inspect Product Suite & Systems',
    position: [9.4, 1.2, -12.6],
    radius: 3.6,
    scene: 'workstations',
  },
  {
    id: 'ai_lab',
    title: 'AI Innovation Lab',
    prompt: 'Inspect Neural Core & Compute Lab',
    position: [0, 1.5, -13.0],
    radius: 3.5,
    scene: 'lab',
  },
];
