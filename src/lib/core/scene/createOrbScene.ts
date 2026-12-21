import * as THREE from 'three'
import { CANVAS_PAD } from '../../constants/orb.js'
import { MAX_RIPPLES } from '../interaction/interaction.js'
import type { OrbFrame } from '../motion/OrbMotion.js'
import { fragmentShader, vertexShader } from '../shaders/shaders.js'

export interface OrbScene {
  /** Sizes the drawing buffer for an orb `width` CSS pixels wide. */
  resize(width: number, dpr: number): void
  /** Draws one frame. */
  draw(frame: Readonly<OrbFrame>): void
  /** Frees the GPU resources and the WebGL context. */
  dispose(): void
}

/**
 * The WebGL side of the orb: one full-canvas quad with the orb's fragment
 * shader. Throws when WebGL is unavailable, so the caller can fall back.
 */
export function createOrbScene(canvas: HTMLCanvasElement): OrbScene {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false })
  renderer.setClearColor(0x000000, 0)

  const uniforms = {
    uPad: { value: CANVAS_PAD },
    uPx: { value: 0.01 },
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uSpin: { value: 0 },
    uTwist: { value: 0 },
    uWarp: { value: 1 },
    uIntensity: { value: 1 },
    uSpread: { value: 0.6 },
    uRing: { value: 0 },
    uFill: { value: 0 },
    uLevel: { value: 0 },
    uScale: { value: 1 },
    uTheme: { value: 0 },
    uShadow: { value: 1 },
    uColorA: { value: new THREE.Vector3() },
    uColorB: { value: new THREE.Vector3() },
    uColorC: { value: new THREE.Vector3() },
    uVortex: { value: new THREE.Vector4() },
    uWobble: { value: 0 },
    uRipples: { value: Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4()) },
    uSquash: { value: new THREE.Vector3(1, 0, 0) },
    uWaveLength: { value: 1 },
    uShape: { value: new THREE.Vector4() },
  }

  const geometry = new THREE.PlaneGeometry(2, 2)
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    blending: THREE.NoBlending,
    depthTest: false,
    depthWrite: false,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false
  const scene = new THREE.Scene()
  scene.add(mesh)
  const camera = new THREE.Camera()

  return {
    resize(width, dpr) {
      if (width === 0) return
      renderer.setPixelRatio(dpr)
      renderer.setSize(width * CANVAS_PAD, width * CANVAS_PAD, false)
      uniforms.uPx.value = 2 / (width * dpr)
    },

    draw(f) {
      uniforms.uTime.value = f.time
      uniforms.uFlow.value = f.flow
      uniforms.uSpin.value = f.spin
      uniforms.uTwist.value = f.twist
      uniforms.uWarp.value = f.warp
      uniforms.uIntensity.value = f.intensity
      uniforms.uSpread.value = f.spread
      uniforms.uRing.value = f.ring
      uniforms.uFill.value = f.fill
      uniforms.uLevel.value = f.level
      uniforms.uScale.value = f.scale
      uniforms.uTheme.value = f.theme
      uniforms.uShadow.value = f.shadow
      uniforms.uWobble.value = f.wobble
      uniforms.uWaveLength.value = f.waveLength
      uniforms.uSquash.value.set(...f.squash)
      uniforms.uVortex.value.set(...f.vortex)
      f.ripples.forEach((ripple, i) => uniforms.uRipples.value[i].set(...ripple))
      uniforms.uShape.value.set(...f.shape)
      uniforms.uColorA.value.set(...f.colors[0])
      uniforms.uColorB.value.set(...f.colors[1])
      uniforms.uColorC.value.set(...f.colors[2])
      renderer.render(scene, camera)
    },

    dispose() {
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
