import { Color, SRGBColorSpace } from 'three'
import { DEFAULT_COLORS } from '../../constants/palettes.js'
import type { OrbColors, RGB } from '../../types/orb.js'

const scratch = new Color()

function readRGB(color: Color): RGB {
  const out = { r: 0, g: 0, b: 0 }
  color.getRGB(out, SRGBColorSpace)
  return [out.r, out.g, out.b]
}

/** Any CSS colour three.js understands (hex, rgb(), hsl(), names) as sRGB channels. */
export function toRGB(css: string): RGB {
  return readRGB(scratch.set(css))
}

/** A deeper, slightly shifted tone of a colour, for the back ribbons. */
export function deriveSecondary(css: string): RGB {
  const hsl = { h: 0, s: 0, l: 0 }
  scratch.set(css).getHSL(hsl, SRGBColorSpace)
  scratch.setHSL((hsl.h + 0.035) % 1, Math.min(1, hsl.s * 1.05), hsl.l * 0.62, SRGBColorSpace)
  return readRGB(scratch)
}

/** The three colours the shader needs, filling in whatever was left out. */
export function resolveColors(colors: OrbColors | string | undefined): [RGB, RGB, RGB] {
  const c: OrbColors = typeof colors === 'string' ? { primary: colors } : (colors ?? DEFAULT_COLORS)
  return [
    toRGB(c.primary),
    c.secondary ? toRGB(c.secondary) : deriveSecondary(c.primary),
    toRGB(c.highlight ?? DEFAULT_COLORS.highlight),
  ]
}

/** A stable key for a colours prop, so a new object with the same values is not a change. */
export function colorsKey(colors: OrbColors | string | undefined): string {
  if (colors === undefined) return ''
  if (typeof colors === 'string') return colors
  return `${colors.primary}|${colors.secondary ?? ''}|${colors.highlight ?? ''}`
}

/** The primary colour of a colours prop, for the CSS fallback. */
export function primaryColor(colors: OrbColors | string | undefined): string {
  if (colors === undefined) return DEFAULT_COLORS.primary
  return typeof colors === 'string' ? colors : colors.primary
}
