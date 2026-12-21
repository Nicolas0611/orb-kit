import './ColorFields.css'
import type { OrbColors } from '../../../lib/index.js'
import { COLOR_FIELDS } from '../../constants/copy.js'

export interface ColorFieldsProps {
  colors: Required<OrbColors>
  onChange: (colors: Required<OrbColors>) => void
}

/** A colour picker for each of the orb's three colours. */
export function ColorFields({ colors, onChange }: ColorFieldsProps) {
  return (
    <div className="color-list">
      {COLOR_FIELDS.map(({ key, label }) => (
        <label key={key} className="color-field">
          <span>{label}</span>
          <span className="color-value">
            <code>{colors[key].toUpperCase()}</code>
            <span className="color-chip" style={{ background: colors[key] }}>
              <input
                type="color"
                value={colors[key]}
                onChange={(event) => onChange({ ...colors, [key]: event.target.value })}
              />
            </span>
          </span>
        </label>
      ))}
    </div>
  )
}
