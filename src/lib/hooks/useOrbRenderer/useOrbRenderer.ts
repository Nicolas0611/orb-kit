import { useEffect, useState, type RefObject } from 'react'
import { MAX_DPR, REDUCED_MOTION_QUERY } from '../../constants/orb.js'
import { bindOrbPointer } from '../../core/dom/bindOrbPointer.js'
import { createOrbCanvas } from '../../core/dom/createOrbCanvas.js'
import { startFrameLoop } from '../../core/dom/frameLoop.js'
import { observeWidth } from '../../core/dom/observeWidth.js'
import { OrbMotion } from '../../core/motion/OrbMotion.js'
import { createOrbScene, type OrbScene } from '../../core/scene/createOrbScene.js'
import type { OrbLiveProps } from '../../types/orb.js'

export interface OrbRenderer {
  /** True when WebGL could not start; render a fallback instead. */
  failed: boolean
}

/**
 * Draws the orb into a canvas inside `hostRef`, once per frame, from the
 * props in `propsRef`. Starts once on mount and never restarts: prop changes
 * are read from the ref by the next frame. Cleans up everything on unmount.
 */
export function useOrbRenderer(hostRef: RefObject<HTMLElement | null>, propsRef: RefObject<OrbLiveProps>): OrbRenderer {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const canvas = createOrbCanvas()
    let scene: OrbScene
    try {
      scene = createOrbScene(canvas)
    } catch {
      // WebGL is unavailable (old browser, blocked GPU, too many contexts):
      // show the fallback. This runs once, on mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFailed(true)
      return
    }
    host.appendChild(canvas)

    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
    const motion = new OrbMotion(propsRef.current)

    const stopWatchingSize = observeWidth(host, (width) =>
      scene.resize(width, Math.min(window.devicePixelRatio || 1, MAX_DPR)),
    )
    const unbindPointer = bindOrbPointer(host, motion.touch, () => propsRef.current, reducedMotion)
    const stopLoop = startFrameLoop(host, (dt, now) => {
      scene.draw(motion.step(dt, now, propsRef.current, reducedMotion.matches))
    })

    return () => {
      stopLoop()
      unbindPointer()
      stopWatchingSize()
      scene.dispose()
      canvas.remove()
    }
  }, [hostRef, propsRef])

  return { failed }
}
