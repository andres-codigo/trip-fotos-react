import { render, fireEvent, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import { SELECT } from '@/constants/test'

import Select from '@/components/ui/form/select/Select'

const OPTIONS = [
	{ value: 'paris', label: 'Paris, France' },
	{ value: 'rome', label: 'Rome, Italy' },
]

const renderSelect = (props = {}) =>
	render(
		<Select
			id={SELECT.ID}
			label="City"
			value=""
			onChange={() => {}}
			options={OPTIONS}
			{...props}
		/>,
	)

describe('<Select />', () => {
	it('lists the placeholder first as an empty choice, then the options', () => {
		renderSelect({ placeholder: 'Choose a city' })

		const options = screen.getAllByRole('option')
		expect(options.map((option) => option.textContent)).toEqual([
			'Choose a city',
			'Paris, France',
			'Rome, Italy',
		])
		expect(options[0]).toHaveValue('')
		expect(screen.getByRole('combobox', { name: 'City' })).toHaveValue('')
	})

	it('has no empty choice without a placeholder', () => {
		renderSelect({ value: 'rome' })

		expect(screen.getAllByRole('option')).toHaveLength(2)
		expect(screen.getByRole('combobox', { name: 'City' })).toHaveValue(
			'rome',
		)
	})

	it('passes the change event to onChange', () => {
		const handleChange = vi.fn()
		renderSelect({ onChange: handleChange })

		fireEvent.change(screen.getByRole('combobox', { name: 'City' }), {
			target: { value: 'paris' },
		})

		expect(handleChange).toHaveBeenCalledTimes(1)
		expect(handleChange.mock.calls[0][0].target.value).toBe('paris')
	})

	it('reads the helper text before the error and marks the field required and invalid', () => {
		renderSelect({
			helpText: 'The city this photo was taken in.',
			isValid: false,
			message: 'Choose a city.',
			required: true,
		})

		const select = screen.getByRole('combobox', { name: /^City/ })
		expect(select).toBeRequired()
		expect(select).toHaveAttribute('aria-invalid', 'true')
		expect(select).toHaveAttribute(
			'aria-describedby',
			`${SELECT.ID}-help ${SELECT.ID}-error`,
		)
		expect(screen.getByRole('alert')).toHaveTextContent('Choose a city.')
		expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
	})

	it('can be disabled', () => {
		renderSelect({ disabled: true })

		expect(screen.getByRole('combobox', { name: 'City' })).toBeDisabled()
	})
})
