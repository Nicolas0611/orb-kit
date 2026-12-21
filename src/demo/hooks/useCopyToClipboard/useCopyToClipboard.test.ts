import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCopyToClipboard } from './useCopyToClipboard.js'

describe('useCopyToClipboard', () => {
  const originalClipboard = navigator.clipboard

  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    Object.defineProperty(navigator, 'clipboard', { value: originalClipboard, configurable: true })
  })

  const mockClipboard = (writeText: (text: string) => Promise<void>) => {
    const spy = vi.fn(writeText)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: spy }, configurable: true })
    return spy
  }

  it('copies the text and flags it for a moment', async () => {
    const writeText = mockClipboard(() => Promise.resolve())
    const { result } = renderHook(() => useCopyToClipboard(1000))
    await act(() => result.current.copy('hello'))
    expect(writeText).toHaveBeenCalledWith('hello')
    expect(result.current.copied).toBe(true)
    act(() => vi.advanceTimersByTime(1000))
    expect(result.current.copied).toBe(false)
  })

  it('stays unflagged when the clipboard refuses', async () => {
    mockClipboard(() => Promise.reject(new Error('denied')))
    const { result } = renderHook(() => useCopyToClipboard())
    await act(() => result.current.copy('hello'))
    expect(result.current.copied).toBe(false)
  })

  it('cancels its timer on unmount', async () => {
    mockClipboard(() => Promise.resolve())
    const { result, unmount } = renderHook(() => useCopyToClipboard())
    await act(() => result.current.copy('hello'))
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
