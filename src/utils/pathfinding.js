import { STATIC_COLLIDERS, WORLD_BOUNDS } from '../config/scenes';

const CELL = 0.5;
const CLEARANCE = 0.56;
const MIN_X = -17.5;
const MAX_X = 17.5;
const MIN_Z = -21.5;
const MAX_Z = 27.5;

const COLS = Math.round((MAX_X - MIN_X) / CELL) + 1;
const ROWS = Math.round((MAX_Z - MIN_Z) / CELL) + 1;

function toGrid(wx, wz) {
  const cx = Math.max(0, Math.min(COLS - 1, Math.round((wx - MIN_X) / CELL)));
  const cz = Math.max(0, Math.min(ROWS - 1, Math.round((wz - MIN_Z) / CELL)));
  return [cx, cz];
}

function toWorld(cx, cz) {
  return [MIN_X + cx * CELL, 0, MIN_Z + cz * CELL];
}

// Precompute static obstacle grid once
const STATIC_BLOCKED = new Uint8Array(COLS * ROWS);
for (let cz = 0; cz < ROWS; cz++) {
  const wz = MIN_Z + cz * CELL;
  for (let cx = 0; cx < COLS; cx++) {
    const wx = MIN_X + cx * CELL;
    let blocked =
      wx < WORLD_BOUNDS.minX + 0.35 ||
      wx > WORLD_BOUNDS.maxX - 0.35 ||
      wz < WORLD_BOUNDS.minZ + 0.35 ||
      wz > WORLD_BOUNDS.maxZ - 0.35;

    if (!blocked) {
      for (let i = 0; i < STATIC_COLLIDERS.length; i++) {
        const c = STATIC_COLLIDERS[i];
        if (
          wx >= c.minX - CLEARANCE &&
          wx <= c.maxX + CLEARANCE &&
          wz >= c.minZ - CLEARANCE &&
          wz <= c.maxZ + CLEARANCE
        ) {
          blocked = true;
          break;
        }
      }
    }
    STATIC_BLOCKED[cz * COLS + cx] = blocked ? 1 : 0;
  }
}

function isWalkable(cx, cz) {
  if (cx < 0 || cx >= COLS || cz < 0 || cz >= ROWS) return false;
  return STATIC_BLOCKED[cz * COLS + cx] === 0;
}

function findNearestWalkable(cx, cz) {
  if (isWalkable(cx, cz)) return [cx, cz];
  for (let r = 1; r <= 10; r++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        if (isWalkable(cx + dx, cz + dz)) return [cx + dx, cz + dz];
      }
    }
  }
  return [cx, cz];
}

function lineClear(ax, az, bx, bz) {
  const dist = Math.hypot(bx - ax, bz - az);
  const steps = Math.max(2, Math.ceil(dist / 0.25));
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const wx = ax + (bx - ax) * t;
    const wz = az + (bz - az) * t;
    const [cx, cz] = toGrid(wx, wz);
    if (!isWalkable(cx, cz)) return false;
  }
  return true;
}

/**
 * Computes a collision-free smoothed waypoint path [x, 0, z][] between start and goal.
 */
export function findNavPath(startPos, goalPos) {
  const [sx0, sz0] = toGrid(startPos[0], startPos[2]);
  const [gx0, gz0] = toGrid(goalPos[0], goalPos[2]);
  const [sx, sz] = findNearestWalkable(sx0, sz0);
  const [gx, gz] = findNearestWalkable(gx0, gz0);

  if (sx === gx && sz === gz) {
    return [[goalPos[0], 0, goalPos[2]]];
  }

  const total = COLS * ROWS;
  const gScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);

  const startIdx = sz * COLS + sx;
  const goalIdx = gz * COLS + gx;
  gScore[startIdx] = 0;

  // Lightweight binary min-heap on [fScore, idx]
  const heap = [[Math.hypot(gx - sx, gz - sz), startIdx]];

  const dirs = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414],
  ];

  let found = false;
  while (heap.length > 0) {
    // Pop min
    let minI = 0;
    for (let i = 1; i < heap.length; i++) {
      if (heap[i][0] < heap[minI][0]) minI = i;
    }
    const [, cur] = heap[minI];
    heap[minI] = heap[heap.length - 1];
    heap.pop();

    if (cur === goalIdx) {
      found = true;
      break;
    }
    if (closed[cur]) continue;
    closed[cur] = 1;

    const cx = cur % COLS;
    const cz = (cur - cx) / COLS;

    for (let d = 0; d < dirs.length; d++) {
      const nx = cx + dirs[d][0];
      const nz = cz + dirs[d][1];
      if (!isWalkable(nx, nz)) continue;
      // Prevent corner cutting across diagonal walls
      if (dirs[d][0] !== 0 && dirs[d][1] !== 0) {
        if (!isWalkable(cx + dirs[d][0], cz) || !isWalkable(cx, cz + dirs[d][1])) continue;
      }
      const nIdx = nz * COLS + nx;
      if (closed[nIdx]) continue;

      const tentative = gScore[cur] + dirs[d][2];
      if (tentative < gScore[nIdx]) {
        gScore[nIdx] = tentative;
        cameFrom[nIdx] = cur;
        const f = tentative + Math.hypot(gx - nx, gz - nz);
        heap.push([f, nIdx]);
      }
    }
  }

  if (!found) {
    return [[goalPos[0], 0, goalPos[2]]];
  }

  const raw = [];
  let trace = goalIdx;
  while (trace !== -1 && trace !== startIdx) {
    const cx = trace % COLS;
    const cz = (trace - cx) / COLS;
    raw.push(toWorld(cx, cz));
    trace = cameFrom[trace];
  }
  raw.reverse();
  if (raw.length > 0) {
    raw[raw.length - 1] = [goalPos[0], 0, goalPos[2]];
  } else {
    raw.push([goalPos[0], 0, goalPos[2]]);
  }

  // String-pulling path smoothing so characters walk natural straight lines around corners
  const smoothed = [];
  let anchor = [startPos[0], 0, startPos[2]];
  let i = 0;
  while (i < raw.length) {
    let furthest = i;
    for (let j = raw.length - 1; j > i; j--) {
      if (lineClear(anchor[0], anchor[2], raw[j][0], raw[j][2])) {
        furthest = j;
        break;
      }
    }
    smoothed.push(raw[furthest]);
    anchor = raw[furthest];
    i = furthest + 1;
  }

  return smoothed;
}
