import { describe, expect, it } from 'vitest'
import { DEFAULT_COLORS } from '../../constants/palettes.js'
import type { RGB } from '../../types/orb.js'
import { colorsKey, deriveSecondary, primaryColor, resolveColors, toRGB } from './color.js'

// three.js converts through linear space, so channels can be off by a rounding error.
function expectRGB(actual: RGB, expected: RGB) {
  actual.forEach((channel, i) => expect(channel).toBeCloseTo(expected[i], 4))
}

describe('toRGB', () => {
  it('reads hex colours as sRGB channels in 0..1', () => {
    expectRGB(toRGB('#ff0000'), [1, 0, 0])
    expectRGB(toRGB('#000000'), [0, 0, 0])
    expectRGB(toRGB('#808080'), [128 / 255, 128 / 255, 128 / 255])
  })

  it('understands other CSS colour syntaxes', () => {
    expectRGB(toRGB('white'), [1, 1, 1])
    expectRGB(toRGB('rgb(0, 255, 0)'), [0, 1, 0])
  })
})

describe('deriveSecondary', () => {
  it('is darker than the colour it comes from', () => {
    const luma = ([r, g, b]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b
    for (const css of ['#4d8ef7', '#ff8a3d', '#2fc79a']) {
      expect(luma(deriveSecondary(css))).toBeLessThan(luma(toRGB(css)))
    }
  })

  it('keeps every channel in range', () => {
    for (const channel of deriveSecondary('#ffffff')) {
      expect(channel).toBeGreaterThanOrEqual(0)
      expect(channel).toBeLessThanOrEqual(1)
    }
  })
})

describe('resolveColors', () => {
  it('uses the defaults when nothing is given', () => {
    expect(resolveColors(undefined)).toEqual([
      toRGB(DEFAULT_COLORS.primary),
      toRGB(DEFAULT_COLORS.secondary),
      toRGB(DEFAULT_COLORS.highlight),
    ])
  })

  it('treats a string as the primary colour and fills in the rest', () => {
    const [primary, secondary, highlight] = resolveColors('#ff8a3d')
    expect(primary).toEqual(toRGB('#ff8a3d'))
    expect(secondary).toEqual(deriveSecondary('#ff8a3d'))
    expectRGB(highlight, [1, 1, 1])
  })

  it('keeps every colour that is given', () => {
    const colors = { primary: '#112233', secondary: '#445566', highlight: '#778899' }
    expect(resolveColors(colors)).toEqual([toRGB('#112233'), toRGB('#445566'), toRGB('#778899')])
  })
})

describe('colorsKey', () => {
  it('is the same for equal colours in different objects', () => {
    expect(colorsKey({ primary: '#fff', secondary: '#000' })).toBe(colorsKey({ primary: '#fff', secondary: '#000' }))
  })

  it('changes when any colour changes', () => {
    const base = colorsKey({ primary: '#fff' })
    expect(colorsKey({ primary: '#ffe' })).not.toBe(base)
    expect(colorsKey({ primary: '#fff', secondary: '#000' })).not.toBe(base)
    expect(colorsKey({ primary: '#fff', highlight: '#000' })).not.toBe(base)
  })

  it('handles strings and undefined', () => {
    expect(colorsKey('#abc')).toBe('#abc')
    expect(colorsKey(undefined)).toBe('')
  })
})

describe('primaryColor', () => {
  it('picks the primary colour from any form of the prop', () => {
    expect(primaryColor('#abc')).toBe('#abc')
    expect(primaryColor({ primary: '#def' })).toBe('#def')
    expect(primaryColor(undefined)).toBe(DEFAULT_COLORS.primary)
  })
})
