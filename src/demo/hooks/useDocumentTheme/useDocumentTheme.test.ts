import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { OrbTheme } from '../../../lib/index.js'
import { useDocumentTheme } from './useDocumentTheme.js'

describe('useDocumentTheme', () => {
  it('follows the theme on the document element', () => {
    const { rerender } = renderHook(({ theme }: { theme: OrbTheme }) => useDocumentTheme(theme), {
      initialProps: { theme: 'dark' },
    })
    expect(document.documentElement.dataset.theme).toBe('dark')
    rerender({ theme: 'light' })
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
