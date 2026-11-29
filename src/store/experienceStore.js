import { create } from 'zustand';
import { DIALOGUES } from '../config/dialogues';
import { SCENES } from '../config/scenes';

export const useExperienceStore = create((set, get) => ({
  // Screen state
  screenMode: 'menu', // 'menu' | 'experience' | 'website'
  isLoaded: false,
  loadProgress: 0,
  webglError: null,

  // Required Core Global Experience State
  currentScene: 'outside',
  currentDialogue: null,
  activeCharacter: 'customer',
  isPaused: false,
  isTransitioning: false,
  controlsEnabled: true,
  interactionTarget: null,

  // World & Character progression state
  doorOpen: false,
  gateOpen: false,
  guardGreeted: false,
  receptionGreeted: false,
  selectedRequirement: null,
  prototypeCompleted: false,

  // Character Animation & Scripted Path State
  customerAnimation: 'Idle',
  customerSitting: false,
  guardAnimation: 'Idle',
  receptionistAnimation: 'Idle',
  walkQueue: [], // Array of [x, y, z] waypoints for guided progression
  onWalkCompleteAction: null,
  teleportPose: null, // { position: [x,y,z], rotationY: number, nonce: number }

  // Camera & Controls Config
  cameraConfig: {
    distance: 5.0,
    height: 2.5,
    fov: 50,
    smoothness: 0.08,
  },
  cameraOrbitDelta: { yaw: 0, pitch: 0 },
  soundEnabled: true,
  atmosphereMode: 'twilight', // 'twilight' | 'daylight'
  bloomEnabled: true,
  aiLabMode: 'agents', // 'agents' | 'vision' | 'telemetry'
  meetingSlide: 0, // 0 | 1
  showMinimap: true,
  isMobile: typeof window !== 'undefined' ? window.innerWidth <= 900 : false,
  mobileJoystick: { x: 0, y: 0, run: false },

  // Actions
  setIsLoaded: (isLoaded) => set({ isLoaded }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  setWebglError: (webglError) => set({ webglError }),
  setIsMobile: (isMobile) => set({ isMobile }),
  setMobileJoystick: (mobileJoystick) => set({ mobileJoystick }),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  setAtmosphereMode: (atmosphereMode) => set({ atmosphereMode }),
  toggleAtmosphere: () =>
    set((s) => ({ atmosphereMode: s.atmosphereMode === 'twilight' ? 'daylight' : 'twilight' })),
  setBloomEnabled: (bloomEnabled) => set({ bloomEnabled }),
  setAiLabMode: (aiLabMode) => set({ aiLabMode }),
  toggleMeetingSlide: () => set((s) => ({ meetingSlide: s.meetingSlide === 0 ? 1 : 0 })),
  toggleMinimap: () => set((s) => ({ showMinimap: !s.showMinimap })),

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
      controlsEnabled: !isPaused && !get().currentDialogue && get().screenMode === 'experience',
    }),

  togglePause: () => {
    const { isPaused, screenMode } = get();
    if (screenMode !== 'experience') return;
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
  setDoorOpen: (doorOpen) => set({ doorOpen }),
  setGateOpen: (gateOpen) => set({ gateOpen }),
  setGuardGreeted: (guardGreeted) => set({ guardGreeted }),
  setReceptionGreeted: (receptionGreeted) => set({ receptionGreeted }),

  openDialogue: (dialogueId) => {
    const dlg = typeof dialogueId === 'string' ? DIALOGUES[dialogueId] : dialogueId;
    if (!dlg) return;
    set({
      currentDialogue: dlg,
      controlsEnabled: false,
      mobileJoystick: { x: 0, y: 0, run: false },
    });
    if (dialogueId?.startsWith('security')) {
      set({ guardAnimation: 'Talking' });
    } else if (dialogueId?.startsWith('reception') || dialogueId?.startsWith('response_')) {
      set({ receptionistAnimation: 'Talking' });
    }
  },

  closeDialogue: () =>
    set({
      currentDialogue: null,
      controlsEnabled: !get().isPaused && get().screenMode === 'experience',
      guardAnimation: 'Idle',
      receptionistAnimation: 'Idle',
    }),

  setWalkPath: (waypoints, onCompleteAction = null) =>
    set({
      walkQueue: waypoints,
      onWalkCompleteAction: onCompleteAction,
      customerSitting: false,
    }),

  clearWalkPath: () => set({ walkQueue: [], onWalkCompleteAction: null }),

  advanceWalkWaypoint: () => {
    const { walkQueue, onWalkCompleteAction } = get();
    if (walkQueue.length <= 1) {
      set({ walkQueue: [], onWalkCompleteAction: null });
      if (onCompleteAction) get().handleAction(onCompleteAction);
    } else {
      set({ walkQueue: walkQueue.slice(1) });
    }
  },

  jumpToScene: (sceneId) => {
    const cfg = SCENES[sceneId];
    if (!cfg) return;
    const unlockGate = ['reception', 'meeting', 'lab'].includes(sceneId);
    const unlockDoor = ['security', 'reception', 'meeting', 'lab'].includes(sceneId);
    set({
      currentScene: sceneId,
      currentDialogue: null,
      isPaused: false,
      controlsEnabled: true,
      customerSitting: false,
      customerAnimation: 'Idle',
      walkQueue: [],
      onWalkCompleteAction: null,
      doorOpen: unlockDoor,
      gateOpen: unlockGate,
      teleportPose: {
        position: [...cfg.spawnPosition],
        rotationY: cfg.spawnRotation,
        nonce: Date.now() + Math.random(),
      },
    });
  },

  enterOfficeFromOutside: () => {
    set({
      screenMode: 'experience',
      currentScene: 'outside',
      doorOpen: true,
      isPaused: false,
      controlsEnabled: true,
      customerSitting: false,
    });
    get().setWalkPath(
      [
        [0, 0, 12.2],
        [0, 0, 9.5],
        [0, 0, 6.6],
      ],
      'ARRIVE_AT_SECURITY'
    );
  },

  handleDialogueOption: (option) => {
    if (!option) return;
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

      case 'WALK_TO_RECEPTION':
        get().closeDialogue();
        set({ gateOpen: true, currentScene: 'security' });
        get().setWalkPath(
          [
            [0, 0, 4.8],
            [0, 0, 2.0],
            [0, 0, -1.9],
          ],
          'ARRIVE_AT_RECEPTION'
        );
        break;

      case 'ARRIVE_AT_RECEPTION':
        set({
          currentScene: 'reception',
          receptionGreeted: true,
          receptionistAnimation: 'Greeting',
        });
        get().openDialogue('reception_greeting');
        break;

      case 'PROCEED_TO_MEETING':
        get().closeDialogue();
        set({ gateOpen: true, doorOpen: true, prototypeCompleted: true });
        get().setWalkPath(
          [
            [-4.6, 0, -3.2],
            [-5.6, 0, -12.8],
            [-9.0, 0, -12.8],
          ],
          'ARRIVE_AT_MEETING'
        );
        break;

      case 'ARRIVE_AT_MEETING':
        set({ currentScene: 'meeting', customerAnimation: 'Idle' });
        get().openDialogue('meeting_arrival');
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

      case 'PROCEED_TO_LAB':
        get().closeDialogue();
        set({ gateOpen: true, doorOpen: true, prototypeCompleted: true });
        get().setWalkPath(
          [
            [4.9, 0, -3.5],
            [5.2, 0, -10.8],
            [0.0, 0, -11.4],
          ],
          'ARRIVE_AT_LAB'
        );
        break;

      case 'ARRIVE_AT_LAB':
        set({ currentScene: 'lab', customerAnimation: 'Idle' });
        get().openDialogue('lab_arrival');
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
    set({
      screenMode: 'experience',
      currentScene: 'outside',
      currentDialogue: null,
      isPaused: false,
      isTransitioning: false,
      controlsEnabled: true,
      interactionTarget: null,
      doorOpen: false,
      gateOpen: false,
      guardGreeted: false,
      receptionGreeted: false,
      selectedRequirement: null,
      prototypeCompleted: false,
      customerAnimation: 'Idle',
      customerSitting: false,
      guardAnimation: 'Idle',
      receptionistAnimation: 'Idle',
      walkQueue: [],
      onWalkCompleteAction: null,
      teleportPose: {
        position: [...start.spawnPosition],
        rotationY: start.spawnRotation,
        nonce: Date.now() + Math.random(),
      },
    });
  },
}));

if (typeof window !== 'undefined') {
  window.__sentientStore = useExperienceStore;
}
