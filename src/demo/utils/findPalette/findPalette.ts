import { ORB_PALETTES, type OrbColors, type OrbPaletteName } from '../../../lib/index.js'

export const PALETTE_NAMES = Object.keys(ORB_PALETTES) as OrbPaletteName[]

/** The ready-made palette these colours match exactly, if any. */
export function findPalette(colors: Required<OrbColors>): OrbPaletteName | undefined {
  return PALETTE_NAMES.find((name) => {
    const p = ORB_PALETTES[name]
    return p.primary === colors.primary && p.secondary === colors.secondary && p.highlight === colors.highlight
  })
}
