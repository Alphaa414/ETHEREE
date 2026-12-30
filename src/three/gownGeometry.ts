import * as THREE from 'three';
import { clamp, smoothstep } from './shared';

/* ---------- Shared proportions (scene units, floor = 0) ---------- */
export const WAIST_Y = 2.72;
export const HEM_Y = 0.1;
export const PEDESTAL_RADIUS = 2.46;

/* ---------- Bodice ---------- */
const B_THETA = 112;
const B_V = 30;

function sampleBodiceProfile(keys: ReadonlyArray<readonly [number, number]>, v: number) {
  let index = 0;
  while (index < keys.length - 2 && v > keys[index + 1]![0]) index += 1;
  const [s0, v0] = keys[index]!;
  const [s1, v1] = keys[index + 1]!;
  const k = clamp((v - s0) / (s1 - s0), 0, 1);
  const e = k * k * (3 - 2 * k);
  return v0 + (v1 - v0) * e;
}

const RX_KEYS: ReadonlyArray<readonly [number, number]> = [
  [0, 0.5],
  [0.25, 0.565],
  [0.55, 0.655],
  [0.72, 0.66],
  [1, 0.585],
];
const RZ_KEYS: ReadonlyArray<readonly [number, number]> = [
  [0, 0.375],
  [0.25, 0.43],
  [0.55, 0.52],
  [0.72, 0.525],
  [1, 0.43],
];

/** Sweetheart neckline edge. theta = 0 is center front (+z). */
export function bodiceTopY(theta: number) {
  const wrapped = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const a = Math.min(wrapped, Math.PI * 2 - wrapped); // 0..PI from front
  const lobe = Math.exp(-Math.pow((a - 0.6) / 0.4, 2));
  const dip = Math.exp(-Math.pow(a / 0.25, 2));
  const back = smoothstep(1.45, Math.PI, a);
  return 3.62 + 0.36 * lobe - 0.2 * dip + 0.14 * back;
}

export function buildBodiceGeometry() {
  const rows = B_V + 1;
  const positions = new Float32Array(B_THETA * rows * 3);
  const indices: number[] = [];

  for (let i = 0; i < B_THETA; i += 1) {
    const theta = (i / B_THETA) * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const wrapped = Math.min(theta, Math.PI * 2 - theta);
    const lobe = Math.exp(-Math.pow((wrapped - 0.6) / 0.4, 2));
    const topY = bodiceTopY(theta);

    for (let j = 0; j <= B_V; j += 1) {
      const v = j / B_V;
      const rx = sampleBodiceProfile(RX_KEYS, v);
      const rz = sampleBodiceProfile(RZ_KEYS, v);
      const bust = 0.12 * lobe * Math.exp(-Math.pow((v - 0.6) / 0.24, 2));
      const gather = 1 + 0.006 * Math.sin(theta * 20 + v * 6) * smoothstep(0.0, 0.35, 1 - v);
      const rX = (rx + bust) * gather;
      const rZ = (rz + bust) * gather;
      const y = WAIST_Y + (topY - WAIST_Y) * v;
      const k = (i * rows + j) * 3;
      positions[k] = sinT * rX;
      positions[k + 1] = y;
      positions[k + 2] = cosT * rZ;
    }
  }

  for (let i = 0; i < B_THETA; i += 1) {
    const iNext = (i + 1) % B_THETA;
    for (let j = 0; j < B_V; j += 1) {
      const a = i * rows + j;
      const b = i * rows + j + 1;
      const c = iNext * rows + j;
      const d = iNext * rows + j + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/* ---------- Skirt ---------- */
const S_THETA = 144;
const S_V = 52;
const TAU = Math.PI * 2;

const COL_RX: ReadonlyArray<readonly [number, number]> = [
  [0, 0.5],
  [0.08, 0.585],
  [0.22, 0.655],
  [0.5, 0.615],
  [0.74, 0.64],
  [0.9, 0.72],
  [1, 0.85],
];
const COL_RZ: ReadonlyArray<readonly [number, number]> = [
  [0, 0.375],
  [0.08, 0.445],
  [0.22, 0.505],
  [0.5, 0.465],
  [0.74, 0.485],
  [0.9, 0.545],
  [1, 0.66],
];
const BAL_RX: ReadonlyArray<readonly [number, number]> = [
  [0, 0.5],
  [0.06, 0.61],
  [0.18, 0.86],
  [0.38, 1.18],
  [0.62, 1.47],
  [0.84, 1.67],
  [1, 1.74],
];
const BAL_RZ: ReadonlyArray<readonly [number, number]> = [
  [0, 0.375],
  [0.06, 0.47],
  [0.18, 0.66],
  [0.38, 0.92],
  [0.62, 1.16],
  [0.84, 1.35],
  [1, 1.43],
];

export interface SkirtGeometryBundle {
  geometry: THREE.BufferGeometry;
  sinT: Float32Array;
  cosT: Float32Array;
  cosBack: Float32Array;
  sValues: Float32Array;
  foldEnv: Float32Array;
  colRX: Float32Array;
  colRZ: Float32Array;
  balRX: Float32Array;
  balRZ: Float32Array;
}

export function buildSkirtGeometry(): SkirtGeometryBundle {
  const rows = S_V + 1;
  const positions = new Float32Array(S_THETA * rows * 3);
  const indices: number[] = [];
  const sinT = new Float32Array(S_THETA);
  const cosT = new Float32Array(S_THETA);
  const cosBack = new Float32Array(S_THETA);
  const sValues = new Float32Array(rows);
  const foldEnv = new Float32Array(rows);
  const colRX = new Float32Array(rows);
  const colRZ = new Float32Array(rows);
  const balRX = new Float32Array(rows);
  const balRZ = new Float32Array(rows);

  for (let i = 0; i < S_THETA; i += 1) {
    const theta = (i / S_THETA) * TAU;
    sinT[i] = Math.sin(theta);
    cosT[i] = Math.cos(theta);
    cosBack[i] = Math.max(0, -cosT[i]);
  }
  for (let j = 0; j <= S_V; j += 1) {
    const s = j / S_V;
    sValues[j] = s;
    foldEnv[j] = smoothstep(0, 0.16, s);
    colRX[j] = sampleBodiceProfile(COL_RX, s);
    colRZ[j] = sampleBodiceProfile(COL_RZ, s);
    balRX[j] = sampleBodiceProfile(BAL_RX, s);
    balRZ[j] = sampleBodiceProfile(BAL_RZ, s);
  }

  for (let i = 0; i < S_THETA; i += 1) {
    const iNext = (i + 1) % S_THETA;
    for (let j = 0; j < S_V; j += 1) {
      const a = i * rows + j;
      const b = i * rows + j + 1;
      const c = iNext * rows + j;
      const d = iNext * rows + j + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  const positionAttribute = new THREE.BufferAttribute(positions, 3);
  positionAttribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', positionAttribute);
  geometry.setIndex(indices);

  return { geometry, sinT, cosT, cosBack, sValues, foldEnv, colRX, colRZ, balRX, balRZ };
}

/** Re-computes every skirt vertex for the current time and silhouette morph (0 = colonne, 1 = bal). */
export function updateSkirtGeometry(bundle: SkirtGeometryBundle, morph: number, time: number) {
  const { geometry, sinT, cosT, cosBack, colRX, colRZ, balRX, balRZ, foldEnv } = bundle;
  const attribute = geometry.getAttribute('position') as THREE.BufferAttribute;
  const array = attribute.array as Float32Array;
  const rows = S_V + 1;
  const m = clamp(morph, 0, 1);
  const phase = time * 0.55;

  // Per-ring interpolated radii and fold amplitudes.
  const rx = new Float32Array(rows);
  const rz = new Float32Array(rows);
  const amp = new Float32Array(rows);
  const backSweep = new Float32Array(rows);
  const hemRipple = new Float32Array(rows);
  const drift = new Float32Array(rows);
  for (let j = 0; j < rows; j += 1) {
    const s = bundle.sValues[j]!;
    rx[j] = colRX[j]! + (balRX[j]! - colRX[j]!) * m;
    rz[j] = colRZ[j]! + (balRZ[j]! - colRZ[j]!) * m;
    const colAmp = 0.02 + 0.026 * s;
    const balAmp = 0.03 + 0.105 * Math.pow(s, 1.12);
    amp[j] = (colAmp + (balAmp - colAmp) * m) * foldEnv[j]!;
    backSweep[j] = 0.24 * m * Math.pow(s, 2.5);
    hemRipple[j] = Math.pow(s, 7) * (0.018 + 0.026 * m);
    drift[j] = Math.pow(s, 1.3) * (0.025 + 0.03 * m);
  }

  for (let i = 0; i < S_THETA; i += 1) {
    const theta = (i / S_THETA) * TAU;
    const sT = sinT[i]!;
    const cT = cosT[i]!;
    const cB = cosBack[i]!;
    const foldShape =
      0.6 * Math.sin(theta * 12 + 0.5 * Math.sin(theta * 2.0 + 0.7)) +
      0.3 * Math.sin(theta * 19 + 0.9) +
      0.24 * Math.sin(theta * 5 + 1.3);
    const hemShape = Math.sin(theta * 14 + 0.4);
    const driftShape = Math.sin(theta * 3 + 0.9);

    for (let j = 0; j < rows; j += 1) {
      const s = bundle.sValues[j]!;
      const flutter = Math.sin(foldShape * 1.2 + phase + s * 3.2) - Math.sin(foldShape * 1.2 + s * 3.2);
      const fold = 1 + amp[j]! * (foldShape + 0.32 * flutter * (0.35 + 0.65 * s));
      let x = sT * rx[j]! * fold;
      let z = cT * rz[j]! * fold - backSweep[j]! * cB * cB;
      // Soft, asymmetric drape shift near the floor.
      x += drift[j]! * driftShape * (0.4 + 0.6 * s);
      const hemWave = 0.5 + 0.5 * Math.sin(theta * 7 + phase * 0.8 + 0.4);
      const y =
        WAIST_Y +
        (HEM_Y - WAIST_Y) * s +
        hemRipple[j]! * (hemShape + 0.4 * Math.sin(theta * 9 - phase)) +
        0.012 * s * Math.sin(theta * 6 + phase * 0.7) +
        hemRipple[j]! * 0.25 * hemWave;
      // Small vertical bloom at the waist seam for a tailored, gathered finish.
      z += 0.012 * (1 - foldEnv[j]!) * Math.max(0, cT);

      const k = (i * rows + j) * 3;
      array[k] = x;
      array[k + 1] = y;
      array[k + 2] = z;
    }
  }

  attribute.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

/* ---------- Train (optional flowing silk) ---------- */
export interface TrainGeometryBundle {
  geometry: THREE.BufferGeometry;
  uValues: Float32Array;
  vValues: Float32Array;
}

const T_U = 58;
const T_V = 18;

export function buildTrainGeometry(): TrainGeometryBundle {
  const rows = T_V + 1;
  const positions = new Float32Array((T_U + 1) * rows * 3);
  const indices: number[] = [];
  const uValues = new Float32Array(T_U + 1);
  const vValues = new Float32Array(rows);
  for (let i = 0; i <= T_U; i += 1) uValues[i] = i / T_U;
  for (let j = 0; j <= T_V; j += 1) vValues[j] = (j / T_V) * 2 - 1;

  for (let i = 0; i < T_U; i += 1) {
    for (let j = 0; j < T_V; j += 1) {
      const a = i * rows + j;
      const b = (i + 1) * rows + j;
      const c = a + 1;
      const d = b + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  const positionAttribute = new THREE.BufferAttribute(positions, 3);
  positionAttribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', positionAttribute);
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return { geometry, uValues, vValues };
}

/** progress: 0 = retracted, 1 = fully unfurled. */
export function updateTrainGeometry(
  bundle: TrainGeometryBundle,
  progress: number,
  morph: number,
  time: number,
) {
  const { geometry, uValues, vValues } = bundle;
  const attribute = geometry.getAttribute('position') as THREE.BufferAttribute;
  const array = attribute.array as Float32Array;
  const rows = T_V + 1;
  const p = smoothstep(0, 1, clamp(progress, 0, 1));
  const m = clamp(morph, 0, 1);

  for (let i = 0; i <= T_U; i += 1) {
    const u = uValues[i]!;
    const reach = (1.78 + 0.12 * m) * p;
    const cx = -0.2 - reach * Math.pow(u, 1.04);
    const cy =
      2.58 +
      (0.155 - 2.58) * Math.pow(u, 0.9) +
      0.15 * Math.sin(Math.PI * u * 0.9) * (1 - u * 0.4);
    const cz =
      -0.36 -
      (0.92 * p + 0.28 * m * p) * Math.pow(u, 1.12) +
      0.18 * Math.sin(Math.PI * u) * p;
    const halfWidth = (0.24 + 0.32 * u) * (1 + 0.12 * m) * p;
    const alpha = -0.42 + 0.5 * u;
    const cosA = Math.cos(alpha);
    const sinA = Math.sin(alpha);
    const lift = smoothstep(0.16, 0.92, u);

    for (let j = 0; j <= T_V; j += 1) {
      const v = vValues[j]!;
      const wave1 = Math.sin(v * Math.PI * 1.9 + u * 6.4 - time * 0.95 + 0.5);
      const wave2 = Math.sin(u * 10.5 - time * 0.55 + v * 2.2);
      const wave = 0.085 * u * wave1 + 0.035 * u * wave2;
      const x = cx + v * halfWidth * cosA + 0.05 * u * Math.sin(u * 5 + time * 0.3) * p;
      const z = cz + v * halfWidth * sinA;
      const y = Math.max(0.115, cy + wave * lift);
      const k = (i * rows + j) * 3;
      array[k] = x;
      array[k + 1] = y;
      array[k + 2] = z;
    }
  }

  attribute.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

/** Lathe geometry points for the linen dress-form core. */
export const CORE_PROFILE: Array<[number, number]> = [
  [0.42, 2.6],
  [0.48, WAIST_Y],
  [0.53, 2.95],
  [0.565, 3.22],
  [0.57, 3.46],
  [0.535, 3.64],
  [0.46, 3.76],
  [0.31, 3.84],
  [0.185, 3.9],
  [0.155, 4.02],
  [0.15, 4.2],
  [0.06, 4.215],
];
