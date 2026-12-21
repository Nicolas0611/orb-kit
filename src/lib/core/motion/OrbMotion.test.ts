import { describe, expect, it } from 'vitest'
import { MAX_WAVE_LENGTH, MIN_WAVE_LENGTH } from '../../constants/orb.js'
import type { OrbLiveProps } from '../../types/orb.js'
import { resolveColors } from '../color/color.js'
import { SHAPE_WEIGHTS } from '../shape/shape.js'
import { STATE_PARAMS } from '../states/states.js'
import { OrbMotion } from './OrbMotion.js'

const FRAME = 1 / 60

const props = (overrides: Partial<OrbLiveProps> = {}): OrbLiveProps => ({
  state: 'idle',
  theme: 'dark',
  shape: 'sphere',
  rgb: resolveColors('#4d8ef7'),
  level: 0,
  shadow: true,
  paused: false,
  interactive: true,
  waveLength: 1,
  ...overrides,
})

/** Steps `seconds` of frames and returns the last frame. */
function run(motion: OrbMotion, p: OrbLiveProps, seconds: number, reducedMotion = false) {
  let frame = motion.step(FRAME, FRAME * 1000, p, reducedMotion)
  for (let t = FRAME; t < seconds; t += FRAME) frame = motion.step(FRAME, (t + FRAME) * 1000, p, reducedMotion)
  return frame
}

describe('OrbMotion', () => {
  it('starts from the initial theme, shadow, shape and colours', () => {
    const initial = props({ theme: 'light', shadow: false, shape: 'pill', rgb: resolveColors('#ff0000') })
    const frame = new OrbMotion(initial).step(0, 0, initial, false)
    expect(frame.theme).toBe(1)
    expect(frame.shadow).toBe(0)
    expect(frame.shape).toEqual([...SHAPE_WEIGHTS.pill])
    expect(frame.colors).toEqual(initial.rgb)
  })

  it('eases into a new state instead of cutting', () => {
    const motion = new OrbMotion(props({ state: 'idle' }))
    const thinking = props({ state: 'thinking' })
    const first = motion.step(FRAME, 16, thinking, false).ring
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(0.2)
    expect(run(motion, thinking, 4).ring).toBeCloseTo(STATE_PARAMS.thinking.ring, 3)
  })

  it('keeps the flow moving, faster with the voice', () => {
    const quiet = run(new OrbMotion(props()), props({ state: 'speaking', level: 0 }), 1).flow
    const loud = run(new OrbMotion(props()), props({ state: 'speaking', level: 1 }), 1).flow
    expect(quiet).toBeGreaterThan(0)
    expect(loud).toBeGreaterThan(quiet)
  })

  it('stops the flow and the clock while paused', () => {
    const frame = run(new OrbMotion(props()), props({ paused: true }), 1)
    expect(frame.flow).toBe(0)
    expect(frame.time).toBe(0)
  })

  it('reads a level getter once per step', () => {
    let calls = 0
    const p = props({ state: 'listening', level: () => (calls++, 0.5) })
    const motion = new OrbMotion(p)
    for (let i = 1; i <= 30; i++) motion.step(FRAME, i * 16, p, false)
    expect(calls).toBe(30)
  })

  it('smooths the voice: quick to rise, slower to fall', () => {
    // Start in speaking, so the state's reactivity is already full.
    const motion = new OrbMotion(props({ state: 'speaking' }))
    const rise = run(motion, props({ state: 'speaking', level: 1 }), 0.1).level
    const peak = run(motion, props({ state: 'speaking', level: 1 }), 1).level
    const fall = run(motion, props({ state: 'speaking', level: 0 }), 0.1).level
    expect(rise).toBeGreaterThan(0.5)
    expect(peak - fall).toBeLessThan(rise)
  })

  it('ignores the voice in states that do not listen', () => {
    expect(run(new OrbMotion(props()), props({ state: 'thinking', level: 1 }), 2).level).toBeCloseTo(0, 3)
  })

  it('clamps levels outside 0..1', () => {
    const frame = run(new OrbMotion(props()), props({ state: 'speaking', level: 7 }), 2)
    expect(frame.level).toBeLessThanOrEqual(STATE_PARAMS.speaking.reactivity + 1e-9)
  })

  it('morphs theme, shadow, shape and colours toward the props', () => {
    const motion = new OrbMotion(props())
    const target = props({ theme: 'light', shadow: false, shape: 'pyramid', rgb: resolveColors('#ff0000') })
    const halfway = motion.step(FRAME * 6, 100, target, false)
    expect(halfway.theme).toBeGreaterThan(0)
    expect(halfway.theme).toBeLessThan(1)
    const settled = run(motion, target, 4)
    expect(settled.theme).toBeCloseTo(1, 4)
    expect(settled.shadow).toBeCloseTo(0, 4)
    settled.shape.forEach((w, i) => expect(w).toBeCloseTo(SHAPE_WEIGHTS.pyramid[i], 4))
    settled.colors[0].forEach((c, i) => expect(c).toBeCloseTo(target.rgb[0][i], 4))
  })

  it('clamps the wave length', () => {
    expect(run(new OrbMotion(props()), props({ waveLength: 0.01 }), FRAME).waveLength).toBe(MIN_WAVE_LENGTH)
    expect(run(new OrbMotion(props()), props({ waveLength: 99 }), FRAME).waveLength).toBe(MAX_WAVE_LENGTH)
  })

  it('passes taps through to the water rings', () => {
    const p = props()
    const motion = new OrbMotion(p)
    motion.touch.pointerDown(0.2, -0.1, 0, false)
    const frame = motion.step(FRAME, 100, p, false)
    expect(frame.ripples[0][0]).toBe(0.2)
    expect(frame.ripples[0][1]).toBe(-0.1)
    expect(frame.ripples[0][2]).toBeCloseTo(0.1)
    expect(frame.ripples[0][3]).toBeGreaterThan(0)
  })

  it('breathes less with reduced motion', () => {
    const p = props({ state: 'idle' })
    const swing = (reduced: boolean) => {
      const motion = new OrbMotion(p)
      const scales: number[] = []
      for (let i = 1; i < 600; i++) scales.push(motion.step(FRAME, i * 16, p, reduced).scale)
      return Math.max(...scales) - Math.min(...scales)
    }
    expect(swing(true)).toBeLessThan(swing(false))
  })
})
