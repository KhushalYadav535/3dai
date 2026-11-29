# Sentient Digital — Interactive 3D Virtual Office

**Step Inside. Experience Innovation.**

An interactive real-time 3D virtual office experience built for **Sentient Digital** using React, Vite, JavaScript, Three.js, React Three Fiber, Drei, GSAP + ScrollTrigger, Zustand, and plain CSS.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Controls

- **W / A / S / D** or **Arrow Keys**: Move Customer character
- **Shift**: Run
- **Mouse Drag** (or optional Free Look Pointer Lock in Settings): Rotate third-person camera
- **E** or **Click** glowing object/prompt: Interact with Main Entrance, Security Guard, Security Gate, Receptionist, Meeting Room, and AI Innovation Lab
- **Mouse Scroll**: Step between story scenes (`Outside HQ` -> `Security Checkpoint` -> `Reception Lobby` -> `Meeting Room` -> `AI Innovation Lab`)
- **ESC**: Pause / Resume or close active dialogue
- **Mobile & Tablet**: Virtual thumbstick, Run toggle, Touch-drag camera look, and large Tap Interact prompt

## Local Asset Structure (`public/assets/`)

- `public/assets/models/`: 11 verified `.glb` models (`office-building.glb`, `main-entrance.glb`, `security-checkpoint.glb`, `reception-area.glb`, `office-furniture.glb`, `meeting-room.glb`, `workstations.glb`, `ai-innovation-lab.glb`, `customer.glb`, `security-guard.glb`, `receptionist.glb`)
- `public/assets/textures/`: Seamless architectural concrete, normal map, marble lobby, walnut wood, brushed metal, glass facade, fabric, digital dashboard/IDE/security screens, and signage textures
- `public/assets/images/`: Sentient Digital SVG & PNG logos, icons, and brand UI illustrations
- `public/assets/env/`: Radiance RGBE HDR environment map (`corporate_daylight.hdr`)
- `public/assets/audio/`: Ambient office audio and interaction sound effects (`.wav`)
