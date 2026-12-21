import { renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { levelFromSamples } from '../../core/audio/levelFromSamples.js'
import { useAudioLevel } from './useAudioLevel.js'

const constant = (value: number, length = 512) => new Float32Array(length).fill(value)

describe('useAudioLevel', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns a getter that reads 0 while there is no stream', () => {
    const { result } = renderHook(() => useAudioLevel(null))
    expect(result.current()).toBe(0)
  })

  it('measures the stream and closes the audio context afterwards', () => {
    const close = vi.fn(() => Promise.resolve())
    const disconnect = vi.fn()
    class FakeAudioContext {
      createMediaStreamSource() {
        return { connect: vi.fn(), disconnect }
      }
      createAnalyser() {
        return {
          fftSize: 0,
          smoothingTimeConstant: 0,
          getFloatTimeDomainData: (buffer: Float32Array) => buffer.fill(0.05),
        }
      }
      resume() {
        return Promise.resolve()
      }
      close = close
    }
    vi.stubGlobal('AudioContext', FakeAudioContext)

    const stream = {} as MediaStream
    const { result, unmount } = renderHook(() => useAudioLevel(stream))
    expect(result.current()).toBe(levelFromSamples(constant(0.05), 10))

    unmount()
    expect(disconnect).toHaveBeenCalled()
    expect(close).toHaveBeenCalled()
  })

  it('keeps the same getter across renders', () => {
    const { result, rerender } = renderHook(({ gain }) => useAudioLevel(null, { gain }), { initialProps: { gain: 4 } })
    const first = result.current
    rerender({ gain: 8 })
    expect(result.current).toBe(first)
  })
})
