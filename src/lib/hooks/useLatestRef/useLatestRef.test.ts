import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useLatestRef } from './useLatestRef.js'

describe('useLatestRef', () => {
  it('starts with the first value', () => {
    const { result } = renderHook(() => useLatestRef(1))
    expect(result.current.current).toBe(1)
  })

  it('follows every new value with the same ref', () => {
    const { result, rerender } = renderHook(({ value }) => useLatestRef(value), { initialProps: { value: 'a' } })
    const ref = result.current
    rerender({ value: 'b' })
    expect(result.current).toBe(ref)
    expect(ref.current).toBe('b')
  })
})
