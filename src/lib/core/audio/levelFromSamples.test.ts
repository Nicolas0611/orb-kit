import { describe, expect, it } from 'vitest'
import { NOISE_FLOOR, levelFromSamples } from './levelFromSamples.js'

const constant = (value: number, length = 512) => new Float32Array(length).fill(value)

describe('levelFromSamples', () => {
  it('is silent for silence or no samples', () => {
    expect(levelFromSamples(constant(0), 10)).toBe(0)
    expect(levelFromSamples([], 10)).toBe(0)
  })

  it('ignores background noise below the floor', () => {
    expect(levelFromSamples(constant(NOISE_FLOOR * 0.9), 10)).toBe(0)
  })

  it('gets louder with louder audio', () => {
    const quiet = levelFromSamples(constant(0.02), 10)
    const normal = levelFromSamples(constant(0.06), 10)
    expect(quiet).toBeGreaterThan(0)
    expect(normal).toBeGreaterThan(quiet)
  })

  it('lifts normal speech well into the range', () => {
    expect(levelFromSamples(constant(0.05), 10)).toBeGreaterThan(0.5)
  })

  it('never goes above 1', () => {
    expect(levelFromSamples(constant(1), 10)).toBe(1)
  })

  it('treats negative and positive samples alike', () => {
    expect(levelFromSamples(constant(-0.05), 10)).toBe(levelFromSamples(constant(0.05), 10))
  })

  it('scales with the gain', () => {
    expect(levelFromSamples(constant(0.03), 20)).toBeGreaterThan(levelFromSamples(constant(0.03), 5))
  })
})
