import { describe, expect, it } from 'vitest'
import { ORB_PALETTES } from '../../../lib/index.js'
import { buildSnippet, type SnippetOptions } from './buildSnippet.js'

const base: SnippetOptions = {
  state: 'listening',
  theme: 'dark',
  shape: 'sphere',
  colors: ORB_PALETTES.azure,
  withLevel: false,
  shadow: true,
  interactive: true,
  waveLength: 1,
}

describe('buildSnippet', () => {
  it('writes the import and the props that always matter', () => {
    expect(buildSnippet(base)).toBe(
      [
        `import { Orb } from 'orb-kit'`,
        ``,
        `<Orb`,
        `  state="listening"`,
        `  theme="dark"`,
        `  colors={{`,
        `    primary: '#4d8ef7',`,
        `    secondary: '#2456c8',`,
        `    highlight: '#ffffff',`,
        `  }}`,
        `/>`,
      ].join('\n'),
    )
  })

  it('adds props only when they differ from the default', () => {
    const code = buildSnippet({ ...base, shape: 'pill', withLevel: true, shadow: false, waveLength: 2.3 })
    expect(code).toContain(`  shape="pill"`)
    expect(code).toContain(`  level={level}`)
    expect(code).toContain(`  shadow={false}`)
    expect(code).toContain(`  waveLength={2.3}`)
  })

  it('drops the wave length when touch is off', () => {
    const code = buildSnippet({ ...base, interactive: false, waveLength: 2 })
    expect(code).toContain(`  interactive={false}`)
    expect(code).not.toContain('waveLength')
  })
})
