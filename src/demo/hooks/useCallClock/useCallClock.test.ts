import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCallClock } from './useCallClock.js'

describe('useCallClock', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts at the given time and ticks every second', () => {
    const { result } = renderHook(() => useCallClock(58))
    expect(result.current).toBe('00:58')
    act(() => vi.advanceTimersByTime(3000))
    expect(result.current).toBe('01:01')
  })

  it('stops ticking on unmount', () => {
    const { unmount } = renderHook(() => useCallClock(0))
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
