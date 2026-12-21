import { describe, expect, it } from 'vitest'
import { ORB_PALETTES } from '../../../lib/index.js'
import { PALETTE_NAMES, findPalette } from './findPalette.js'

describe('findPalette', () => {
  it.each(PALETTE_NAMES)('finds the %s palette', (name) => {
    expect(findPalette({ ...ORB_PALETTES[name] })).toBe(name)
  })

  it('finds nothing once a colour is changed', () => {
    expect(findPalette({ ...ORB_PALETTES.azure, highlight: '#000000' })).toBeUndefined()
  })
})
