export const ASSETS_MANIFEST = {
  models: {
    officeBuilding: {
      url: '/assets/models/office-building.glb',
      name: 'Sentient Digital 5-Storey Glass Office Building',
      source: 'Original procedural PBR GLB built for Sentient Digital',
      status: 'verified',
    },
    mainEntrance: {
      url: '/assets/models/main-entrance.glb',
      name: 'Automatic Sliding Glass Main Entrance',
      source: 'Original procedural PBR GLB with animated DoorLeft/DoorRight nodes',
      status: 'verified',
    },
    securityCheckpoint: {
      url: '/assets/models/security-checkpoint.glb',
      name: 'Security Checkpoint Desk, Scanner Arch & Sliding Glass Gate',
      source: 'Original procedural PBR GLB with animated GateLeafLeft/GateLeafRight nodes',
      status: 'verified',
    },
    receptionArea: {
      url: '/assets/models/reception-area.glb',
      name: 'Reception Desk, Logo Feature Wall & Waiting Lounge',
      source: 'Original procedural PBR GLB with embedded Sentient Digital branding',
      status: 'verified',
    },
    officeFurniture: {
      url: '/assets/models/office-furniture.glb',
      name: 'Modern Office Desk, Ergonomic Chair & Computer Set',
      source: 'Original procedural PBR GLB',
      status: 'verified',
    },
    meetingRoom: {
      url: '/assets/models/meeting-room.glb',
      name: 'Executive Glass Meeting Room, Conference Table & 8 Chairs',
      source: 'Original procedural PBR GLB',
      status: 'verified',
    },
    workstations: {
      url: '/assets/models/workstations.glb',
      name: '4-Seat Engineering Workstation Pod',
      source: 'Original procedural PBR GLB',
      status: 'verified',
    },
    aiInnovationLab: {
      url: '/assets/models/ai-innovation-lab.glb',
      name: 'AI Innovation Lab Stage, Holographic Neural Core & Server Racks',
      source: 'Original procedural PBR GLB with animated HoloCore nodes',
      status: 'verified',
    },
    customer: {
      url: '/assets/models/customer.glb',
      name: 'Customer Business Visitor Character (Rigged + 10 Clips)',
      source: 'Mesh2Motion / PSX-Characters CC0 1.0 (psx-05) + CC0 human animation clips',
      status: 'verified',
    },
    securityGuard: {
      url: '/assets/models/security-guard.glb',
      name: 'Security Guard Character (Rigged + 10 Clips)',
      source: 'Mesh2Motion / PSX-Characters CC0 1.0 (psx-18-police) + CC0 human animation clips',
      status: 'verified',
    },
    receptionist: {
      url: '/assets/models/receptionist.glb',
      name: 'Concierge Elena Rostova (Rigged + 10 Clips)',
      source: 'Mesh2Motion / PSX-Characters CC0 1.0 + Sentient Digital Royal Violet Blazer',
      status: 'verified',
    },
    aiArchitect: {
      url: '/assets/models/ai-architect.glb',
      name: 'Dr. Amara Chen Principal AI Architect (Rigged + 10 Clips)',
      source: 'Mesh2Motion / PSX-Characters CC0 1.0 + AI Lab Architect White Coat',
      status: 'verified',
    },
  },
  env: {
    corporateDaylight: '/assets/env/corporate_daylight.hdr',
    corporateTwilight: '/assets/env/corporate_twilight.hdr',
  },
  textures: {
    meetingDashboard: '/assets/textures/screen_ai_dashboard.png',
    meetingRoadmap: '/assets/textures/screen_meeting_roadmap.png',
  },
  images: {
    logo: '/assets/images/sentient-logo.svg',
    logoLight: '/assets/images/sentient-logo-light.svg',
    logoPng: '/assets/images/sentient-logo.png',
    mark: '/assets/images/sentient-mark.svg',
    heroBackdrop: '/assets/images/ui-hero-backdrop.png',
    aiIllustration: '/assets/images/ui-ai-innovation.png',
  },
  audio: {
    ambient: '/assets/audio/ambient-office.wav',
    gateOpen: '/assets/audio/gate-open.wav',
    doorWhoosh: '/assets/audio/door-whoosh.wav',
    uiClick: '/assets/audio/ui-click.wav',
  },
};

export const CHARACTER_ANIMATIONS = [
  'Idle',
  'Walking',
  'Running',
  'Greeting',
  'Talking',
  'Turning',
  'TurnRight',
  'Sitting',
  'HandGestures',
  'Salute',
];
