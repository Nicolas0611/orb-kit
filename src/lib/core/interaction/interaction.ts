import { ease } from '../math/math.js'

/** How many sets of water rings can be travelling at once. Matches the shader's uRipples array. */
export const MAX_RIPPLES = 3
/** How far from the centre a vortex may sit, in orb radii. */
export const VORTEX_REACH = 0.72
/** Radians of winding at the eye of a fully wound vortex. */
export const VORTEX_WIND = 7
/** A press has to be held this long before the vortex starts; a click only makes waves. */
export const VORTEX_HOLD_MS = 280
/** Water rings fade out completely after this many seconds. */
export const RIPPLE_LIFETIME = 5

export interface Ripple {
  /** Where it was tapped, in orb coordinates. */
  x: number
  y: number
  /** When it was tapped, in milliseconds (performance.now()). */
  since: number
}

/** How strong a set of rings is at a given age in seconds: a quick rise, then a slow fade. */
export function rippleStrength(age: number): number {
  if (age < 0 || age >= RIPPLE_LIFETIME) return 0
  return Math.min(1, age / 0.06) * Math.exp(-age * 1.1)
}

/** Converts a pointer position to orb coordinates: centre (0, 0), box edges at ±1, y up. */
export function toOrbCoords(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { x: number; y: number } {
  return {
    x: ((clientX - rect.left) / rect.width - 0.5) * 2,
    y: (0.5 - (clientY - rect.top) / rect.height) * 2,
  }
}

/**
 * Everything a touch does to the orb, kept apart from the DOM and WebGL so it
 * can be stepped and tested on its own:
 *
 * - a tap drops a set of water rings, dents the body on a spring, and sets the
 *   jelly shell jiggling;
 * - holding the press winds a vortex around the pointer, which follows a drag
 *   and dies down after release.
 */
export class OrbInteraction {
  /** The vortex under the pointer. `amount` is 0..1, `wind` is radians of winding. */
  readonly vortex = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    amount: 0,
    wind: 0,
    windVelocity: 0,
    held: false,
    since: Number.NEGATIVE_INFINITY,
  }
  /** The last MAX_RIPPLES taps; the oldest is reused. */
  readonly ripples: Ripple[] = Array.from({ length: MAX_RIPPLES }, () => ({
    x: 0,
    y: 0,
    since: Number.NEGATIVE_INFINITY,
  }))
  /**
   * The jelly jiggle, kept as a vector at twice the stretch angle so taps from
   * different sides add up without a jump.
   */
  readonly squash = { x: 0, y: 0, vx: 0, vy: 0 }
  /** How far the body is dented, as a change of scale (negative is smaller). */
  dent = 0

  private dentVelocity = 0
  private nextRipple = 0

  /** A press at (x, y) in orb coordinates. Assumes it already landed inside the shape. */
  pointerDown(x: number, y: number, now: number, reducedMotion: boolean): void {
    this.aim(x, y)
    if (this.vortex.amount < 0.05) {
      this.vortex.x = this.vortex.targetX
      this.vortex.y = this.vortex.targetY
    }
    this.vortex.held = true
    this.vortex.since = now

    if (reducedMotion) return
    this.dentVelocity -= 0.3

    const ripple = this.ripples[this.nextRipple]
    this.nextRipple = (this.nextRipple + 1) % MAX_RIPPLES
    ripple.x = x
    ripple.y = y
    ripple.since = now

    // Squashed along the line from the centre to the tap.
    const kick = 1.3 / Math.max(Math.hypot(x, y), 0.25)
    this.squash.vx -= kick * (x * x - y * y)
    this.squash.vy -= kick * (2 * x * y)
  }

  /** The pointer moved while pressed: the vortex follows it. */
  pointerMove(x: number, y: number): void {
    if (this.vortex.held) this.aim(x, y)
  }

  pointerUp(): void {
    this.vortex.held = false
  }

  /** Whether the press has been held long enough to stir. */
  isStirring(now: number): boolean {
    return this.vortex.held && now - this.vortex.since > VORTEX_HOLD_MS
  }

  /** Advances every spring and ease by dt seconds. */
  step(dt: number, now: number, reducedMotion: boolean): void {
    this.dentVelocity += (-170 * this.dent - 8 * this.dentVelocity) * dt
    this.dent += this.dentVelocity * dt

    const s = this.squash
    s.vx += (-300 * s.x - 6 * s.vx) * dt
    s.vy += (-300 * s.y - 6 * s.vy) * dt
    s.x += s.vx * dt
    s.y += s.vy * dt

    const v = this.vortex
    const stirring = this.isStirring(now)
    const windMax = reducedMotion ? VORTEX_WIND * 0.4 : VORTEX_WIND
    v.amount += ((stirring ? 1 : 0) - v.amount) * ease(dt, stirring ? 3 : 1.1)
    // Water has inertia: the winding rides a soft spring, so it gathers
    // speed, overshoots a little, and sloshes back once you let go.
    v.windVelocity += (((stirring ? windMax : 0) - v.wind) * 6 - v.windVelocity * 3.2) * dt
    v.wind += v.windVelocity * dt
    // The eye trails the pointer instead of sticking to it.
    v.x += (v.targetX - v.x) * ease(dt, 4.5)
    v.y += (v.targetY - v.y) * ease(dt, 4.5)
  }

  /** The jiggle as the shader wants it: unit stretch axis and amount. */
  squashUniform(): [number, number, number] {
    const angle = Math.atan2(this.squash.y, this.squash.x) / 2
    return [Math.cos(angle), Math.sin(angle), Math.hypot(this.squash.x, this.squash.y)]
  }

  /** How much the outline wobbles, from the stirring and the voice. */
  wobble(voice: number, reducedMotion: boolean): number {
    if (reducedMotion) return 0
    const v = this.vortex
    return 0.004 + 0.01 * v.amount + Math.min(0.008, Math.abs(v.windVelocity) * 0.0012) + voice * 0.014
  }

  private aim(x: number, y: number): void {
    const reach = Math.hypot(x, y)
    const k = reach > VORTEX_REACH ? VORTEX_REACH / reach : 1
    this.vortex.targetX = x * k
    this.vortex.targetY = y * k
  }
}
