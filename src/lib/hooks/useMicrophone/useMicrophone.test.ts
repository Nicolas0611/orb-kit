import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useMicrophone } from './useMicrophone.js'

describe('useMicrophone', () => {
  const originalMediaDevices = navigator.mediaDevices

  afterEach(() => {
    Object.defineProperty(navigator, 'mediaDevices', { value: originalMediaDevices, configurable: true })
  })

  function mockGetUserMedia(impl: () => Promise<MediaStream>) {
    const getUserMedia = vi.fn(impl)
    Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia }, configurable: true })
    return getUserMedia
  }

  it('starts inactive', () => {
    const { result } = renderHook(() => useMicrophone())
    expect(result.current.active).toBe(false)
    expect(result.current.stream).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('asks for audio on start and stops every track on stop', async () => {
    const track = { stop: vi.fn() }
    const stream = { getTracks: () => [track] } as unknown as MediaStream
    const getUserMedia = mockGetUserMedia(() => Promise.resolve(stream))

    const { result } = renderHook(() => useMicrophone())
    await act(() => result.current.start())
    expect(getUserMedia).toHaveBeenCalledWith({ audio: true })
    expect(result.current.active).toBe(true)
    expect(result.current.stream).toBe(stream)

    act(() => result.current.stop())
    expect(track.stop).toHaveBeenCalled()
    expect(result.current.active).toBe(false)
  })

  it('releases the previous stream when started twice', async () => {
    const first = { stop: vi.fn() }
    const second = { stop: vi.fn() }
    const streams = [first, second].map((track) => ({ getTracks: () => [track] }) as unknown as MediaStream)
    mockGetUserMedia(() => Promise.resolve(streams.shift()!))
    const { result } = renderHook(() => useMicrophone())
    await act(() => result.current.start())
    await act(() => result.current.start())
    expect(first.stop).toHaveBeenCalled()
    expect(second.stop).not.toHaveBeenCalled()
  })

  it('stops the microphone when the component goes away', async () => {
    const track = { stop: vi.fn() }
    mockGetUserMedia(() => Promise.resolve({ getTracks: () => [track] } as unknown as MediaStream))
    const { result, unmount } = renderHook(() => useMicrophone())
    await act(() => result.current.start())
    unmount()
    expect(track.stop).toHaveBeenCalled()
  })

  it('explains a blocked microphone', async () => {
    mockGetUserMedia(() => Promise.reject(Object.assign(new Error('denied'), { name: 'NotAllowedError' })))
    const { result } = renderHook(() => useMicrophone())
    await act(() => result.current.start())
    await waitFor(() => expect(result.current.error).toBe('Microphone access was blocked.'))
    expect(result.current.active).toBe(false)
  })

  it('explains a missing microphone', async () => {
    mockGetUserMedia(() => Promise.reject(Object.assign(new Error('none'), { name: 'NotFoundError' })))
    const { result } = renderHook(() => useMicrophone())
    await act(() => result.current.start())
    expect(result.current.error).toBe('No microphone available.')
  })
})
