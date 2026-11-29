import { useRef } from 'react';
import { STATIC_COLLIDERS, WORLD_BOUNDS } from '../config/scenes';
import { useExperienceStore } from '../store/experienceStore';

const PLAYER_RADIUS = 0.42;

function resolveCollisions(x, z, doorOpen, gateOpen) {
  let nx = Math.max(WORLD_BOUNDS.minX + PLAYER_RADIUS, Math.min(WORLD_BOUNDS.maxX - PLAYER_RADIUS, x));
  let nz = Math.max(WORLD_BOUNDS.minZ + PLAYER_RADIUS, Math.min(WORLD_BOUNDS.maxZ - PLAYER_RADIUS, z));

  const dynamicColliders = [...STATIC_COLLIDERS];
  if (!doorOpen) {
    dynamicColliders.push({ id: 'closed-door', minX: -2.25, maxX: 2.25, minZ: 9.65, maxZ: 10.35 });
  }
  if (!gateOpen) {
    dynamicColliders.push({ id: 'closed-gate', minX: -1.3, maxX: 1.3, minZ: 3.9, maxZ: 4.5 });
  }

  for (let i = 0; i < dynamicColliders.length; i++) {
    const c = dynamicColliders[i];
    const closestX = Math.max(c.minX, Math.min(nx, c.maxX));
    const closestZ = Math.max(c.minZ, Math.min(nz, c.maxZ));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = PLAYER_RADIUS - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      } else {
        // Inside AABB: push out along shallowest axis
        const toMinX = Math.abs(nx - c.minX);
        const toMaxX = Math.abs(c.maxX - nx);
        const toMinZ = Math.abs(nz - c.minZ);
        const toMaxZ = Math.abs(c.maxZ - nz);
        const m = Math.min(toMinX, toMaxX, toMinZ, toMaxZ);
        if (m === toMinX) nx = c.minX - PLAYER_RADIUS;
        else if (m === toMaxX) nx = c.maxX + PLAYER_RADIUS;
        else if (m === toMinZ) nz = c.minZ - PLAYER_RADIUS;
        else nz = c.maxZ + PLAYER_RADIUS;
      }
    }
  }

  return [nx, nz];
}

function shortestAngleDiff(from, to) {
  let diff = (to - from + Math.PI) % (Math.PI * 2);
  if (diff < 0) diff += Math.PI * 2;
  return diff - Math.PI;
}

export function useCharacterMovement(keysRef, cameraYawRef, poseRef) {
  const lastAnimRef = useRef('Idle');
  const lastTeleportNonceRef = useRef(null);

  const updateMovement = (delta) => {
    const state = useExperienceStore.getState();
    const dt = Math.min(delta, 0.14);

    // Handle teleports (Restart / Skip Scene / Sit in Chair)
    if (state.teleportPose && state.teleportPose.nonce !== lastTeleportNonceRef.current) {
      lastTeleportNonceRef.current = state.teleportPose.nonce;
      poseRef.current.position.set(
        state.teleportPose.position[0],
        state.teleportPose.position[1],
        state.teleportPose.position[2]
      );
      poseRef.current.rotationY = state.teleportPose.rotationY;
      poseRef.current.isMoving = false;
      poseRef.current.speed = 0;
    }

    if (state.screenMode !== 'experience' || state.isPaused) {
      return;
    }

    // Read manual keyboard + mobile joystick inputs
    const k = keysRef.current;
    const joy = state.mobileJoystick;
    let inputX = (k.right ? 1 : 0) - (k.left ? 1 : 0) + joy.x;
    let inputZ = (k.backward ? 1 : 0) - (k.forward ? 1 : 0) + joy.y;
    const hasManualInput = Math.hypot(inputX, inputZ) > 0.08;

    // Cancel scripted auto-walk if player actively steers manually
    if (hasManualInput && state.walkQueue.length > 0 && state.controlsEnabled) {
      state.clearWalkPath();
    }

    let moveX = 0;
    let moveZ = 0;
    let isRunning = false;

    if (state.walkQueue.length > 0 && !state.currentDialogue) {
      // Guided scripted walk along waypoints
      const target = state.walkQueue[0];
      const dx = target[0] - poseRef.current.position.x;
      const dz = target[2] - poseRef.current.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.28) {
        state.advanceWalkWaypoint();
      } else {
        const speed = 2.65;
        moveX = (dx / dist) * speed;
        moveZ = (dz / dist) * speed;
      }
    } else if (hasManualInput && state.controlsEnabled) {
      // Stand up automatically if sitting and user presses movement keys
      if (state.customerSitting) {
        useExperienceStore.setState({ customerSitting: false });
      }
      const len = Math.hypot(inputX, inputZ);
      inputX /= Math.max(1, len);
      inputZ /= Math.max(1, len);

      const yaw = cameraYawRef.current || 0;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);

      // Camera-relative planar movement vector
      const worldX = inputX * cosY + inputZ * sinY;
      const worldZ = -inputX * sinY + inputZ * cosY;

      isRunning = Boolean(k.run || joy.run);
      const speed = isRunning ? 4.4 : 2.35;
      moveX = worldX * speed;
      moveZ = worldZ * speed;
    }

    const speedMag = Math.hypot(moveX, moveZ);
    poseRef.current.speed = speedMag;
    poseRef.current.isMoving = speedMag > 0.1;

    if (speedMag > 0.05) {
      const nextX = poseRef.current.position.x + moveX * dt;
      const nextZ = poseRef.current.position.z + moveZ * dt;

      // Auto-open doors/gate during scripted walk
      const isScripted = state.walkQueue.length > 0;
      const [clampedX, clampedZ] = resolveCollisions(
        nextX,
        nextZ,
        state.doorOpen || isScripted,
        state.gateOpen || isScripted
      );
      poseRef.current.position.x = clampedX;
      poseRef.current.position.z = clampedZ;

      const targetRot = Math.atan2(moveX, moveZ);
      const diff = shortestAngleDiff(poseRef.current.rotationY, targetRot);
      poseRef.current.rotationY += diff * Math.min(1, dt * 10);

      const nextClip = isRunning ? 'Running' : 'Walking';
      if (lastAnimRef.current !== nextClip) {
        lastAnimRef.current = nextClip;
        state.setCustomerAnimation(nextClip);
      }
    } else {
      const idleClip = state.customerSitting
        ? 'Sitting'
        : state.currentDialogue
          ? 'Idle'
          : 'Idle';
      if (lastAnimRef.current !== idleClip) {
        lastAnimRef.current = idleClip;
        state.setCustomerAnimation(idleClip);
      }
    }
  };

  return { updateMovement };
}
