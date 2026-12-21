import './ControlPanel.css'
import type { ReactNode } from 'react'
import { ORB_SHAPES, type OrbTheme } from '../../../lib/index.js'
import { SHAPE_LABELS } from '../../constants/copy.js'
import type { Playground } from '../../hooks/usePlayground/usePlayground.js'
import { CodeSnippet } from '../CodeSnippet/CodeSnippet.js'
import { ColorFields } from '../ColorFields/ColorFields.js'
import { MoonIcon, SunIcon } from '../icons/icons.js'
import { PaletteSwatches } from '../PaletteSwatches/PaletteSwatches.js'
import { SegmentedControl } from '../SegmentedControl/SegmentedControl.js'
import { Select } from '../Select/Select.js'
import { Slider } from '../Slider/Slider.js'
import { Toggle } from '../Toggle/Toggle.js'

export interface ControlPanelProps {
  playground: Playground
}

const THEME_OPTIONS: { value: OrbTheme; label: ReactNode }[] = [
  {
    value: 'dark',
    label: (
      <>
        <MoonIcon /> Dark
      </>
    ),
  },
  {
    value: 'light',
    label: (
      <>
        <SunIcon /> Light
      </>
    ),
  },
]

const SHAPE_OPTIONS = ORB_SHAPES.map((shape) => ({ value: shape, label: SHAPE_LABELS[shape] }))

const formatWaveLength = (value: number) => `${value.toFixed(1)}×`

/** The side panel with every setting of the orb. */
export function ControlPanel({ playground: p }: ControlPanelProps) {
  const { mic } = p
  const micHint =
    mic.error ?? (mic.active ? 'Listening and Speaking follow your microphone.' : 'Uses a built-in voice simulation.')

  return (
    <aside className="card panel" aria-label="Customize the orb">
      <section>
        <h3>Theme</h3>
        <SegmentedControl label="Theme" options={THEME_OPTIONS} value={p.look.theme} onChange={p.setTheme} small />
      </section>

      <section>
        <h3>Shape</h3>
        <Select label="Shape" options={SHAPE_OPTIONS} value={p.look.shape} onChange={p.setShape} />
      </section>

      <section>
        <h3>Palette</h3>
        <PaletteSwatches active={p.activePalette} onSelect={p.setColors} />
      </section>

      <section>
        <h3>Colors</h3>
        <ColorFields colors={p.look.colors} onChange={p.setColors} />
      </section>

      <section>
        <h3>Behavior</h3>
        <div className="toggle-list">
          <Toggle
            label="React to my voice"
            hint={micHint}
            checked={mic.active}
            onChange={(on) => (on ? void mic.start() : mic.stop())}
          />
          <Toggle
            label="React to touch"
            hint="Click for ripples. Press and hold to swirl it."
            checked={p.stir}
            onChange={p.setStir}
          />
          <Toggle label="Ground glow" hint="Glow in dark, shadow in light." checked={p.shadow} onChange={p.setShadow} />
        </div>
        <Slider
          label="Wave length"
          hint="Spacing of the rings a click sends out."
          min={0.5}
          max={3}
          step={0.1}
          value={p.waveLength}
          format={formatWaveLength}
          disabled={!p.stir}
          onChange={p.setWaveLength}
        />
      </section>

      <section>
        <CodeSnippet title="Use it" code={p.snippet} />
      </section>
    </aside>
  )
}
