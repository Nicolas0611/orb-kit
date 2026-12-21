import { describe, expect, it } from 'vitest'
import {
  MAX_RIPPLES,
  OrbInteraction,
  RIPPLE_LIFETIME,
  VORTEX_HOLD_MS,
  VORTEX_REACH,
  rippleStrength,
  toOrbCoords,
} from './interaction.js'

const FRAME = 1 / 60

/** Steps the interaction for `seconds`, starting at `from` ms. Returns the end time. */
function run(touch: OrbInteraction, from: number, seconds: number, reducedMotion = false): number {
  let now = from
  for (let t = 0; t < seconds; t += FRAME) {
    now += FRAME * 1000
    touch.step(FRAME, now, reducedMotion)
  }
  return now
}

describe('toOrbCoords', () => {
  const rect = { left: 100, top: 50, width: 200, height: 200 }

  it('puts the centre of the box at the origin', () => {
    expect(toOrbCoords(200, 150, rect)).toEqual({ x: 0, y: 0 })
  })

  it('puts the box edges at ±1 with y pointing up', () => {
    expect(toOrbCoords(300, 50, rect)).toEqual({ x: 1, y: 1 })
    expect(toOrbCoords(100, 250, rect)).toEqual({ x: -1, y: -1 })
  })
})

describe('rippleStrength', () => {
  it('starts at zero and rises quickly', () => {
    expect(rippleStrength(0)).toBe(0)
    expect(rippleStrength(0.06)).toBeGreaterThan(0.9)
  })

  it('fades out over time', () => {
    expect(rippleStrength(1)).toBeLessThan(rippleStrength(0.1))
    expect(rippleStrength(3)).toBeLessThan(rippleStrength(1))
  })

  it('is gone outside its lifetime', () => {
    expect(rippleStrength(-1)).toBe(0)
    expect(rippleStrength(RIPPLE_LIFETIME)).toBe(0)
    expect(rippleStrength(Number.POSITIVE_INFINITY)).toBe(0)
  })
})

describe('OrbInteraction', () => {
  it('starts at rest', () => {
    const touch = new OrbInteraction()
    expect(touch.vortex.amount).toBe(0)
    expect(touch.dent).toBe(0)
    expect(touch.ripples).toHaveLength(MAX_RIPPLES)
    expect(touch.ripples.every((ripple) => ripple.since === Number.NEGATIVE_INFINITY)).toBe(true)
  })

  it('drops a set of rings where it was tapped', () => {
    const touch = new OrbInteraction()
    touch.pointerDown(0.2, -0.3, 1000, false)
    expect(touch.ripples[0]).toEqual({ x: 0.2, y: -0.3, since: 1000 })
  })

  it('reuses the oldest rings once every slot is taken', () => {
    const touch = new OrbInteraction()
    for (let i = 0; i <= MAX_RIPPLES; i++) {
      touch.pointerDown(i / 10, 0, 1000 + i, false)
      touch.pointerUp()
    }
    expect(touch.ripples[0]).toEqual({ x: MAX_RIPPLES / 10, y: 0, since: 1000 + MAX_RIPPLES })
    expect(touch.ripples[1].since).toBe(1001)
  })

  it('dents the body on a spring that settles back', () => {
    const touch = new OrbInteraction()
    touch.pointerDown(0, 0, 0, false)
    touch.pointerUp()
    const now = run(touch, 0, 0.05)
    expect(touch.dent).toBeLessThan(0)
    run(touch, now, 3)
    expect(Math.abs(touch.dent)).toBeLessThan(1e-3)
  })

  it('jiggles along the line from the centre to the tap, then settles', () => {
    const touch = new OrbInteraction()
    touch.pointerDown(0.5, 0, 0, false)
    touch.pointerUp()
    const now = run(touch, 0, 0.05)
    const [ax, ay, amount] = touch.squashUniform()
    expect(amount).toBeGreaterThan(0)
    expect(Math.hypot(ax, ay)).toBeCloseTo(1, 6)
    // A tap on the x axis stretches along the x or y axis, never diagonally.
    expect(Math.min(Math.abs(ax), Math.abs(ay))).toBeLessThan(1e-6)
    run(touch, now, 3)
    expect(touch.squashUniform()[2]).toBeLessThan(1e-3)
  })

  it('does not stir on a click', () => {
    const touch = new OrbInteraction()
    touch.pointerDown(0.1, 0.1, 0, false)
    let now = run(touch, 0, 0.1)
    touch.pointerUp()
    now = run(touch, now, 1)
    expect(touch.isStirring(now)).toBe(false)
    expect(touch.vortex.amount).toBe(0)
  })

  it('stirs once the press is held long enough', () => {
    const touch = new OrbInteraction()
    touch.pointerDown(0.1, 0.1, 0, false)
    expect(touch.isStirring(VORTEX_HOLD_MS - 1)).toBe(false)
    expect(touch.isStirring(VORTEX_HOLD_MS + 1)).toBe(true)
    run(touch, 0, 1.5)
    expect(touch.vortex.amount).toBeGreaterThan(0.9)
    expect(touch.vortex.wind).toBeGreaterThan(1)
  })

  it('lets the vortex die down after release', () => {
    const touch = new OrbInteraction()
    touch.pointerDown(0.1, 0.1, 0, false)
    let now = run(touch, 0, 1.5)
    touch.pointerUp()
    now = run(touch, now, 6)
    expect(touch.isStirring(now)).toBe(false)
    expect(touch.vortex.amount).toBeLessThan(0.01)
    expect(Math.abs(touch.vortex.wind)).toBeLessThan(0.05)
  })

  it('follows a drag only while pressed', () => {
    const touch = new OrbInteraction()
    touch.pointerMove(0.5, 0.5)
    expect(touch.vortex.targetX).toBe(0)
    touch.pointerDown(0, 0, 0, false)
    touch.pointerMove(0.3, -0.2)
    expect(touch.vortex.targetX).toBeCloseTo(0.3)
    expect(touch.vortex.targetY).toBeCloseTo(-0.2)
  })

  it('keeps the vortex away from the rim', () => {
    const touch = new OrbInteraction()
    touch.pointerDown(0.95, 0, 0, false)
    expect(Math.hypot(touch.vortex.targetX, touch.vortex.targetY)).toBeCloseTo(VORTEX_REACH)
  })

  it('makes no waves, dent or jiggle with reduced motion', () => {
    const touch = new OrbInteraction()
    touch.pointerDown(0.4, 0.2, 0, true)
    run(touch, 0, 0.1, true)
    expect(touch.ripples.every((ripple) => ripple.since === Number.NEGATIVE_INFINITY)).toBe(true)
    expect(touch.dent).toBe(0)
    expect(touch.squashUniform()[2]).toBe(0)
    expect(touch.wobble(1, true)).toBe(0)
  })

  it('winds the vortex less with reduced motion', () => {
    const full = new OrbInteraction()
    const reduced = new OrbInteraction()
    full.pointerDown(0, 0, 0, false)
    reduced.pointerDown(0, 0, 0, true)
    run(full, 0, 3)
    run(reduced, 0, 3, true)
    expect(reduced.vortex.wind).toBeLessThan(full.vortex.wind)
  })

  it('wobbles more with the voice', () => {
    const touch = new OrbInteraction()
    expect(touch.wobble(1, false)).toBeGreaterThan(touch.wobble(0, false))
  })
})
