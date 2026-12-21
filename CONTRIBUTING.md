# Contributing to orb-kit

These are the rules for adding to orb-kit. Most of them are enforced by `npm run lint`, so a mistake shows up as an error with a message that says what to do instead.

Before every commit:

```bash
npm run check   # typecheck, lint, format check, unit tests
```

## Layout

```
src/
  lib/        the npm package
  demo/       the playground (never published)
```

Every unit lives in its own folder, with its test next to it:

```
hooks/useMicrophone/
  useMicrophone.ts
  useMicrophone.test.ts
```

There are no `index.ts` files inside folders. Import the file itself (`'../useLatestRef/useLatestRef.js'`). The only barrel is `src/lib/index.ts`, the public API.

## The library: three layers

```
components  →  hooks  →  core
       ↘          ↓        ↙
         constants, types
```

Code may only import downward (left to right).

| Folder        | What goes here                                                                                  | May import                                   |
| ------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `components/` | React components that only render: props in, JSX out. Logic lives in hooks they call.           | hooks, core (pure helpers), constants, types |
| `hooks/`      | The bridge between React and the outside world: effects, refs, subscriptions, browser APIs.     | core, constants, types, other hooks          |
| `core/`       | Plain TypeScript: the math, physics, animation and WebGL. No React. Testable without rendering. | other core modules, constants, types         |
| `constants/`  | Fixed values shared across layers (`CANVAS_PAD`, palettes).                                     | types                                        |
| `types/`      | Shared types.                                                                                   | nothing                                      |

Inside `core/`, two places are special:

- `core/scene` and `core/color` are the only modules that import `three`.
- `core/dom` holds small DOM adapters (canvas, frame loop, pointer, resize). They touch the DOM but not React.

### Components

- Render only. No `useEffect` / `useLayoutEffect` in a component (lint blocks it): write a hook and call it.
- One component per file, named export, file named after the component (`Orb/Orb.tsx`).
- Props in an exported `interface` with a doc comment on every prop that isn't obvious. Long prop types go in `Name.types.ts`.
- Style helpers that compute `CSSProperties` go in `Name.styles.ts`.
- Pass the rest of the props through to the root element (`...rest`) and keep it accessible (role, label).
- Stay under 150 lines (lint blocks more). Bigger means it does two jobs: split it.

### Hooks

- One job per hook, named `useSomething`, with a typed return (an exported interface when it returns an object).
- Clean up everything you create: listeners, observers, timers, audio contexts, WebGL.
- Values that change every frame live in refs, never in state: state re-renders React.
- To read the latest prop inside a long-lived effect, use `useLatestRef`. Don't restart the effect.
- Safe on the server: no `window` or `document` at import time or during render, only inside effects and handlers.

### Core

- Pure functions, or small classes whose state you step explicitly (`OrbInteraction.step`, `OrbMotion.step`).
- No React, no globals at import time beyond constants.
- Hot paths (anything per frame) don't allocate: reuse objects and arrays.

### Library-wide

- No CSS files and no side effects on import (`"sideEffects": false`).
- Relative imports end in `.js`, even for `.ts` files, so the emitted types resolve under `nodenext`.
- Named exports only (lint blocks `export default`).
- Anything added to `src/lib/index.ts` is public API: document it in the README and add a line to the CHANGELOG. Anything not exported there is internal and free to change.
- Keep the shader constants and their JavaScript mirrors in sync (see "Add a shape").

## The playground

Same idea, smaller:

| Folder        | What goes here                                                             |
| ------------- | -------------------------------------------------------------------------- |
| `components/` | Presentational pieces, each with its own `.css` file.                      |
| `hooks/`      | All state and effects. `usePlayground` owns every setting.                 |
| `utils/`      | Pure functions, with tests (`buildSnippet`, `formatClock`, `findPalette`). |
| `constants/`  | Copy and labels.                                                           |
| `types/`      | Shared playground types.                                                   |
| `styles/`     | Theme tokens, reset, shared button styles.                                 |

- The playground uses the library like an app would: only through `src/lib/index.js` (lint blocks deep imports).
- A component imports its own CSS on its **first line**, before other components. That keeps parent styles ahead of child styles in the cascade.
- Colours come from the tokens in `styles/tokens.css`. Don't hard-code a colour in a component's CSS.

## Tests

- Every new unit brings its test, next to it.
- Test behaviour, not implementation: what a user or caller would notice.
- `core/` is tested directly. Hooks with `renderHook`. Components with Testing Library, by role and label.
- WebGL doesn't exist in jsdom: `Orb.test.tsx` shows how to mock `three`'s renderer.

## Recipes

### Add a prop to `<Orb />`

1. Add it to `OrbProps` in `components/Orb/Orb.types.ts`, with a doc comment and a default in `Orb.tsx`.
2. If the render loop needs it, add it to `OrbLiveProps` in `types/orb.ts` and to the object passed to `useLatestRef` in `Orb.tsx`.
3. Use it in `core/motion/OrbMotion.ts` (and `OrbFrame` if the shader needs a new value), then in `core/scene/createOrbScene.ts`.
4. Test it in `OrbMotion.test.ts` and, if it shows in the DOM, in `Orb.test.tsx`.
5. Document it in the README props table and the CHANGELOG. Add a control in the playground if it's visual.

### Add a state

1. Add it to `OrbState` in `types/orb.ts`.
2. Add its look to `STATE_PARAMS` and its position in `ORB_STATES` (`core/states/states.ts`). The tests check that every state has every parameter.
3. If it moves without a voice, give it a stand-in in `syntheticLevel`.
4. Add its copy to `STATE_COPY` in `demo/constants/copy.ts`.
5. README and CHANGELOG.

### Add a shape

The shader blends shapes with the weights in `uShape`, a `vec4` whose four slots are already taken (blob, squircle, pill, pyramid). So a new shape also needs a new weight slot.

1. Add it to `OrbShape` (`types/orb.ts`) and to `ORB_SHAPES` (`core/shape/shape.ts`).
2. Give the shader a slot for it: extend `SHAPE_WEIGHTS` to five numbers, the `OrbFrame.shape` tuple in `OrbMotion.ts`, and a second uniform (for example `uShape2`) in `createOrbScene.ts`.
3. In `core/shaders/shaders.ts`: add its distance function and blend it into `shapeR`, then include its weight in `sphereW`.
4. Mirror the outline in `insideShape` (`core/shape/shape.ts`), so clicks outside it are ignored. Copy the shader's constants exactly.
5. Add a CSS stand-in to `fallbackStyle` (`components/Orb/Orb.styles.ts`).
6. Tests: `shape.test.ts` (inside/outside points), `Orb.test.tsx` (fallback).
7. `SHAPE_LABELS` in the playground, README and CHANGELOG.

### Add a palette

1. Add it to `ORB_PALETTES` in `constants/palettes.ts`. The playground picks it up by itself.
2. README list and CHANGELOG.

### Add a hook

1. Create `hooks/useThing/useThing.ts` and `useThing.test.ts`.
2. Follow the hook rules above. If it is public, export it and its types from `src/lib/index.ts`.

### Add a playground control

1. Add the setting to `usePlayground` (state, setter, and `buildSnippet` if it is a prop).
2. Render it in `ControlPanel` with an existing control (`Toggle`, `Slider`, `SegmentedControl`). If you need a new one, make it a component in its own folder with its own CSS.
