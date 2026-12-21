import { describe, expect, it } from 'vitest'
import { formatClock } from './formatClock.js'

describe('formatClock', () => {
  it('pads minutes and seconds to two digits', () => {
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(7)).toBe('00:07')
    expect(formatClock(134)).toBe('02:14')
  })

  it('keeps counting minutes past an hour', () => {
    expect(formatClock(3725)).toBe('62:05')
  })
})
