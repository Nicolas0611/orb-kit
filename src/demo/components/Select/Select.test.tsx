import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Select } from './Select.js'

const OPTIONS = [
  { value: 'sphere', label: 'Sphere' },
  { value: 'pill', label: 'Pill' },
] as const

describe('<Select />', () => {
  it('is a labelled dropdown showing the current value', () => {
    render(<Select label="Shape" options={OPTIONS} value="pill" onChange={() => {}} />)
    const select = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Shape' })
    expect(select.value).toBe('pill')
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Sphere', 'Pill'])
  })

  it('reports the chosen value', () => {
    const onChange = vi.fn()
    render(<Select label="Shape" options={OPTIONS} value="sphere" onChange={onChange} />)
    fireEvent.change(screen.getByRole('combobox', { name: 'Shape' }), { target: { value: 'pill' } })
    expect(onChange).toHaveBeenCalledWith('pill')
  })
})
