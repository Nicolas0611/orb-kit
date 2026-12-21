import { useMemo, useState } from 'react'
import {
  ORB_PALETTES,
  useAudioLevel,
  useMicrophone,
  type Microphone,
  type OrbColors,
  type OrbPaletteName,
  type OrbShape,
  type OrbState,
  type OrbTheme,
} from '../../../lib/index.js'
import type { OrbLook } from '../../types/playground.js'
import { buildSnippet } from '../../utils/buildSnippet/buildSnippet.js'
import { findPalette } from '../../utils/findPalette/findPalette.js'

export interface Playground {
  /** Shared by every orb on the page. */
  look: OrbLook
  setTheme: (theme: OrbTheme) => void
  toggleTheme: () => void
  setState: (state: OrbState) => void
  setShape: (shape: OrbShape) => void
  setColors: (colors: Required<OrbColors>) => void
  /** The ready-made palette the colours match, if any. */
  activePalette: OrbPaletteName | undefined
  shadow: boolean
  setShadow: (shadow: boolean) => void
  /** Whether the big orb reacts to touch. */
  stir: boolean
  setStir: (stir: boolean) => void
  waveLength: number
  setWaveLength: (waveLength: number) => void
  mic: Microphone
  /** JSX for the current settings. */
  snippet: string
}

function preferredTheme(): OrbTheme {
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

/** Everything the playground lets you change, and what follows from it. */
export function usePlayground(): Playground {
  const [theme, setTheme] = useState<OrbTheme>(preferredTheme)
  const [state, setState] = useState<OrbState>('listening')
  const [shape, setShape] = useState<OrbShape>('sphere')
  const [colors, setColors] = useState<Required<OrbColors>>(ORB_PALETTES.azure)
  const [shadow, setShadow] = useState(true)
  const [stir, setStir] = useState(true)
  const [waveLength, setWaveLength] = useState(1)

  const mic = useMicrophone()
  const micLevel = useAudioLevel(mic.stream)

  const snippet = useMemo(
    () => buildSnippet({ state, theme, shape, colors, withLevel: mic.active, shadow, interactive: stir, waveLength }),
    [state, theme, shape, colors, mic.active, shadow, stir, waveLength],
  )

  return {
    look: { state, theme, shape, colors, level: mic.active ? micLevel : undefined },
    setTheme,
    toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
    setState,
    setShape,
    setColors,
    activePalette: findPalette(colors),
    shadow,
    setShadow,
    stir,
    setStir,
    waveLength,
    setWaveLength,
    mic,
    snippet,
  }
}
