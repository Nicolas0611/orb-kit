import './Select.css'
import { ChevronIcon } from '../icons/icons.js'

export interface SelectOption<T extends string> {
  value: T
  label: string
}

export interface SelectProps<T extends string> {
  /** Accessible name of the dropdown. */
  label: string
  options: readonly SelectOption<T>[]
  value: T
  onChange: (value: T) => void
}

/** A native dropdown, styled to match the panel. Native keeps it accessible and mobile friendly. */
export function Select<T extends string>({ label, options, value, onChange }: SelectProps<T>) {
  return (
    <span className="select">
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="select-chevron" aria-hidden="true">
        <ChevronIcon />
      </span>
    </span>
  )
}
