import type { HTMLAttributes } from 'react'
import type { OrbColors, OrbLevel, OrbShape, OrbState, OrbTheme } from '../../types/orb.js'

export interface OrbProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What the agent is doing. The orb eases between states. */
  state?: OrbState
  /** Silhouette: a sphere, a glass pyramid, a pill, a living blob or a squircle. Changing it morphs smoothly. */
  shape?: OrbShape
  /** Dark: luminous ribbons in black glass. Light: tinted ribbons in clear glass. */
  theme?: OrbTheme
  /** A single CSS colour, or primary / secondary / highlight. */
  colors?: OrbColors | string
  /**
   * Voice level, 0..1. Pass a number, or a getter that is read every frame
   * (see `useAudioLevel`) so audio never re-renders React. When omitted the
   * orb plays a built-in stand-in for the speaking and listening states.
   */
  level?: OrbLevel
  /** Diameter: pixels, or any CSS length such as `100%`. */
  size?: number | string
  /** Ground glow (dark) or shadow (light) under the orb. */
  shadow?: boolean
  /** Freeze the motion. Theme and colour changes still ease. */
  paused?: boolean
  /**
   * Clicking drops water rings and jiggles the jelly shell. Holding the press
   * stirs the ribbons into a vortex around the pointer.
   */
  interactive?: boolean
  /**
   * Spacing of the water rings a click sends out, as a multiple of the
   * default: below 1 is finer and tighter, above 1 is fewer, broader rings.
   * Clamped to 0.5..3.
   */
  waveLength?: number
}
