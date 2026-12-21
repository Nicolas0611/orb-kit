import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ORB_PALETTES } from '../../../lib/index.js'
import { usePlayground } from './usePlayground.js'

describe('usePlayground', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('starts listening, as a sphere, in the azure palette', () => {
    const { result } = renderHook(() => usePlayground())
    expect(result.current.look.state).toBe('listening')
    expect(result.current.look.shape).toBe('sphere')
    expect(result.current.activePalette).toBe('azure')
    expect(result.current.look.level).toBeUndefined()
  })

  it('starts in the theme the system prefers', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('light'), media: query }))
    const { result } = renderHook(() => usePlayground())
    expect(result.current.look.theme).toBe('light')
  })

  it('toggles the theme', () => {
    const { result } = renderHook(() => usePlayground())
    act(() => result.current.toggleTheme())
    expect(result.current.look.theme).toBe('light')
    act(() => result.current.toggleTheme())
    expect(result.current.look.theme).toBe('dark')
  })

  it('tracks the palette and loses it when a colour is edited', () => {
    const { result } = renderHook(() => usePlayground())
    act(() => result.current.setColors(ORB_PALETTES.ember))
    expect(result.current.activePalette).toBe('ember')
    act(() => result.current.setColors({ ...ORB_PALETTES.ember, primary: '#000000' }))
    expect(result.current.activePalette).toBeUndefined()
  })

  it('keeps the snippet in step with the settings', () => {
    const { result } = renderHook(() => usePlayground())
    act(() => {
      result.current.setShape('pyramid')
      result.current.setWaveLength(2)
    })
    expect(result.current.snippet).toContain('shape="pyramid"')
    expect(result.current.snippet).toContain('waveLength={2}')
  })
})
