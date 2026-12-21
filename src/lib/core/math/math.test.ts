import { describe, expect, it } from 'vitest'
import { clamp, clamp01, ease } from './math.js'

describe('clamp', () => {
  it('keeps values inside the range', () => {
    expect(clamp(5, 0, 10)).toBe(5)
  })

  it('pins values outside the range to its edges', () => {
    expect(clamp(-3, 0, 10)).toBe(0)
    expect(clamp(42, 0, 10)).toBe(10)
  })

  it('clamp01 clamps to 0..1', () => {
    expect(clamp01(-0.2)).toBe(0)
    expect(clamp01(0.4)).toBe(0.4)
    expect(clamp01(1.7)).toBe(1)
  })
})

describe('ease', () => {
  it('does not move when no time has passed', () => {
    expect(ease(0, 5)).toBe(0)
  })

  it('stays between 0 and 1', () => {
    for (const dt of [0.001, 0.016, 0.05, 1, 10]) {
      const k = ease(dt, 4)
      expect(k).toBeGreaterThan(0)
      expect(k).toBeLessThanOrEqual(1)
    }
  })

  it('looks the same at any frame rate', () => {
    // Two 30 fps steps cover the same distance as one 15 fps step.
    const rate = 3
    let a = 0
    for (let i = 0; i < 2; i++) a += (1 - a) * ease(1 / 30, rate)
    const b = ease(1 / 15, rate)
    expect(a).toBeCloseTo(b, 10)
  })
})
