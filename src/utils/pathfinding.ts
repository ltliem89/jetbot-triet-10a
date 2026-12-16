import { ArenaObstacle, DetectedObject, LidarRay, Point2D } from '../types/jetbot';

export const ARENA_HALF_SIZE = 9.5; // 19m x 19m usable inside 20m x 20m walls
export const ROBOT_RADIUS = 0.56;
const GRID_STEP = 0.5;
const GRID_MIN = -9.5;
const GRID_MAX = 9.5;
const GRID_DIM = Math.round((GRID_MAX - GRID_MIN) / GRID_STEP) + 1;

function worldToGrid(x: number, z: number): { gx: number; gz: number } {
  const gx = Math.max(0, Math.min(GRID_DIM - 1, Math.round((x - GRID_MIN) / GRID_STEP)));
  const gz = Math.max(0, Math.min(GRID_DIM - 1, Math.round((z - GRID_MIN) / GRID_STEP)));
  return { gx, gz };
}

function gridToWorld(gx: number, gz: number): Point2D {
  return {
    x: GRID_MIN + gx * GRID_STEP,
    z: GRID_MIN + gz * GRID_STEP,
  };
}

export function isPointBlocked(
  x: number,
  z: number,
  obstacles: ArenaObstacle[],
  margin = ROBOT_RADIUS + 0.14
): boolean {
  if (Math.abs(x) > ARENA_HALF_SIZE - margin || Math.abs(z) > ARENA_HALF_SIZE - margin) {
    return true;
  }
  for (const obs of obstacles) {
    const hw = obs.width / 2 + margin;
    const hd = obs.depth / 2 + margin;
    if (Math.abs(x - obs.x) <= hw && Math.abs(z - obs.z) <= hd) {
      return true;
    }
  }
  return false;
}

export function resolveRobotCollision(
  x: number,
  z: number,
  obstacles: ArenaObstacle[]
): { x: number; z: number; collided: boolean } {
  let rx = x;
  let rz = z;
  let collided = false;
  const maxCoord = ARENA_HALF_SIZE - ROBOT_RADIUS;

  if (rx > maxCoord) {
    rx = maxCoord;
    collided = true;
  } else if (rx < -maxCoord) {
    rx = -maxCoord;
    collided = true;
  }

  if (rz > maxCoord) {
    rz = maxCoord;
    collided = true;
  } else if (rz < -maxCoord) {
    rz = -maxCoord;
    collided = true;
  }

  for (const obs of obstacles) {
    const halfW = obs.width / 2;
    const halfD = obs.depth / 2;
    const closestX = Math.max(obs.x - halfW, Math.min(rx, obs.x + halfW));
    const closestZ = Math.max(obs.z - halfD, Math.min(rz, obs.z + halfD));
    const dx = rx - closestX;
    const dz = rz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < ROBOT_RADIUS * ROBOT_RADIUS) {
      collided = true;
      const dist = Math.sqrt(distSq);
      if (dist > 1e-5) {
        const push = ROBOT_RADIUS - dist;
        rx += (dx / dist) * push;
        rz += (dz / dist) * push;
      } else {
        // Inside AABB fallback: push out along shortest axis
        const overlapX = halfW + ROBOT_RADIUS - Math.abs(rx - obs.x);
        const overlapZ = halfD + ROBOT_RADIUS - Math.abs(rz - obs.z);
        if (overlapX < overlapZ) {
          rx += rx >= obs.x ? overlapX : -overlapX;
        } else {
          rz += rz >= obs.z ? overlapZ : -overlapZ;
        }
      }
    }
  }

  return { x: rx, z: rz, collided };
}

function findNearestFreeCell(
  gx: number,
  gz: number,
  blocked: Uint8Array
): { gx: number; gz: number } | null {
  if (!blocked[gz * GRID_DIM + gx]) return { gx, gz };
  for (let r = 1; r <= 8; r++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const nx = gx + dx;
        const nz = gz + dz;
        if (nx >= 0 && nx < GRID_DIM && nz >= 0 && nz < GRID_DIM) {
          if (!blocked[nz * GRID_DIM + nx]) return { gx: nx, gz: nz };
        }
      }
    }
  }
  return null;
}

function lineOfSight(a: Point2D, b: Point2D, obstacles: ArenaObstacle[]): boolean {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const dist = Math.hypot(dx, dz);
  const steps = Math.max(2, Math.ceil(dist / 0.2));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (isPointBlocked(a.x + dx * t, a.z + dz * t, obstacles, ROBOT_RADIUS + 0.12)) {
      return false;
    }
  }
  return true;
}

export function computeAStarPath(
  start: Point2D,
  goal: Point2D,
  obstacles: ArenaObstacle[]
): Point2D[] {
  const blocked = new Uint8Array(GRID_DIM * GRID_DIM);
  for (let gz = 0; gz < GRID_DIM; gz++) {
    for (let gx = 0; gx < GRID_DIM; gx++) {
      const w = gridToWorld(gx, gz);
      if (isPointBlocked(w.x, w.z, obstacles, ROBOT_RADIUS + 0.15)) {
        blocked[gz * GRID_DIM + gx] = 1;
      }
    }
  }

  const startRaw = worldToGrid(start.x, start.z);
  const goalRaw = worldToGrid(goal.x, goal.z);
  const startCell = findNearestFreeCell(startRaw.gx, startRaw.gz, blocked);
  const goalCell = findNearestFreeCell(goalRaw.gx, goalRaw.gz, blocked);
  if (!startCell || !goalCell) return [];

  const total = GRID_DIM * GRID_DIM;
  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  const startIdx = startCell.gz * GRID_DIM + startCell.gx;
  const goalIdx = goalCell.gz * GRID_DIM + goalCell.gx;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(goalCell.gx - startCell.gx, goalCell.gz - startCell.gz);

  const openList: number[] = [startIdx];
  inOpen[startIdx] = 1;

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, Math.SQRT2],
    [1, -1, Math.SQRT2],
    [-1, 1, Math.SQRT2],
    [-1, -1, Math.SQRT2],
  ];

  while (openList.length > 0) {
    let bestPos = 0;
    let current = openList[0];
    let bestF = fScore[current];
    for (let i = 1; i < openList.length; i++) {
      const idx = openList[i];
      if (fScore[idx] < bestF) {
        bestF = fScore[idx];
        current = idx;
        bestPos = i;
      }
    }

    if (current === goalIdx) {
      const rawPoints: Point2D[] = [];
      let trace = current;
      while (trace !== -1) {
        const gz = Math.floor(trace / GRID_DIM);
        const gx = trace % GRID_DIM;
        rawPoints.push(gridToWorld(gx, gz));
        trace = cameFrom[trace];
      }
      rawPoints.reverse();
      rawPoints[0] = { x: start.x, z: start.z };
      rawPoints[rawPoints.length - 1] = { x: goal.x, z: goal.z };

      // String-pull smoothing
      const smoothed: Point2D[] = [rawPoints[0]];
      let anchorIdx = 0;
      while (anchorIdx < rawPoints.length - 1) {
        let farthest = anchorIdx + 1;
        for (let probe = rawPoints.length - 1; probe > anchorIdx + 1; probe--) {
          if (lineOfSight(rawPoints[anchorIdx], rawPoints[probe], obstacles)) {
            farthest = probe;
            break;
          }
        }
        smoothed.push(rawPoints[farthest]);
        anchorIdx = farthest;
      }
      return smoothed;
    }

    openList.splice(bestPos, 1);
    inOpen[current] = 0;
    closed[current] = 1;

    const cx = current % GRID_DIM;
    const cz = Math.floor(current / GRID_DIM);

    for (const [dx, dz, stepCost] of dirs) {
      const nx = cx + dx;
      const nz = cz + dz;
      if (nx < 0 || nx >= GRID_DIM || nz < 0 || nz >= GRID_DIM) continue;
      const nIdx = nz * GRID_DIM + nx;
      if (closed[nIdx] || blocked[nIdx]) continue;
      // Prevent diagonal corner cutting
      if (dx !== 0 && dz !== 0) {
        if (blocked[cz * GRID_DIM + nx] || blocked[nz * GRID_DIM + cx]) continue;
      }

      const tentativeG = gScore[current] + stepCost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(goalCell.gx - nx, goalCell.gz - nz);
        if (!inOpen[nIdx]) {
          openList.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  return [];
}

export function getOvalLanePoint(t: number): Point2D {
  const angle = t * Math.PI * 2;
  return {
    x: Math.sin(angle) * 6.2,
    z: Math.cos(angle) * 5.2,
  };
}

export function buildLaneFollowingPath(obstacles: ArenaObstacle[]): Point2D[] {
  const samples: Point2D[] = [];
  const count = 24;
  for (let i = 0; i <= count; i++) {
    const pt = getOvalLanePoint(i / count);
    if (!isPointBlocked(pt.x, pt.z, obstacles, ROBOT_RADIUS + 0.1)) {
      samples.push(pt);
    }
  }
  return samples;
}

// 360-degree Ray-AABB intersection for simulated Slamtec RPLIDAR
export function simulateLidarScan(
  robotX: number,
  robotZ: number,
  robotHeading: number,
  obstacles: ArenaObstacle[],
  rayCount = 72,
  maxRange = 8.0
): LidarRay[] {
  const rays: LidarRay[] = [];
  const wallLimit = 9.75;

  for (let i = 0; i < rayCount; i++) {
    const relAngleDeg = (i / rayCount) * 360;
    const relRad = (relAngleDeg * Math.PI) / 180;
    const worldAngle = robotHeading + relRad;
    const dirX = Math.sin(worldAngle);
    const dirZ = Math.cos(worldAngle);

    let minT = maxRange;
    let hit = false;

    // Arena boundary walls
    if (Math.abs(dirX) > 1e-6) {
      const tx1 = (wallLimit - robotX) / dirX;
      const tx2 = (-wallLimit - robotX) / dirX;
      if (tx1 > 0.1 && tx1 < minT) {
        minT = tx1;
        hit = true;
      }
      if (tx2 > 0.1 && tx2 < minT) {
        minT = tx2;
        hit = true;
      }
    }
    if (Math.abs(dirZ) > 1e-6) {
      const tz1 = (wallLimit - robotZ) / dirZ;
      const tz2 = (-wallLimit - robotZ) / dirZ;
      if (tz1 > 0.1 && tz1 < minT) {
        minT = tz1;
        hit = true;
      }
      if (tz2 > 0.1 && tz2 < minT) {
        minT = tz2;
        hit = true;
      }
    }

    // Obstacles AABB slab test
    for (const obs of obstacles) {
      const minX = obs.x - obs.width / 2;
      const maxX = obs.x + obs.width / 2;
      const minZ = obs.z - obs.depth / 2;
      const maxZ = obs.z + obs.depth / 2;

      let tmin = 0.08;
      let tmax = minT;

      if (Math.abs(dirX) > 1e-6) {
        const t1 = (minX - robotX) / dirX;
        const t2 = (maxX - robotX) / dirX;
        tmin = Math.max(tmin, Math.min(t1, t2));
        tmax = Math.min(tmax, Math.max(t1, t2));
      } else if (robotX < minX || robotX > maxX) {
        continue;
      }

      if (Math.abs(dirZ) > 1e-6) {
        const t1 = (minZ - robotZ) / dirZ;
        const t2 = (maxZ - robotZ) / dirZ;
        tmin = Math.max(tmin, Math.min(t1, t2));
        tmax = Math.min(tmax, Math.max(t1, t2));
      } else if (robotZ < minZ || robotZ > maxZ) {
        continue;
      }

      if (tmax >= tmin && tmin > 0.08 && tmin < minT) {
        minT = tmin;
        hit = true;
      }
    }

    rays.push({
      angleDeg: relAngleDeg,
      distance: Number(minT.toFixed(2)),
      hit,
    });
  }

  return rays;
}

export function simulateCameraDetections(
  robotX: number,
  robotZ: number,
  robotHeading: number,
  obstacles: ArenaObstacle[]
): DetectedObject[] {
  const results: DetectedObject[] = [];
  const halfFov = (65 * Math.PI) / 180; // wide-angle camera projection

  for (const obs of obstacles) {
    const dx = obs.x - robotX;
    const dz = obs.z - robotZ;
    const dist = Math.hypot(dx, dz);
    if (dist > 8.5 || dist < 0.4) continue;

    const worldAngle = Math.atan2(dx, dz);
    let rel = worldAngle - robotHeading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;

    if (Math.abs(rel) <= halfFov) {
      const nx = 0.5 - (rel / halfFov) * 0.44;
      const sizeW = Math.min(0.42, Math.max(0.08, (obs.width * 1.1) / dist));
      const sizeH = Math.min(0.55, Math.max(0.12, (obs.height * 1.1) / dist));
      const cy = 0.54 + Math.min(0.18, 0.25 / dist);

      results.push({
        id: obs.id,
        label: obs.kind === 'cone' ? 'cone_marker' : obs.kind === 'barrier' ? 'safety_barrier' : 'lab_crate',
        confidence: Math.min(0.98, Math.max(0.68, 0.96 - dist * 0.03)),
        distance: Number(dist.toFixed(2)),
        bearingDeg: Math.round((rel * 180) / Math.PI),
        bbox: {
          x: Math.max(0.04, Math.min(0.92 - sizeW, nx - sizeW / 2)),
          y: Math.max(0.14, Math.min(0.88 - sizeH, cy - sizeH / 2)),
          w: sizeW,
          h: sizeH,
        },
      });
    }
  }

  return results.sort((a, b) => a.distance - b.distance);
}
