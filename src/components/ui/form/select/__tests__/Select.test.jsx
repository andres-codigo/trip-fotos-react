import { render, fireEvent, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import { MOCK_CITY_OPTIONS, SELECT } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import Select from '@/components/ui/form/select/Select'

const OPTIONS = MOCK_CITY_OPTIONS
const [FIRST, SECOND] = OPTIONS
const { LABEL, PLACEHOLDER } = GLOBAL.PHOTO_CITY
const ERROR = 'Choose a city.'

const renderSelect = (props = {}) =>
	render(
		<Select
			id={SELECT.ID}
			label={LABEL}
			value=""
			onChange={() => {}}
			options={OPTIONS}
			{...props}
		/>,
	)

describe('<Select />', () => {
	it('lists the placeholder first as an empty choice, then the options', () => {
		renderSelect({ placeholder: PLACEHOLDER })

		const options = screen.getAllByRole('option')
		expect(options.map((option) => option.textContent)).toEqual([
			PLACEHOLDER,
			FIRST.label,
			SECOND.label,
		])
		expect(options[0]).toHaveValue('')
		expect(screen.getByRole('combobox', { name: LABEL })).toHaveValue('')
	})

	it('has no empty choice without a placeholder', () => {
		renderSelect({ value: SECOND.value })

		expect(screen.getAllByRole('option')).toHaveLength(2)
		expect(screen.getByRole('combobox', { name: LABEL })).toHaveValue(
			SECOND.value,
		)
	})

	it('passes the change event to onChange', () => {
		const handleChange = vi.fn()
		renderSelect({ onChange: handleChange })

		fireEvent.change(screen.getByRole('combobox', { name: LABEL }), {
			target: { value: FIRST.value },
		})

		expect(handleChange).toHaveBeenCalledTimes(1)
		expect(handleChange.mock.calls[0][0].target.value).toBe(FIRST.value)
	})

	it('reads the helper text before the error and marks the field required and invalid', () => {
		renderSelect({
			helpText: 'The city this photo was taken in.',
			isValid: false,
			message: ERROR,
			required: true,
		})

		const select = screen.getByRole('combobox', {
			name: new RegExp(`^${LABEL}`),
		})
		expect(select).toBeRequired()
		expect(select).toHaveAttribute('aria-invalid', 'true')
		expect(select).toHaveAttribute(
			'aria-describedby',
			`${SELECT.ID}-help ${SELECT.ID}-error`,
		)
		expect(screen.getByRole('alert')).toHaveTextContent(ERROR)
		expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
	})

	it('can be disabled', () => {
		renderSelect({ disabled: true })

		expect(screen.getByRole('combobox', { name: LABEL })).toBeDisabled()
	})
})
