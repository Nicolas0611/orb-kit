import type { OrbColors, OrbShape, OrbState, OrbTheme } from '../../../lib/index.js'

export interface SnippetOptions {
  state: OrbState
  theme: OrbTheme
  shape: OrbShape
  colors: Required<OrbColors>
  /** Whether the orb follows a live microphone. */
  withLevel: boolean
  shadow: boolean
  interactive: boolean
  waveLength: number
}

/** The JSX for an orb with these settings, leaving out props at their default. */
export function buildSnippet(options: SnippetOptions): string {
  const { state, theme, shape, colors, withLevel, shadow, interactive, waveLength } = options
  const lines = [
    `import { Orb } from 'orb-kit'`,
    ``,
    `<Orb`,
    `  state="${state}"`,
    `  theme="${theme}"`,
    ...(shape !== 'sphere' ? [`  shape="${shape}"`] : []),
    `  colors={{`,
    `    primary: '${colors.primary}',`,
    `    secondary: '${colors.secondary}',`,
    `    highlight: '${colors.highlight}',`,
    `  }}`,
  ]
  if (withLevel) lines.push(`  level={level}`)
  if (!shadow) lines.push(`  shadow={false}`)
  if (!interactive) lines.push(`  interactive={false}`)
  else if (waveLength !== 1) lines.push(`  waveLength={${waveLength}}`)
  lines.push(`/>`)
  return lines.join('\n')
}
