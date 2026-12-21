import type { CSSProperties } from 'react'
import type { OrbShape, OrbTheme } from '../../types/orb.js'

/** The orb element's own style: a square of the given size. */
export function hostStyle(size: number | string, interactive: boolean): CSSProperties {
  return {
    position: 'relative',
    width: size,
    aspectRatio: '1 / 1',
    flex: 'none',
    ...(interactive
      ? { cursor: 'pointer', touchAction: 'manipulation', WebkitTapHighlightColor: 'transparent' }
      : null),
  }
}

/** Flat CSS stand-in for browsers without WebGL. */
export function fallbackStyle(primary: string, theme: OrbTheme, shape: OrbShape): CSSProperties {
  return {
    borderRadius: shape === 'squircle' ? '32%' : shape === 'pyramid' ? '18%' : '50%',
    ...(shape === 'pyramid' ? { clipPath: 'polygon(50% 5%, 98% 95%, 2% 95%)' } : null),
    ...(shape === 'pill' ? { clipPath: 'inset(21% 0 round 999px)' } : null),
    background:
      theme === 'light'
        ? `radial-gradient(circle at 45% 45%, ${primary} 0%, #ffffff 62%, #d4d4d4 100%)`
        : `radial-gradient(circle at 45% 45%, ${primary} 0%, #0a0a0c 62%)`,
  }
}
