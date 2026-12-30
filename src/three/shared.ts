export interface DragState {
  active: boolean;
  lastX: number;
  lastY: number;
  rotX: number;
  rotY: number;
  velX: number;
  velY: number;
}

export const createDragState = (): DragState => ({
  active: false,
  lastX: 0,
  lastY: 0,
  rotX: 0,
  rotY: 0,
  velX: 0,
  velY: 0,
});

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Deterministic pseudo-random generator (mulberry32). */
export function seededRandom(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Attach drag / inertia handlers to any element. Returns props spreadable on a div. */
export function dragHandlers(drag: DragState, sensitivity = 0.0042, invertY = false) {
  return {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      drag.active = true;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      drag.velX = 0;
      drag.velY = 0;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (!drag.active) return;
      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      const dRotX = dy * sensitivity * (invertY ? 1 : 0.55);
      drag.rotY += dx * sensitivity;
      drag.rotX += dRotX;
      drag.velX = dx * sensitivity;
      drag.velY = dRotX;
    },
    onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
      drag.active = false;
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    },
    onPointerCancel: () => {
      drag.active = false;
    },
    onLostPointerCapture: () => {
      drag.active = false;
    },
  };
}
