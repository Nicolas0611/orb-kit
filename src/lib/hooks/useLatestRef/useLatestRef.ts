import { useRef, type RefObject } from 'react'
import { useIsomorphicLayoutEffect } from '../useIsomorphicLayoutEffect/useIsomorphicLayoutEffect.js'

/**
 * A ref that always holds the latest value, for code that runs outside
 * render (an animation frame, an event listener) and must not restart when
 * the value changes. Updated after commit, so render stays pure.
 */
export function useLatestRef<T>(value: T): RefObject<T> {
  const ref = useRef(value)
  useIsomorphicLayoutEffect(() => {
    ref.current = value
  })
  return ref
}
