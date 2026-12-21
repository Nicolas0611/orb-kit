import type { OrbColors, OrbLevel, OrbShape, OrbState, OrbTheme } from '../../lib/index.js'

/** What every orb on the page shares, so they always look alike. */
export interface OrbLook {
  state: OrbState
  theme: OrbTheme
  shape: OrbShape
  colors: Required<OrbColors>
  level: OrbLevel | undefined
}
