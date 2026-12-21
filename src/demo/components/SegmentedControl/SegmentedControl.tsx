import './SegmentedControl.css'
import type { CSSProperties, ReactNode } from 'react'

export interface SegmentedOption<T extends string> {
  value: T
  label: ReactNode
}

export interface SegmentedControlProps<T extends string> {
  /** Accessible name of the group. */
  label: string
  options: readonly SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Compact variant for the side panel. */
  small?: boolean
}

/** A single-choice pill group with a sliding thumb. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  small = false,
}: SegmentedControlProps<T>) {
  const index = options.findIndex((option) => option.value === value)
  const style = { '--index': index, '--count': options.length } as CSSProperties

  return (
    <div className={small ? 'segmented small' : 'segmented'} role="radiogroup" aria-label={label} style={style}>
      <span className="segmented-thumb" aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
