import type { OrbShape } from '../../types/orb.js'

export const ORB_SHAPES: readonly OrbShape[] = ['sphere', 'pyramid', 'pill', 'blob', 'squircle']

/**
 * How much of each silhouette the shader blends in: blob, squircle, pill,
 * pyramid. All zero is the sphere. Easing between rows morphs the shape.
 */
export const SHAPE_WEIGHTS: Readonly<Record<OrbShape, readonly [number, number, number, number]>> = {
  sphere: [0, 0, 0, 0],
  blob: [1, 0, 0, 0],
  squircle: [0, 1, 0, 0],
  pill: [0, 0, 1, 0],
  pyramid: [0, 0, 0, 1],
}

// These mirror the constants in the fragment shader (shaders.ts).
const SQUIRCLE_SCALE = 0.9
const PILL_HALF = 0.42
const PILL_RADIUS = 0.58
const PYRAMID_SHIFT = 0.3
const PYRAMID_INRADIUS = 0.6

/**
 * Whether a point is inside a shape. Coordinates are relative to the orb's
 * box: the centre is (0, 0) and the box edges are at ±1, y pointing up.
 * The blob is treated as its resting circle.
 */
export function insideShape(x: number, y: number, shape: OrbShape): boolean {
  const ax = Math.abs(x)
  const ay = Math.abs(y)
  switch (shape) {
    case 'squircle':
      return Math.pow(ax ** 4 + ay ** 4, 0.25) / SQUIRCLE_SCALE <= 1
    case 'pill':
      return Math.hypot(Math.max(ax - PILL_HALF, 0), ay) / PILL_RADIUS <= 1
    case 'pyramid': {
      const qy = y + PYRAMID_SHIFT
      const edge = Math.max(-qy, 0.8660254 * x + 0.5 * qy, -0.8660254 * x + 0.5 * qy)
      return edge / PYRAMID_INRADIUS <= 1
    }
    case 'sphere':
    case 'blob':
      return x * x + y * y <= 1
  }
}
