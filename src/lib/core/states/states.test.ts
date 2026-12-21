import { describe, expect, it } from 'vitest'
import { ORB_STATES, STATE_PARAMS, syntheticLevel } from './states.js'

describe('STATE_PARAMS', () => {
  it('describes every state with the same parameters', () => {
    const keys = Object.keys(STATE_PARAMS.idle).sort()
    for (const state of ORB_STATES) {
      expect(Object.keys(STATE_PARAMS[state]).sort()).toEqual(keys)
    }
  })

  it('only uses finite numbers', () => {
    for (const state of ORB_STATES) {
      for (const value of Object.values(STATE_PARAMS[state])) {
        expect(Number.isFinite(value)).toBe(true)
      }
    }
  })

  it('keeps 0..1 parameters in range', () => {
    for (const state of ORB_STATES) {
      const { reactivity, ring, fill, spread } = STATE_PARAMS[state]
      for (const value of [reactivity, ring, fill, spread]) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(1)
      }
    }
  })

  it('gives each state its own look', () => {
    expect(STATE_PARAMS.thinking.ring).toBe(1)
    expect(STATE_PARAMS.speaking.fill).toBe(1)
    expect(STATE_PARAMS.idle.speed).toBeLessThan(STATE_PARAMS.listening.speed)
  })

  it('only lets the voice drive listening and speaking', () => {
    expect(STATE_PARAMS.idle.reactivity).toBe(0)
    expect(STATE_PARAMS.thinking.reactivity).toBe(0)
    expect(STATE_PARAMS.listening.reactivity).toBeGreaterThan(0)
    expect(STATE_PARAMS.speaking.reactivity).toBeGreaterThan(0)
  })
})

describe('syntheticLevel', () => {
  const samples = (state: Parameters<typeof syntheticLevel>[0]) =>
    Array.from({ length: 2000 }, (_, i) => syntheticLevel(state, i * 0.013))

  it.each(ORB_STATES)('stays within 0..1 for %s', (state) => {
    for (const level of samples(state)) {
      expect(level).toBeGreaterThanOrEqual(0)
      expect(level).toBeLessThanOrEqual(1)
    }
  })

  it('is silent while idle or thinking', () => {
    expect(samples('idle').every((level) => level === 0)).toBe(true)
    expect(samples('thinking').every((level) => level === 0)).toBe(true)
  })

  it('moves while speaking, with pauses between phrases', () => {
    const levels = samples('speaking')
    expect(Math.max(...levels)).toBeGreaterThan(0.5)
    expect(levels.some((level) => level === 0)).toBe(true)
  })

  it('is deterministic', () => {
    expect(syntheticLevel('speaking', 3.21)).toBe(syntheticLevel('speaking', 3.21))
  })
})
