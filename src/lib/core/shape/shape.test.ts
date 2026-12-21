import { describe, expect, it } from 'vitest'
import { ORB_SHAPES, SHAPE_WEIGHTS, insideShape } from './shape.js'

describe('ORB_SHAPES', () => {
  it('lists every shape the shader knows, once', () => {
    expect(new Set(ORB_SHAPES).size).toBe(ORB_SHAPES.length)
    expect([...ORB_SHAPES].sort()).toEqual(Object.keys(SHAPE_WEIGHTS).sort())
  })
})

describe('SHAPE_WEIGHTS', () => {
  it('blends at most one full shape over the sphere', () => {
    for (const weights of Object.values(SHAPE_WEIGHTS)) {
      const total = weights.reduce((sum, w) => sum + w, 0)
      expect(total).toBeGreaterThanOrEqual(0)
      expect(total).toBeLessThanOrEqual(1)
    }
  })

  it('makes the sphere the absence of every other shape', () => {
    expect(SHAPE_WEIGHTS.sphere).toEqual([0, 0, 0, 0])
  })
})

describe('insideShape', () => {
  it.each(ORB_SHAPES)('counts the centre as inside the %s', (shape) => {
    expect(insideShape(0, 0, shape)).toBe(true)
  })

  it.each(ORB_SHAPES)('counts the corners of the box as outside the %s', (shape) => {
    for (const [x, y] of [
      [0.98, 0.98],
      [-0.98, 0.98],
      [0.98, -0.98],
      [-0.98, -0.98],
    ]) {
      expect(insideShape(x, y, shape)).toBe(false)
    }
  })

  it('follows the circle for the sphere', () => {
    expect(insideShape(0.99, 0, 'sphere')).toBe(true)
    expect(insideShape(0.75, 0.75, 'sphere')).toBe(false)
  })

  it('is wide and short for the pill', () => {
    expect(insideShape(0.95, 0, 'pill')).toBe(true)
    expect(insideShape(0, 0.5, 'pill')).toBe(true)
    expect(insideShape(0, 0.7, 'pill')).toBe(false)
  })

  it('is pointed on top and flat at the bottom for the pyramid', () => {
    expect(insideShape(0, 0.85, 'pyramid')).toBe(true)
    expect(insideShape(0.3, 0.6, 'pyramid')).toBe(false)
    expect(insideShape(0.85, -0.85, 'pyramid')).toBe(true)
    expect(insideShape(0, -0.95, 'pyramid')).toBe(false)
  })

  it('reaches further into the corners for the squircle than the sphere', () => {
    expect(insideShape(0.72, 0.72, 'squircle')).toBe(true)
    expect(insideShape(0.72, 0.72, 'sphere')).toBe(false)
  })
})
