import './Slider.css'
import type { CSSProperties } from 'react'

export interface SliderProps {
  label: string
  hint: string
  min: number
  max: number
  step: number
  value: number
  /** How the value is shown and announced. */
  format: (value: number) => string
  disabled?: boolean
  onChange: (value: number) => void
}

/** A range input with a label, a hint and the formatted value. */
export function Slider({ label, hint, min, max, step, value, format, disabled, onChange }: SliderProps) {
  const fill = ((value - min) / (max - min)) * 100
  return (
    <label className="slider" aria-disabled={disabled || undefined}>
      <span className="slider-head">
        <span className="toggle-text">
          <span>{label}</span>
          <small>{hint}</small>
        </span>
        <output className="slider-value tabular">{format(value)}</output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={format(value)}
        style={{ '--fill': `${fill}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}
