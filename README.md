# orb-kit

A voice agent orb for React. A glass shape with folded silk ribbons inside that move with what the agent is doing and how loud it speaks. Drawn by a single WebGL fragment shader through three.js.

**[Try the playground →](https://nicolas0611.github.io/orb-kit/)**

![An orb in the listening state, next to the agent's status](https://raw.githubusercontent.com/Nicolas0611/orb-kit/main/docs/orb.png)

- Four states (idle, listening, thinking, speaking) that ease into each other
- Reacts to a live voice level, without re-rendering React
- Dark and light themes, any colour
- Five shapes: sphere, glass pyramid, pill, living blob, squircle
- Touch: a click sends water rings over the surface and jiggles the jelly shell; holding the press stirs a vortex
- Pauses off screen, respects `prefers-reduced-motion`, falls back to CSS without WebGL

## Install

```bash
npm install orb-kit three
```

`react` (18 or 19) and `three` (0.160 or newer) are peer dependencies, so the orb uses the copies your app already has.

## Usage

```tsx
import { Orb } from 'orb-kit'

export function Agent() {
  return <Orb state="listening" theme="dark" colors="#4d8ef7" size={320} />
}
```

The package ships with `'use client'`, so it works in the Next.js app router as is.

### Props

| Prop          | Type                                                      | Default    | Description                                                                                                                                                            |
| ------------- | --------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `state`       | `'idle' \| 'listening' \| 'thinking' \| 'speaking'`       | `'idle'`   | What the agent is doing. Idle is a calm small cloud, listening follows the voice, thinking spins into a ring, speaking fills the sphere.                               |
| `shape`       | `'sphere' \| 'pyramid' \| 'pill' \| 'blob' \| 'squircle'` | `'sphere'` | Silhouette. The pyramid refracts the ribbons like a prism; the blob's lobes grow with the voice. Changing it morphs smoothly.                                          |
| `theme`       | `'dark' \| 'light'`                                       | `'dark'`   | Dark: luminous ribbons in black glass. Light: tinted ribbons in clear glass.                                                                                           |
| `colors`      | `string \| { primary, secondary?, highlight? }`           | azure      | One CSS colour, or all three. `secondary` is derived from `primary` when omitted; `highlight` defaults to white.                                                       |
| `level`       | `number \| () => number`                                  | built in   | Voice level, 0 to 1. A getter is read once per frame. Without it, the orb plays a stand-in voice while listening and speaking.                                         |
| `size`        | `number \| string`                                        | `320`      | Diameter in pixels, or any CSS length such as `'100%'`.                                                                                                                |
| `shadow`      | `boolean`                                                 | `true`     | Ground glow (dark) or shadow (light) under the orb.                                                                                                                    |
| `paused`      | `boolean`                                                 | `false`    | Freezes the motion. Theme and colour changes still ease.                                                                                                               |
| `interactive` | `boolean`                                                 | `true`     | A click sends water rings across the surface from that point and jiggles the jelly shell. Holding the press stirs a vortex that follows a drag and settles on release. |
| `waveLength`  | `number`                                                  | `1`        | Spacing of the water rings, as a multiple of the default. Below 1 is finer, above 1 is broader. Clamped to 0.5–3.                                                      |

Any other `div` prop (`className`, `style`, `aria-label`, `onClick`…) is passed through. The element has `role="img"`, a label that names the state, and `data-state` / `data-shape` attributes for styling.

The canvas is drawn 1.6× larger than `size` so the glow has room; it never takes pointer events and does not affect layout.

## Reacting to a real voice

`useAudioLevel` measures the loudness of any `MediaStream` and returns a getter for the `level` prop. The orb reads it every frame, so audio never re-renders React.

```tsx
import { Orb, useAudioLevel, useMicrophone } from 'orb-kit'

export function Agent() {
  const mic = useMicrophone()
  const level = useAudioLevel(mic.stream)

  return (
    <>
      <Orb state="listening" level={level} />
      <button onClick={mic.active ? mic.stop : mic.start}>{mic.active ? 'Stop' : 'Talk'}</button>
      {mic.error && <p>{mic.error}</p>}
    </>
  )
}
```

For the agent's own voice, pass the stream of its audio (for example the remote WebRTC track) to `useAudioLevel` while `state="speaking"`. If a source is quiet, raise the gain: `useAudioLevel(stream, { gain: 16 })`.

## Palettes, states and shapes

```ts
import { ORB_PALETTES, ORB_SHAPES, ORB_STATES, STATE_PARAMS } from 'orb-kit'

<Orb colors={ORB_PALETTES.ember} />
```

- `ORB_PALETTES`: `azure`, `iris`, `jade`, `ember`, `rose`, `mono`.
- `ORB_STATES` and `ORB_SHAPES`: every value, handy for building pickers.
- `STATE_PARAMS`: the numbers behind each state (speed, spin, warp, intensity…), read only.

## Browser support

Any browser with WebGL 2 (every current desktop and mobile browser). Where WebGL is missing or the context can't be created, the orb renders a flat CSS gradient in the right colour and shape instead. Each orb uses one WebGL context, and browsers allow about 16 at once, so keep the number on one page modest.

## Development

```bash
npm install
npm run dev        # playground at http://localhost:5183
npm run check      # typecheck, lint, format check and unit tests
npm run build      # the package, into dist/
npm run build:demo # the playground, into demo-dist/
```

The package lives in `src/lib`, split into components, hooks and plain TypeScript (`core`); the playground lives in `src/demo`. See [CONTRIBUTING.md](./CONTRIBUTING.md) for the architecture, the rules and step-by-step recipes for adding props, states, shapes and palettes.

## License

[MIT](./LICENSE)
