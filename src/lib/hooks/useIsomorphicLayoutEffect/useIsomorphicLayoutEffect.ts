import { useEffect, useLayoutEffect } from 'react'

/**
 * useLayoutEffect in the browser, useEffect on the server, where layout
 * effects never run and older React versions warn about them.
 */
export const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
