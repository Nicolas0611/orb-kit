export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1)
}

/**
 * Fraction of the way to move toward a target this frame, for exponential
 * easing that looks the same at any frame rate. `rate` is per second.
 */
export function ease(dt: number, rate: number): number {
  return 1 - Math.exp(-dt * rate)
}
