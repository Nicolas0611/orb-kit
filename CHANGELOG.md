# Changelog

## Unreleased

- Export the `OrbLevel` type (the `level` prop's type).
- Internal: the code is split into components, hooks and plain TypeScript modules, with lint rules that keep the layers apart. No change to the API or the look.

## 0.1.0

First release.

- `<Orb />` with four states, dark and light themes, custom colours and five shapes.
- Water rings, jelly shell and press-and-hold vortex on touch; `waveLength` to space the rings.
- `useAudioLevel` and `useMicrophone` to drive the orb from a real voice.
- `ORB_PALETTES`, `ORB_STATES`, `ORB_SHAPES` and `STATE_PARAMS`.
