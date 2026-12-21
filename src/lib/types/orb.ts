/** What the agent is doing. The orb eases between states. */
export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking'

/** Dark: luminous ribbons in black glass. Light: tinted ribbons in clear glass. */
export type OrbTheme = 'dark' | 'light'

/** The orb's silhouette. Every shape keeps the same glass, ink and effects. */
export type OrbShape = 'sphere' | 'pyramid' | 'pill' | 'blob' | 'squircle'

export interface OrbColors {
  /** Main ribbon and glow colour. */
  primary: string
  /** Deeper tone for the back ribbons. Derived from `primary` when omitted. */
  secondary?: string
  /** Hot spots and the lit rim. Defaults to white. */
  highlight?: string
}

/** A voice level, 0..1: a number, or a getter read once per frame. */
export type OrbLevel = number | (() => number)

/** An sRGB colour with channels in 0..1. */
export type RGB = [number, number, number]

/**
 * The props the render loop reads every frame. Internal: kept in a ref so a
 * prop change never restarts WebGL.
 */
export interface OrbLiveProps {
  state: OrbState
  theme: OrbTheme
  shape: OrbShape
  rgb: readonly [RGB, RGB, RGB]
  level: OrbLevel | undefined
  shadow: boolean
  paused: boolean
  interactive: boolean
  waveLength: number
}
