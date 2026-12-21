import { useMemo } from 'react'
import { colorsKey, resolveColors } from '../../core/color/color.js'
import type { OrbColors, RGB } from '../../types/orb.js'

/**
 * The three colours the shader needs, filled in from the `colors` prop.
 * Re-resolved only when a colour value changes, not on every new object.
 */
export function useOrbColors(colors: OrbColors | string | undefined): readonly [RGB, RGB, RGB] {
  const key = colorsKey(colors)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` captures every value of `colors`
  return useMemo(() => resolveColors(colors), [key])
}
