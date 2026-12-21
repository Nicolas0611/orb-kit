import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { resolveColors } from '../../core/color/color.js'
import type { OrbColors } from '../../types/orb.js'
import { useOrbColors } from './useOrbColors.js'

describe('useOrbColors', () => {
  it('resolves the colours', () => {
    const { result } = renderHook(() => useOrbColors('#ff8a3d'))
    expect(result.current).toEqual(resolveColors('#ff8a3d'))
  })

  it('keeps the same result for a new object with the same colours', () => {
    const { result, rerender } = renderHook(({ colors }: { colors: OrbColors }) => useOrbColors(colors), {
      initialProps: { colors: { primary: '#123456' } },
    })
    const first = result.current
    rerender({ colors: { primary: '#123456' } })
    expect(result.current).toBe(first)
  })

  it('updates when a colour changes', () => {
    const { result, rerender } = renderHook(({ colors }: { colors: string }) => useOrbColors(colors), {
      initialProps: { colors: '#123456' },
    })
    const first = result.current
    rerender({ colors: '#654321' })
    expect(result.current).not.toBe(first)
    expect(result.current).toEqual(resolveColors('#654321'))
  })
})
