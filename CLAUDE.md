# orb-kit

A React voice agent orb published to npm as `orb-kit`. `src/lib` is the package, `src/demo` is the playground.

Follow the rules and recipes in [CONTRIBUTING.md](./CONTRIBUTING.md) when adding or changing code. In short:

- Library layers: `components → hooks → core`, plus `constants` and `types`. Components only render; effects live in hooks; `core` is plain TypeScript with no React; only `core/scene` and `core/color` import `three`.
- One unit per folder, test next to it, no folder barrels. The only barrel is `src/lib/index.ts` (the public API).
- Relative imports end in `.js`. Named exports only.
- The playground imports the library only through `src/lib/index.js`.
- Public API changes go in the README and CHANGELOG.

Commands:

- `npm run dev`: playground at http://localhost:5183
- `npm run check`: typecheck, lint (enforces the layer rules), format check, tests. Run it before saying a change is done.
- `npm run build`: the package into `dist/`

After changing the shader, reload the page fully; hot reload doesn't always pick it up.
