import { MAX_WAVE_LENGTH, MIN_WAVE_LENGTH } from '../../constants/orb.js'
import type { OrbLiveProps, RGB } from '../../types/orb.js'
import { MAX_RIPPLES, OrbInteraction, rippleStrength } from '../interaction/interaction.js'
import { clamp, clamp01, ease } from '../math/math.js'
import { SHAPE_WEIGHTS } from '../shape/shape.js'
import { STATE_PARAMS, syntheticLevel, type OrbStateParams } from '../states/states.js'

type Vec4 = [number, number, number, number]

/** Everything the shader needs for one frame, as plain numbers. */
export interface OrbFrame {
  time: number
  flow: number
  spin: number
  twist: number
  warp: number
  intensity: number
  spread: number
  ring: number
  fill: number
  /** The voice level after smoothing and the state's reactivity. */
  level: number
  scale: number
  /** 0 is dark, 1 is light; eases in between. */
  theme: number
  shadow: number
  wobble: number
  waveLength: number
  /** Unit stretch axis (x, y) and amount of the jelly jiggle. */
  squash: [number, number, number]
  /** Eye position (x, y), amount and winding of the vortex. */
  vortex: Vec4
  /** Each set of water rings: position (x, y), age in seconds, strength. */
  ripples: Vec4[]
  /** Shape blend weights: blob, squircle, pill, pyramid. */
  shape: Vec4
  colors: [RGB, RGB, RGB]
}

const PARAM_KEYS = Object.keys(STATE_PARAMS.idle) as (keyof OrbStateParams)[]

function lerpInto(target: number[], to: readonly number[], k: number): void {
  for (let i = 0; i < target.length; i++) target[i] += (to[i] - target[i]) * k
}

/**
 * The orb's animation, one frame at a time: eases between states, smooths
 * the voice, advances the flow and the touch physics, and morphs theme,
 * shape and colours. Free of React, WebGL and the DOM, so it can be stepped
 * in tests.
 */
export class OrbMotion {
  /** Touch physics, fed by the pointer and stepped with the motion. */
  readonly touch = new OrbInteraction()

  private readonly params: OrbStateParams
  private readonly frame: OrbFrame
  private smoothedLevel = 0

  constructor(initial: OrbLiveProps) {
    this.params = { ...STATE_PARAMS[initial.state] }
    this.frame = {
      time: 0,
      flow: 0,
      spin: 0,
      twist: 0,
      warp: 1,
      intensity: 1,
      spread: 0.6,
      ring: 0,
      fill: 0,
      level: 0,
      scale: 1,
      theme: initial.theme === 'light' ? 1 : 0,
      shadow: initial.shadow ? 1 : 0,
      wobble: 0,
      waveLength: 1,
      squash: [1, 0, 0],
      vortex: [0, 0, 0, 0],
      ripples: Array.from({ length: MAX_RIPPLES }, (): Vec4 => [0, 0, 0, 0]),
      shape: [...SHAPE_WEIGHTS[initial.shape]],
      colors: [[...initial.rgb[0]], [...initial.rgb[1]], [...initial.rgb[2]]],
    }
  }

  /**
   * Advances by `dt` seconds. `now` is the frame time in milliseconds, on
   * the same clock as the pointer events (performance.now()). Returns the
   * frame, which is reused: read it before the next step.
   */
  step(dt: number, now: number, props: OrbLiveProps, reducedMotion: boolean): Readonly<OrbFrame> {
    const f = this.frame
    const cur = this.params
    const motion = props.paused ? 0 : reducedMotion ? 0.3 : 1

    // State: ease every parameter toward the target state.
    const target = STATE_PARAMS[props.state]
    const k = ease(dt, 3.2)
    for (const param of PARAM_KEYS) cur[param] += (target[param] - cur[param]) * k

    // Voice: fast attack, slower release.
    f.time += dt * (props.paused ? 0 : 1)
    const raw = clamp01(
      typeof props.level === 'function' ? props.level() : (props.level ?? syntheticLevel(props.state, f.time)),
    )
    this.smoothedLevel += (raw - this.smoothedLevel) * ease(dt, raw > this.smoothedLevel ? 18 : 7)
    const voice = this.smoothedLevel * cur.reactivity

    const touch = this.touch
    touch.step(dt, now, reducedMotion)

    f.flow += dt * motion * (cur.speed + voice * 0.8 + touch.vortex.amount * 0.25) * 2.2
    f.spin += dt * motion * cur.spin
    f.twist = cur.twist
    f.warp = cur.warp + voice * 0.9
    f.intensity = cur.intensity * (1 + voice * 0.7)
    f.spread = cur.spread + voice * 0.22
    f.ring = cur.ring
    f.fill = cur.fill
    f.level = voice
    f.scale =
      1 + touch.dent + (Math.sin(f.time * 1.2) * cur.breath + voice * 0.06) * (motion > 0 ? Math.max(motion, 0.5) : 0)

    // Touch: rings, jiggle, vortex, wobble.
    f.squash = touch.squashUniform()
    f.waveLength = clamp(props.waveLength, MIN_WAVE_LENGTH, MAX_WAVE_LENGTH)
    touch.ripples.forEach((ripple, i) => {
      const age = (now - ripple.since) / 1000
      const out = f.ripples[i]
      out[0] = ripple.x
      out[1] = ripple.y
      out[2] = age
      out[3] = rippleStrength(age)
    })
    const v = touch.vortex
    f.vortex[0] = v.x
    f.vortex[1] = v.y
    f.vortex[2] = v.amount
    f.vortex[3] = v.wind
    f.wobble = touch.wobble(voice, reducedMotion)

    // Shape, theme and colours morph instead of cutting.
    lerpInto(f.shape, SHAPE_WEIGHTS[props.shape], ease(dt, 5))
    f.theme += ((props.theme === 'light' ? 1 : 0) - f.theme) * ease(dt, 7)
    f.shadow += ((props.shadow ? 1 : 0) - f.shadow) * ease(dt, 7)
    const ck = ease(dt, 6)
    for (let i = 0; i < 3; i++) lerpInto(f.colors[i], props.rgb[i], ck)

    return f
  }
}
