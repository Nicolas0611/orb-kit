import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Orb } from './Orb.js'
import { fallbackStyle } from './Orb.styles.js'

// jsdom has no WebGL, so three's renderer is replaced with a recorder. Set
// `failNextRenderer` to make the next one throw, like a browser without WebGL.
const gl = vi.hoisted(() => ({
  renderers: [] as {
    render: ReturnType<typeof import('vitest').vi.fn>
    dispose: ReturnType<typeof import('vitest').vi.fn>
    forceContextLoss: ReturnType<typeof import('vitest').vi.fn>
    canvas: HTMLCanvasElement
  }[],
  failNextRenderer: false,
}))

vi.mock('three', async (importOriginal) => {
  const three = await importOriginal<typeof import('three')>()
  class FakeWebGLRenderer {
    render = vi.fn()
    dispose = vi.fn()
    forceContextLoss = vi.fn()
    setClearColor = vi.fn()
    setPixelRatio = vi.fn()
    setSize = vi.fn()
    canvas: HTMLCanvasElement
    constructor({ canvas }: { canvas: HTMLCanvasElement }) {
      if (gl.failNextRenderer) {
        gl.failNextRenderer = false
        throw new Error('Error creating WebGL context.')
      }
      this.canvas = canvas
      gl.renderers.push(this)
    }
  }
  return { ...three, WebGLRenderer: FakeWebGLRenderer }
})

let frames: FrameRequestCallback[] = []
const observers = { resize: [] as { disconnect: () => void }[], intersection: [] as { disconnect: () => void }[] }

/** Runs the frame the orb asked for. */
function nextFrame(time = performance.now() + 16) {
  const pending = frames
  frames = []
  pending.forEach((callback) => callback(time))
}

beforeEach(() => {
  gl.renderers = []
  gl.failNextRenderer = false
  frames = []
  observers.resize = []
  observers.intersection = []

  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.push(callback)
    return frames.length
  })
  vi.stubGlobal('cancelAnimationFrame', () => {
    frames = []
  })
  vi.stubGlobal(
    'ResizeObserver',
    class {
      disconnect = vi.fn()
      observe = vi.fn()
      constructor() {
        observers.resize.push(this)
      }
    },
  )
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      disconnect = vi.fn()
      observe = vi.fn()
      constructor() {
        observers.intersection.push(this)
      }
    },
  )
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }))

  // A 200 × 200 orb at the top left of the page.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    width: 200,
    height: 200,
    right: 200,
    bottom: 200,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('<Orb />', () => {
  it('renders an accessible image that names the state', () => {
    render(<Orb state="listening" />)
    expect(screen.getByRole('img', { name: 'Voice agent orb, listening' })).toBeTruthy()
  })

  it('announces state changes', () => {
    const { rerender } = render(<Orb state="listening" />)
    rerender(<Orb state="speaking" />)
    expect(screen.getByRole('img', { name: 'Voice agent orb, speaking' })).toBeTruthy()
  })

  it('lets the label be replaced', () => {
    render(<Orb aria-label="Nova" />)
    expect(screen.getByRole('img', { name: 'Nova' })).toBeTruthy()
  })

  it('exposes its state and shape as data attributes for styling', () => {
    render(<Orb state="thinking" shape="pyramid" />)
    const host = screen.getByRole('img')
    expect(host.dataset.state).toBe('thinking')
    expect(host.dataset.shape).toBe('pyramid')
  })

  it('sizes itself from the size prop', () => {
    const { rerender } = render(<Orb size={200} />)
    expect(screen.getByRole('img').style.width).toBe('200px')
    rerender(<Orb size="50%" />)
    expect(screen.getByRole('img').style.width).toBe('50%')
  })

  it('passes other props through to the element', () => {
    render(<Orb className="hero" id="agent" style={{ margin: 12 }} />)
    const host = screen.getByRole('img')
    expect(host.className).toBe('hero')
    expect(host.id).toBe('agent')
    expect(host.style.margin).toBe('12px')
  })

  it('shows a pointer only when it reacts to touch', () => {
    const { rerender } = render(<Orb />)
    expect(screen.getByRole('img').style.cursor).toBe('pointer')
    rerender(<Orb interactive={false} />)
    expect(screen.getByRole('img').style.cursor).toBe('')
  })

  it('draws into a canvas and renders on every frame', () => {
    render(<Orb />)
    expect(gl.renderers).toHaveLength(1)
    const [renderer] = gl.renderers
    expect(screen.getByRole('img').contains(renderer.canvas)).toBe(true)
    expect(renderer.canvas.getAttribute('aria-hidden')).toBe('true')

    nextFrame()
    nextFrame()
    expect(renderer.render).toHaveBeenCalledTimes(2)
  })

  it('reads a level getter once per frame without re-rendering', () => {
    const level = vi.fn(() => 0.5)
    render(<Orb state="speaking" level={level} />)
    nextFrame()
    nextFrame()
    nextFrame()
    expect(level).toHaveBeenCalledTimes(3)
  })

  it('cleans up everything when it unmounts', () => {
    const { unmount } = render(<Orb />)
    const [renderer] = gl.renderers
    unmount()
    expect(renderer.dispose).toHaveBeenCalled()
    expect(renderer.forceContextLoss).toHaveBeenCalled()
    expect(renderer.canvas.isConnected).toBe(false)
    expect(observers.resize[0].disconnect).toHaveBeenCalled()
    expect(observers.intersection[0].disconnect).toHaveBeenCalled()
    expect(frames).toHaveLength(0)
  })

  it('falls back to a CSS gradient without WebGL', () => {
    gl.failNextRenderer = true
    render(<Orb colors="#ff8a3d" theme="light" />)
    const host = screen.getByRole('img')
    expect(host.querySelector('canvas')).toBeNull()
    expect(host.style.background).toContain('radial-gradient')
    expect(host.style.borderRadius).toBe('50%')
  })

  describe('touch', () => {
    const press = (x: number, y: number) =>
      fireEvent.pointerDown(screen.getByRole('img'), { clientX: x, clientY: y, button: 0, pointerId: 1 })

    it('takes the pointer when pressed inside the shape', () => {
      const capture = vi.fn()
      HTMLElement.prototype.setPointerCapture = capture
      render(<Orb />)
      press(100, 100)
      expect(capture).toHaveBeenCalledTimes(1)
    })

    it('ignores presses outside the shape', () => {
      const capture = vi.fn()
      HTMLElement.prototype.setPointerCapture = capture
      render(<Orb shape="pill" />)
      // Inside the box, above the pill.
      press(100, 15)
      expect(capture).not.toHaveBeenCalled()
    })

    it('ignores presses when not interactive', () => {
      const capture = vi.fn()
      HTMLElement.prototype.setPointerCapture = capture
      render(<Orb interactive={false} />)
      press(100, 100)
      expect(capture).not.toHaveBeenCalled()
    })

    it('keeps rendering through a press, drag and release', () => {
      render(<Orb />)
      const host = screen.getByRole('img')
      press(100, 100)
      fireEvent.pointerMove(host, { clientX: 120, clientY: 90 })
      nextFrame()
      fireEvent.pointerUp(host)
      nextFrame()
      expect(gl.renderers[0].render).toHaveBeenCalledTimes(2)
    })
  })
})

describe('fallbackStyle', () => {
  it('uses the primary colour in the gradient', () => {
    expect(fallbackStyle('#123456', 'dark', 'sphere').background).toContain('#123456')
  })

  it('matches the shape', () => {
    expect(fallbackStyle('#fff', 'dark', 'sphere').borderRadius).toBe('50%')
    expect(fallbackStyle('#fff', 'dark', 'squircle').borderRadius).toBe('32%')
    expect(fallbackStyle('#fff', 'dark', 'pill').clipPath).toContain('inset')
    expect(fallbackStyle('#fff', 'dark', 'pyramid').clipPath).toContain('polygon')
  })

  it('is lighter in the light theme', () => {
    expect(fallbackStyle('#fff', 'light', 'sphere').background).toContain('#ffffff')
    expect(fallbackStyle('#fff', 'dark', 'sphere').background).toContain('#0a0a0c')
  })
})
