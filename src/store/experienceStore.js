import { create } from 'zustand';
import { DIALOGUES } from '../config/dialogues';
import { SCENES } from '../config/scenes';
import { findNavPath } from '../utils/pathfinding';

export const useExperienceStore = create((set, get) => ({
  // Screen & asset loading state
  screenMode: 'menu', // 'menu' | 'experience' | 'website'
  isLoaded: false,
  loadProgress: 0,
  webglError: null,

  // Global Experience State
  currentScene: 'outside',
  currentDialogue: null,
  activeCharacter: 'customer',
  isPaused: false,
  isTransitioning: false,
  controlsEnabled: true,
  interactionTarget: null,

  // World & progression state
  doorOpen: false,
  gateOpen: false,
  guardGreeted: false,
  receptionGreeted: false,
  visitPurpose: null,
  selectedRequirement: null,
  prototypeCompleted: false,
  exteriorTourActive: false,
  guidedTourActive: false,
  narrationLine: null,
  bookingOpen: false,
  bookingSubmitted: null,

  // Customer, Escort (Elena) & AI Architect (Dr. Amara Chen) State
  customerAnimation: 'Idle',
  customerSitting: false,
  guardAnimation: 'Idle',
  receptionistAnimation: 'Idle',
  architectAnimation: 'Idle',
  walkQueue: [],
  onWalkCompleteAction: null,
  teleportPose: null,

  escortActive: false,
  escortQueue: [],
  escortTeleport: { position: [0.45, 0, -5.05], rotationY: 0, nonce: 1 },

  // Camera, Audio, Voice & Atmosphere Settings
  cameraConfig: {
    distance: 5.0,
    height: 2.5,
    fov: 50,
    smoothness: 0.08,
  },
  soundEnabled: true,
  voiceEnabled: true,
  atmosphereMode: 'twilight', // 'twilight' | 'daylight'
  bloomEnabled: true,
  aiLabMode: 'agents', // 'agents' | 'vision' | 'telemetry'
  meetingSlide: 0, // 0 | 1
  showMinimap: true,
  forceTouchControls: false,
  isMobile:
    typeof window !== 'undefined'
      ? window.innerWidth <= 960 || window.matchMedia?.('(pointer: coarse)')?.matches || navigator.maxTouchPoints > 0
      : false,
  mobileJoystick: { x: 0, y: 0, run: false },

  // Setters
  setIsLoaded: (isLoaded) => set({ isLoaded }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  setWebglError: (webglError) => set({ webglError }),
  setIsMobile: (isMobile) => set({ isMobile }),
  setForceTouchControls: (forceTouchControls) => set({ forceTouchControls }),
  setMobileJoystick: (mobileJoystick) => set({ mobileJoystick }),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  toggleVoice: () => set((s) => ({ voiceEnabled: !s.voiceEnabled })),
  setAtmosphereMode: (atmosphereMode) => set({ atmosphereMode }),
  toggleAtmosphere: () =>
    set((s) => ({ atmosphereMode: s.atmosphereMode === 'twilight' ? 'daylight' : 'twilight' })),
  setBloomEnabled: (bloomEnabled) => set({ bloomEnabled }),
  setAiLabMode: (aiLabMode) => set({ aiLabMode }),
  toggleMeetingSlide: () => set((s) => ({ meetingSlide: s.meetingSlide === 0 ? 1 : 0 })),
  toggleMinimap: () => set((s) => ({ showMinimap: !s.showMinimap })),
  setExteriorTourActive: (exteriorTourActive) => set({ exteriorTourActive }),
  openBooking: () =>
    set({
      bookingOpen: true,
      currentDialogue: null,
      controlsEnabled: false,
    }),
  closeBooking: () =>
    set({
      bookingOpen: false,
      controlsEnabled: !get().isPaused && !get().currentDialogue && get().screenMode === 'experience',
    }),
  submitBooking: (data) => set({ bookingSubmitted: data }),

  setCameraDistance: (distance) =>
    set((s) => ({ cameraConfig: { ...s.cameraConfig, distance: Math.max(2.6, Math.min(9.5, distance)) } })),
  setCameraHeight: (height) =>
    set((s) => ({ cameraConfig: { ...s.cameraConfig, height: Math.max(1.4, Math.min(4.8, height)) } })),

  setScreenMode: (screenMode) =>
    set({
      screenMode,
      isPaused: false,
      controlsEnabled: screenMode === 'experience',
    }),

  setPaused: (isPaused) =>
    set({
      isPaused,
      controlsEnabled: !isPaused && !get().currentDialogue && !get().bookingOpen && get().screenMode === 'experience',
    }),

  togglePause: () => {
    const { isPaused, screenMode, bookingOpen } = get();
    if (screenMode !== 'experience') return;
    if (bookingOpen) {
      get().closeBooking();
      return;
    }
    get().setPaused(!isPaused);
  },

  setCurrentScene: (sceneId) => {
    if (!SCENES[sceneId]) return;
    set({ currentScene: sceneId });
  },

  setIsTransitioning: (isTransitioning) => set({ isTransitioning }),
  setInteractionTarget: (interactionTarget) => set({ interactionTarget }),
  setCustomerAnimation: (customerAnimation) => set({ customerAnimation }),
  setGuardAnimation: (guardAnimation) => set({ guardAnimation }),
  setReceptionistAnimation: (receptionistAnimation) => set({ receptionistAnimation }),
  setArchitectAnimation: (architectAnimation) => set({ architectAnimation }),
  setNarrationLine: (narrationLine) => set({ narrationLine }),
  setDoorOpen: (doorOpen) => set({ doorOpen }),
  setGateOpen: (gateOpen) => set({ gateOpen }),
  setGuardGreeted: (guardGreeted) => set({ guardGreeted }),
  setReceptionGreeted: (receptionGreeted) => set({ receptionGreeted }),

  openDialogue: (dialogueId) => {
    const dlg = typeof dialogueId === 'string' ? DIALOGUES[dialogueId] : dialogueId;
    if (!dlg) return;
    set({
      currentDialogue: dlg,
      narrationLine: null,
      exteriorTourActive: false,
      controlsEnabled: false,
      mobileJoystick: { x: 0, y: 0, run: false },
    });
    if (dialogueId?.startsWith('security')) {
      set({ guardAnimation: 'Talking' });
    } else if (dialogueId === 'lab_arrival') {
      set({ architectAnimation: 'Talking' });
    } else {
      set({ receptionistAnimation: 'Talking' });
    }
  },

  closeDialogue: () =>
    set({
      currentDialogue: null,
      controlsEnabled: !get().isPaused && !get().bookingOpen && get().screenMode === 'experience',
      guardAnimation: 'Idle',
      receptionistAnimation: 'Idle',
      architectAnimation: 'Idle',
    }),

  setWalkPath: (waypoints, onCompleteAction = null) =>
    set({
      walkQueue: waypoints,
      onWalkCompleteAction: onCompleteAction,
      customerSitting: false,
      exteriorTourActive: false,
    }),

  clearWalkPath: () => set({ walkQueue: [], onWalkCompleteAction: null, escortQueue: [], escortActive: false }),

  advanceWalkWaypoint: () => {
    const { walkQueue, onWalkCompleteAction } = get();
    if (walkQueue.length <= 1) {
      set({ walkQueue: [], onWalkCompleteAction: null });
      if (onWalkCompleteAction) get().handleAction(onWalkCompleteAction);
    } else {
      set({ walkQueue: walkQueue.slice(1) });
    }
  },

  advanceEscortWaypoint: () => {
    const { escortQueue } = get();
    if (escortQueue.length <= 1) {
      set({ escortQueue: [], escortActive: false, receptionistAnimation: 'Greeting' });
    } else {
      set({ escortQueue: escortQueue.slice(1) });
    }
  },

  _navigateGuided: (customerGoal, escortGoal, onCompleteAction) => {
    const curPose = typeof window !== 'undefined' ? window.__sentientCustomerPose?.current?.position : null;
    const startXZ = curPose ? [curPose.x, 0, curPose.z] : [0, 0, -1.9];
    const escortRef = typeof window !== 'undefined' ? window.__sentientEscortPose?.current?.position : null;
    const escortStart = escortRef ? [escortRef.x, 0, escortRef.z] : [0.45, 0, -5.05];

    // Match left vs right lobby corridor side so Elena & visitor walk together inside camera frame
    const useWestCorridor = customerGoal[0] < -4.0;
    let customerPath = [];
    if (startXZ[2] > -7.0 && Math.abs(startXZ[0]) < 3.2) {
      const lobbyCorner = useWestCorridor ? [-3.2, 0, -3.4] : [3.2, 0, -3.4];
      customerPath = [...findNavPath(startXZ, lobbyCorner), ...findNavPath(lobbyCorner, customerGoal)];
    } else {
      customerPath = findNavPath(startXZ, customerGoal);
    }

    let escortPath = [];
    if (escortStart[2] < -4.0 && escortStart[2] > -6.6 && Math.abs(escortStart[0]) < 2.4) {
      const sideX = useWestCorridor ? -2.85 : 2.85;
      const sideExit = [sideX, 0, -5.0];
      const frontExit = [sideX, 0, -3.1];
      escortPath = [sideExit, frontExit, ...findNavPath(frontExit, escortGoal)];
    } else {
      escortPath = findNavPath(escortStart, escortGoal);
    }

    set({
      doorOpen: true,
      gateOpen: true,
      walkQueue: customerPath,
      onWalkCompleteAction: onCompleteAction,
      customerSitting: false,
      exteriorTourActive: false,
      escortActive: true,
      escortQueue: escortPath,
    });
  },

  navigateToZone: (sceneId) => {
    const state = get();
    if (!SCENES[sceneId]) return;
    if (state.gateOpen && sceneId !== 'outside' && sceneId !== 'security') {
      if (sceneId === 'reception') {
        state.handleAction('WALK_TO_RECEPTION');
        return;
      }
      if (sceneId === 'meeting') {
        state.handleAction('PROCEED_TO_MEETING');
        return;
      }
      if (sceneId === 'workstations') {
        state.handleAction('PROCEED_TO_WORKSTATIONS');
        return;
      }
      if (sceneId === 'lab') {
        state.handleAction('PROCEED_TO_LAB');
        return;
      }
    }
    state.jumpToScene(sceneId);
  },

  jumpToScene: (sceneId) => {
    const cfg = SCENES[sceneId];
    if (!cfg) return;
    const unlockGate = ['reception', 'meeting', 'workstations', 'lab'].includes(sceneId);
    const unlockDoor = ['security', 'reception', 'meeting', 'workstations', 'lab'].includes(sceneId);

    // Position Elena cleanly inside the target room if jumping past reception
    let escortPos = [0.85, 0, -3.1];
    let escortRot = 0;
    if (sceneId === 'outside' || sceneId === 'security') {
      escortPos = [0.45, 0, -5.05];
      escortRot = 0;
    } else if (sceneId === 'meeting') {
      escortPos = [-7.8, 0, -11.8];
      escortRot = -Math.PI / 4;
    } else if (sceneId === 'workstations') {
      escortPos = [7.8, 0, -11.8];
      escortRot = Math.PI / 4;
    } else if (sceneId === 'lab') {
      escortPos = [1.4, 0, -11.8];
      escortRot = -0.35;
    }

    set({
      screenMode: 'experience',
      currentScene: sceneId,
      currentDialogue: null,
      narrationLine: null,
      bookingOpen: false,
      exteriorTourActive: false,
      isPaused: false,
      controlsEnabled: true,
      customerSitting: false,
      customerAnimation: 'Idle',
      receptionistAnimation: 'Idle',
      guardAnimation: 'Idle',
      architectAnimation: 'Idle',
      walkQueue: [],
      onWalkCompleteAction: null,
      escortActive: false,
      escortQueue: [],
      doorOpen: unlockDoor,
      gateOpen: unlockGate,
      teleportPose: {
        position: [...cfg.spawnPosition],
        rotationY: cfg.spawnRotation,
        nonce: Date.now() + Math.random(),
      },
      escortTeleport: {
        position: escortPos,
        rotationY: escortRot,
        nonce: Date.now() + Math.random(),
      },
    });
  },

  enterOfficeFromOutside: (resetFresh = false, asGuidedTour = false) => {
    if (resetFresh || get().screenMode !== 'experience') {
      get().restartExperience();
    }
    const guidedNow = asGuidedTour || get().guidedTourActive;
    const curPose = typeof window !== 'undefined' ? window.__sentientCustomerPose?.current?.position : null;
    const startXZ = resetFresh || !curPose ? [0, 0, 21.0] : [curPose.x, 0, curPose.z];
    const path = findNavPath(startXZ, [0, 0, 6.6]);
    set({
      screenMode: 'experience',
      currentScene: 'outside',
      doorOpen: true,
      isPaused: false,
      controlsEnabled: true,
      customerSitting: false,
      exteriorTourActive: false,
      guidedTourActive: guidedNow,
      narrationLine: guidedNow
        ? {
          id: `narration_enter_${Date.now()}`,
          speaker: 'Elena Rostova',
          text: 'Welcome to Sentient Digital Headquarters. Please walk inside our glass lobby to check in with Security Officer Marcus Vance.',
        }
        : null,
    });
    get().setWalkPath(path, 'ARRIVE_AT_SECURITY');
  },

  startGuidedTour: () => {
    get().enterOfficeFromOutside(true, true);
  },

  exitToMainMenu: () => {
    const start = SCENES.outside;
    if (typeof window !== 'undefined' && window.__sentientCustomerPose?.current) {
      window.__sentientCustomerPose.current.position.set(...start.spawnPosition);
      window.__sentientCustomerPose.current.rotationY = start.spawnRotation;
    }
    set({
      screenMode: 'menu',
      currentScene: 'outside',
      currentDialogue: null,
      narrationLine: null,
      bookingOpen: false,
      bookingSubmitted: null,
      exteriorTourActive: false,
      guidedTourActive: false,
      isPaused: false,
      isTransitioning: false,
      controlsEnabled: false,
      interactionTarget: null,
      doorOpen: false,
      gateOpen: false,
      guardGreeted: false,
      receptionGreeted: false,
      visitPurpose: null,
      selectedRequirement: null,
      prototypeCompleted: false,
      customerAnimation: 'Idle',
      customerSitting: false,
      guardAnimation: 'Idle',
      receptionistAnimation: 'Idle',
      architectAnimation: 'Idle',
      walkQueue: [],
      onWalkCompleteAction: null,
      escortActive: false,
      escortQueue: [],
      teleportPose: {
        position: [...start.spawnPosition],
        rotationY: start.spawnRotation,
        nonce: Date.now() + Math.random(),
      },
      escortTeleport: {
        position: [0.45, 0, -5.05],
        rotationY: 0,
        nonce: Date.now() + Math.random(),
      },
    });
  },

  handleDialogueOption: (option) => {
    if (!option) return;
    if (option.visitPurpose) {
      set({ visitPurpose: option.visitPurpose });
    }
    if (option.requirement) {
      set({ selectedRequirement: option.requirement, prototypeCompleted: true });
    }
    if (option.action) {
      get().handleAction(option.action);
    }
    if (option.nextDialogue) {
      get().openDialogue(option.nextDialogue);
    } else if (!option.action || option.action === 'CLOSE_DIALOGUE') {
      get().closeDialogue();
    }
  },

  handleAction: (action) => {
    switch (action) {
      case 'ARRIVE_AT_SECURITY':
        set({
          currentScene: 'security',
          guardGreeted: true,
          guardAnimation: 'Greeting',
        });
        get().openDialogue('security_greeting');
        break;

      case 'OPEN_SECURITY_GATE':
        set({
          gateOpen: true,
          guardAnimation: 'Salute',
        });
        break;

      case 'WALK_TO_RECEPTION': {
        get().closeDialogue();
        const curPose = typeof window !== 'undefined' ? window.__sentientCustomerPose?.current?.position : null;
        const startXZ = curPose ? [curPose.x, 0, curPose.z] : [0, 0, 6.4];
        const escortRef = typeof window !== 'undefined' ? window.__sentientEscortPose?.current?.position : null;
        const escortStart = escortRef ? [escortRef.x, 0, escortRef.z] : [0.45, 0, -5.05];
        const welcomeSpot = [0.95, 0, -2.95];
        const escortWelcomePath =
          escortStart[2] < -4.0 && escortStart[2] > -6.6 && Math.abs(escortStart[0]) < 2.4
            ? [[2.85, 0, -5.0], [2.85, 0, -3.15], welcomeSpot]
            : findNavPath(escortStart, welcomeSpot);
        set({
          gateOpen: true,
          doorOpen: true,
          currentScene: 'security',
          escortActive: true,
          escortQueue: escortWelcomePath,
          narrationLine: {
            id: `narration_rec_${Date.now()}`,
            speaker: 'Elena Rostova',
            text: 'Gate unlocked! Come on through — I am stepping out in front of Reception to meet you.',
          },
        });
        get().setWalkPath(findNavPath(startXZ, [0, 0, -1.9]), 'ARRIVE_AT_RECEPTION');
        break;
      }

      case 'ARRIVE_AT_RECEPTION':
        set({
          currentScene: 'reception',
          receptionGreeted: true,
          receptionistAnimation: 'Greeting',
          narrationLine: null,
        });
        get().openDialogue('reception_greeting');
        break;

      case 'PROCEED_TO_MEETING':
        get().closeDialogue();
        set({
          prototypeCompleted: true,
          narrationLine: {
            id: `narration_meet_${Date.now()}`,
            speaker: 'Elena Rostova',
            text: 'Follow me right along the west corridor into our Executive Meeting Suite.',
          },
        });
        get()._navigateGuided([-8.6, 0, -12.6], [-7.8, 0, -11.6], 'ARRIVE_AT_MEETING');
        break;

      case 'ARRIVE_AT_MEETING':
        set({ currentScene: 'meeting', customerAnimation: 'Idle', narrationLine: null });
        get().openDialogue('meeting_arrival');
        break;

      case 'PROCEED_TO_WORKSTATIONS':
        get().closeDialogue();
        set({
          prototypeCompleted: true,
          narrationLine: {
            id: `narration_ws_${Date.now()}`,
            speaker: 'Elena Rostova',
            text: 'This way down the east corridor to our Product Engineering Wing featuring CoreBank and SentientCore AI.',
          },
        });
        get()._navigateGuided([8.6, 0, -12.6], [7.8, 0, -11.6], 'ARRIVE_AT_WORKSTATIONS');
        break;

      case 'ARRIVE_AT_WORKSTATIONS':
        set({ currentScene: 'workstations', customerAnimation: 'Idle', narrationLine: null });
        get().openDialogue('workstations_arrival');
        break;

      case 'PROCEED_TO_LAB':
        get().closeDialogue();
        set({
          prototypeCompleted: true,
          narrationLine: {
            id: `narration_lab_${Date.now()}`,
            speaker: 'Elena Rostova',
            text: 'Follow me into the AI Innovation Lab to meet Dr. Amara Chen and inspect our live holographic neural core.',
          },
        });
        get()._navigateGuided([0.0, 0, -11.4], [1.45, 0, -12.0], 'ARRIVE_AT_LAB');
        break;

      case 'ARRIVE_AT_LAB':
        set({
          currentScene: 'lab',
          customerAnimation: 'Idle',
          architectAnimation: 'Greeting',
          receptionistAnimation: 'Idle',
          narrationLine: null,
        });
        get().openDialogue('lab_arrival');
        break;

      case 'SIT_MEETING_CHAIR':
        get().closeDialogue();
        set({
          currentScene: 'meeting',
          customerSitting: true,
          customerAnimation: 'Sitting',
          teleportPose: {
            position: [-10.25, 0.02, -12.38],
            rotationY: Math.PI,
            nonce: Date.now() + Math.random(),
          },
        });
        break;

      case 'SIT_AND_BOOK':
        get().closeDialogue();
        set({
          currentScene: 'meeting',
          customerSitting: true,
          customerAnimation: 'Sitting',
          teleportPose: {
            position: [-10.25, 0.02, -12.38],
            rotationY: Math.PI,
            nonce: Date.now() + Math.random(),
          },
          bookingOpen: true,
          controlsEnabled: false,
        });
        break;

      case 'OPEN_BOOKING':
        get().openBooking();
        break;

      case 'CLOSE_DIALOGUE':
        get().closeDialogue();
        break;

      default:
        break;
    }
  },

  restartExperience: () => {
    const start = SCENES.outside;
    if (typeof window !== 'undefined' && window.__sentientCustomerPose?.current) {
      window.__sentientCustomerPose.current.position.set(...start.spawnPosition);
      window.__sentientCustomerPose.current.rotationY = start.spawnRotation;
    }
    set({
      screenMode: 'experience',
      currentScene: 'outside',
      currentDialogue: null,
      narrationLine: null,
      bookingOpen: false,
      bookingSubmitted: null,
      exteriorTourActive: false,
      guidedTourActive: false,
      isPaused: false,
      isTransitioning: false,
      controlsEnabled: true,
      interactionTarget: null,
      doorOpen: false,
      gateOpen: false,
      guardGreeted: false,
      receptionGreeted: false,
      visitPurpose: null,
      selectedRequirement: null,
      prototypeCompleted: false,
      customerAnimation: 'Idle',
      customerSitting: false,
      guardAnimation: 'Idle',
      receptionistAnimation: 'Idle',
      architectAnimation: 'Idle',
      walkQueue: [],
      onWalkCompleteAction: null,
      escortActive: false,
      escortQueue: [],
      teleportPose: {
        position: [...start.spawnPosition],
        rotationY: start.spawnRotation,
        nonce: Date.now() + Math.random(),
      },
      escortTeleport: {
        position: [0.45, 0, -5.05],
        rotationY: 0,
        nonce: Date.now() + Math.random(),
      },
    });
  },
}));

if (typeof window !== 'undefined') {
  window.__sentientStore = useExperienceStore;
}
