import { CANVAS_PAD } from '../../constants/orb.js'

/**
 * The canvas the orb draws into: larger than the orb by CANVAS_PAD so the
 * glow has room, centred on it, and invisible to pointer events and layout.
 */
export function createOrbCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, {
    position: 'absolute',
    width: `${CANVAS_PAD * 100}%`,
    height: `${CANVAS_PAD * 100}%`,
    left: `${((1 - CANVAS_PAD) / 2) * 100}%`,
    top: `${((1 - CANVAS_PAD) / 2) * 100}%`,
    pointerEvents: 'none',
    display: 'block',
  })
  return canvas
}
