import type { OrbShape } from '../../types/orb.js'
import { toOrbCoords, type OrbInteraction } from '../interaction/interaction.js'
import { insideShape } from '../shape/shape.js'

export interface OrbPointerConfig {
  interactive: boolean
  shape: OrbShape
}

/**
 * Feeds pointer events on the orb's element into its touch physics. Presses
 * outside the shape, with a non-primary mouse button, or while not
 * interactive are ignored. Returns a function that removes the listeners.
 */
export function bindOrbPointer(
  host: HTMLElement,
  touch: OrbInteraction,
  getConfig: () => OrbPointerConfig,
  reducedMotion: { readonly matches: boolean },
): () => void {
  const coords = (event: PointerEvent) => toOrbCoords(event.clientX, event.clientY, host.getBoundingClientRect())

  const onPointerDown = (event: PointerEvent) => {
    const { interactive, shape } = getConfig()
    if (!interactive || (event.pointerType === 'mouse' && event.button !== 0)) return
    const { x, y } = coords(event)
    if (!insideShape(x, y, shape)) return
    touch.pointerDown(x, y, performance.now(), reducedMotion.matches)
    try {
      host.setPointerCapture(event.pointerId)
    } catch {
      // Synthetic events have no capturable pointer; the interaction still works.
    }
  }
  const onPointerMove = (event: PointerEvent) => {
    const { x, y } = coords(event)
    touch.pointerMove(x, y)
  }
  const onPointerUp = () => touch.pointerUp()

  host.addEventListener('pointerdown', onPointerDown)
  host.addEventListener('pointermove', onPointerMove)
  host.addEventListener('pointerup', onPointerUp)
  host.addEventListener('pointercancel', onPointerUp)
  return () => {
    host.removeEventListener('pointerdown', onPointerDown)
    host.removeEventListener('pointermove', onPointerMove)
    host.removeEventListener('pointerup', onPointerUp)
    host.removeEventListener('pointercancel', onPointerUp)
  }
}
