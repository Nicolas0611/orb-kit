import type { OrbState } from '../../types/orb.js'

export const ORB_STATES: readonly OrbState[] = ['listening', 'thinking', 'speaking', 'idle']

/** What a state looks like. The orb eases between these, it never cuts. */
export interface OrbStateParams {
  /** Flow speed of the ribbons. */
  speed: number
  /** Swirl speed in radians per second. */
  spin: number
  /** How much the swirl spirals toward the centre. */
  twist: number
  /** Domain-warp amount: higher is more turbulent. */
  warp: number
  /** Ribbon brightness. */
  intensity: number
  /** How much of the sphere the ribbons fill, 0..1. */
  spread: number
  /** Breathing amplitude of the sphere. */
  breath: number
  /** How strongly the voice level drives the orb, 0..1. */
  reactivity: number
  /** 0..1: the ink gathers into a tilted ring instead of loose ribbons. */
  ring: number
  /** 0..1: broad bands that tile the whole sphere instead of drifting in and out. */
  fill: number
}

export const STATE_PARAMS: Record<OrbState, OrbStateParams> = {
  // Resting: a small, pale cloud that barely moves. The sphere breathes.
  idle: {
    speed: 0.07,
    spin: 0,
    twist: 0,
    warp: 0.5,
    intensity: 0.66,
    spread: 0.46,
    breath: 0.016,
    reactivity: 0,
    ring: 0,
    fill: 0,
  },
  // Attentive: loose ribbons drifting in the middle, stirred by the voice.
  listening: {
    speed: 0.3,
    spin: 0,
    twist: 0,
    warp: 0.9,
    intensity: 0.95,
    spread: 0.6,
    breath: 0.006,
    reactivity: 0.9,
    ring: 0,
    fill: 0,
  },
  // Working: the ink pulls into a dense ring that keeps turning.
  thinking: {
    speed: 0.55,
    spin: 0.9,
    twist: 0.3,
    warp: 1.2,
    intensity: 1.15,
    spread: 0.5,
    breath: 0.004,
    reactivity: 0,
    ring: 1,
    fill: 0,
  },
  // Talking: broad bands fill the whole sphere and pulse with the voice.
  speaking: {
    speed: 0.5,
    spin: 0.06,
    twist: 0.12,
    warp: 1.05,
    intensity: 1.15,
    spread: 0.98,
    breath: 0.004,
    reactivity: 1,
    ring: 0,
    fill: 1,
  },
}

/**
 * Stand-in voice level for when no `level` prop is given, so the orb still
 * reads as speaking or listening without any audio wired up.
 */
export function syntheticLevel(state: OrbState, t: number): number {
  if (state === 'speaking') {
    const syllables = Math.sin(t * 7.3) * 0.5 + 0.5
    const stress = 0.55 + 0.45 * Math.sin(t * 2.1 + 1.3)
    const phrase = Math.sin(t * 0.9) + Math.sin(t * 0.37) * 0.5 + 0.6
    const gate = Math.min(1, Math.max(0, (phrase + 0.2) / 0.5))
    return syllables * stress * gate
  }
  if (state === 'listening') {
    return 0.16 + 0.12 * Math.sin(t * 1.7) * Math.sin(t * 0.6)
  }
  return 0
}
