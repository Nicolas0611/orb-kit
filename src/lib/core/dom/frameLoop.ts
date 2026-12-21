/** Longest step a frame may take, so a stall never makes the orb jump. */
const MAX_FRAME_SECONDS = 0.05

/**
 * Calls `onFrame` on every animation frame while `target` is on screen and
 * the page is visible, and stops spending frames otherwise. `dt` is in
 * seconds, `now` in milliseconds. Returns a function that stops the loop.
 */
export function startFrameLoop(target: Element, onFrame: (dt: number, now: number) => void): () => void {
  let raf = 0
  let last = performance.now()
  let onScreen = true

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, MAX_FRAME_SECONDS)
    last = now
    onFrame(dt, now)
  }

  const sync = () => {
    const shouldRun = onScreen && document.visibilityState === 'visible'
    if (shouldRun && !raf) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    } else if (!shouldRun && raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    sync()
  })
  intersectionObserver.observe(target)
  document.addEventListener('visibilitychange', sync)
  sync()

  return () => {
    cancelAnimationFrame(raf)
    raf = 0
    intersectionObserver.disconnect()
    document.removeEventListener('visibilitychange', sync)
  }
}
