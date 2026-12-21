import './PaletteSwatches.css'
import { ORB_PALETTES, type OrbColors, type OrbPaletteName } from '../../../lib/index.js'
import { PALETTE_NAMES } from '../../utils/findPalette/findPalette.js'

export interface PaletteSwatchesProps {
  active: OrbPaletteName | undefined
  onSelect: (colors: Required<OrbColors>) => void
}

/** One round swatch per ready-made palette. */
export function PaletteSwatches({ active, onSelect }: PaletteSwatchesProps) {
  return (
    <div className="swatches">
      {PALETTE_NAMES.map((name) => {
        const palette = ORB_PALETTES[name]
        return (
          <button
            key={name}
            type="button"
            className="swatch"
            aria-label={`${name} palette`}
            aria-pressed={active === name}
            title={name}
            style={{ background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})` }}
            onClick={() => onSelect(palette)}
          />
        )
      })}
    </div>
  )
}
