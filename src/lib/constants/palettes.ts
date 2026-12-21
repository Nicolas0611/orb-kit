import type { OrbColors } from '../types/orb.js'

/** Ready-made colour sets. Any CSS colour works; these are just good starts. */
export const ORB_PALETTES = {
  azure: { primary: '#4d8ef7', secondary: '#2456c8', highlight: '#ffffff' },
  iris: { primary: '#8b7bf5', secondary: '#4b3fd1', highlight: '#f4f1ff' },
  jade: { primary: '#2fc79a', secondary: '#0c7f86', highlight: '#f0fff9' },
  ember: { primary: '#ff8a3d', secondary: '#d9361e', highlight: '#fff6e6' },
  rose: { primary: '#f4689c', secondary: '#b62a86', highlight: '#fff0f6' },
  mono: { primary: '#b8bcc6', secondary: '#6c717d', highlight: '#ffffff' },
} satisfies Record<string, Required<OrbColors>>

export type OrbPaletteName = keyof typeof ORB_PALETTES

/** The colours an orb uses when none are given. */
export const DEFAULT_COLORS: Required<OrbColors> = ORB_PALETTES.azure
