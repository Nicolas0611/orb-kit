import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// ---------------------------------------------------------------------------
// Architecture rules. See CONTRIBUTING.md for the reasoning.
//
// ESLint does not merge `no-restricted-imports` across config blocks (a later
// block replaces the rule), so every layer gets its complete list from
// `restrict(...)`.
// ---------------------------------------------------------------------------

const RULES = {
  noReact: {
    paths: [{ name: 'react', message: 'Plain TypeScript here: no React. Put React code in a hook.' }],
    patterns: [{ group: ['react/*', 'react-dom', 'react-dom/*'], message: 'Plain TypeScript here: no React.' }],
  },
  noThree: {
    paths: [{ name: 'three', message: 'Only core/scene and core/color talk to three.js.' }],
    patterns: [{ group: ['three/*'], message: 'Only core/scene and core/color talk to three.js.' }],
  },
  noEffects: {
    paths: [
      {
        name: 'react',
        importNames: ['useEffect', 'useLayoutEffect', 'useInsertionEffect'],
        message: 'Components only render. Move effects into a hook in hooks/.',
      },
    ],
  },
  noDemo: {
    patterns: [{ group: ['**/demo/**'], message: 'The library must not depend on the playground.' }],
  },
  noCss: {
    patterns: [{ group: ['*.css'], message: 'The library ships no CSS: style with inline styles.' }],
  },
  noLibBarrel: {
    patterns: [
      {
        group: ['**/index.js', '../index.js', '../../index.js'],
        message: 'Inside the library, import the module itself, not the public index (it would be circular).',
      },
    ],
  },
  noComponents: {
    patterns: [{ group: ['**/components/**'], message: 'Hooks must not depend on components.' }],
  },
  libPublicApiOnly: {
    patterns: [
      {
        group: ['**/lib/components/**', '**/lib/hooks/**', '**/lib/core/**', '**/lib/constants/**', '**/lib/types/**'],
        message: "The playground uses the library like a user would: import from 'lib/index.js' only.",
      },
    ],
  },
}

/** One complete `no-restricted-imports` setting from several rule sets. */
function restrict(...sets) {
  return [
    'error',
    {
      paths: sets.flatMap((set) => set.paths ?? []),
      patterns: sets.flatMap((set) => set.patterns ?? []),
    },
  ]
}

const LIB = 'src/lib'
const DEMO = 'src/demo'
const TESTS = ['**/*.test.ts', '**/*.test.tsx']

export default defineConfig([
  globalIgnores(['dist', 'demo-dist', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended, reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },

  // Everywhere in src: named exports only, so names stay the same at every import.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', { selector: 'ExportDefaultDeclaration', message: 'Use named exports.' }],
    },
  },

  // ---- library ------------------------------------------------------------
  {
    files: [`${LIB}/core/**/*.ts`],
    ignores: [`${LIB}/core/scene/**`, `${LIB}/core/color/**`, ...TESTS],
    rules: {
      'no-restricted-imports': restrict(RULES.noReact, RULES.noThree, RULES.noDemo, RULES.noCss, RULES.noLibBarrel),
    },
  },
  {
    files: [`${LIB}/core/scene/**/*.ts`, `${LIB}/core/color/**/*.ts`],
    ignores: TESTS,
    rules: { 'no-restricted-imports': restrict(RULES.noReact, RULES.noDemo, RULES.noCss, RULES.noLibBarrel) },
  },
  {
    files: [`${LIB}/constants/**/*.ts`, `${LIB}/types/**/*.ts`],
    rules: {
      'no-restricted-imports': restrict(RULES.noReact, RULES.noThree, RULES.noDemo, RULES.noCss, RULES.noLibBarrel),
    },
  },
  {
    files: [`${LIB}/hooks/**/*.{ts,tsx}`],
    ignores: TESTS,
    rules: {
      'no-restricted-imports': restrict(
        RULES.noThree,
        RULES.noComponents,
        RULES.noDemo,
        RULES.noCss,
        RULES.noLibBarrel,
      ),
    },
  },
  {
    files: [`${LIB}/components/**/*.{ts,tsx}`],
    ignores: TESTS,
    rules: {
      'no-restricted-imports': restrict(RULES.noThree, RULES.noEffects, RULES.noDemo, RULES.noCss, RULES.noLibBarrel),
    },
  },

  // ---- playground ---------------------------------------------------------
  {
    files: [`${DEMO}/**/*.{ts,tsx}`],
    ignores: TESTS,
    rules: { 'no-restricted-imports': restrict(RULES.libPublicApiOnly) },
  },
  {
    files: [`${DEMO}/components/**/*.tsx`],
    ignores: TESTS,
    rules: { 'no-restricted-imports': restrict(RULES.libPublicApiOnly, RULES.noEffects) },
  },
  {
    files: [`${DEMO}/utils/**/*.ts`, `${DEMO}/constants/**/*.ts`, `${DEMO}/types/**/*.ts`],
    ignores: TESTS,
    rules: { 'no-restricted-imports': restrict(RULES.libPublicApiOnly, RULES.noReact) },
  },

  // ---- size ---------------------------------------------------------------
  // A component that outgrows this is doing two jobs: split it.
  {
    files: ['src/**/components/**/*.tsx'],
    ignores: TESTS,
    rules: { 'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }] },
  },
])
