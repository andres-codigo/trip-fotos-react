import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import ChoiceChip from '@/components/ui/choice-chip/ChoiceChip'

const LABEL = 'Road trip'
const RADIO_NAME = 'who'

const renderChip = (props = {}) => {
	const onChange = vi.fn()
	render(
		<ChoiceChip
			id="kind-road-trip"
			label={LABEL}
			onChange={onChange}
			{...props}
		/>,
	)
	return { onChange }
}

describe('<ChoiceChip />', () => {
	it.each([
		[false, true],
		[true, false],
	])('reports a checkbox checked %s as %s when clicked', (checked, next) => {
		const { onChange } = renderChip({ checked })

		fireEvent.click(screen.getByRole('checkbox', { name: LABEL }))

		expect(onChange).toHaveBeenCalledTimes(1)
		expect(onChange).toHaveBeenCalledWith(next)
	})

	it('picks an unchecked radio', () => {
		const { onChange } = renderChip({ type: 'radio', name: RADIO_NAME })

		fireEvent.click(screen.getByRole('radio', { name: LABEL }))

		expect(onChange).toHaveBeenCalledTimes(1)
		expect(onChange).toHaveBeenCalledWith(true)
	})

	it('clears a checked radio when it is clicked again', () => {
		const { onChange } = renderChip({
			type: 'radio',
			name: RADIO_NAME,
			checked: true,
		})

		fireEvent.click(screen.getByRole('radio', { name: LABEL }))

		expect(onChange).toHaveBeenCalledTimes(1)
		expect(onChange).toHaveBeenCalledWith(false)
	})

	it('clears a checked radio when its label is clicked again', () => {
		const { onChange } = renderChip({
			type: 'radio',
			name: RADIO_NAME,
			checked: true,
		})

		fireEvent.click(screen.getByText(LABEL))

		expect(onChange).toHaveBeenCalledWith(false)
	})

	it.each([
		[true, [[false]]],
		[false, []],
	])('on Space, a radio checked %s reports %j', (checked, calls) => {
		const { onChange } = renderChip({
			type: 'radio',
			name: RADIO_NAME,
			checked,
		})

		fireEvent.keyDown(screen.getByRole('radio', { name: LABEL }), {
			key: ' ',
		})

		expect(onChange.mock.calls).toEqual(calls)
	})

	it('shows the count after the label as part of its name', () => {
		renderChip({ count: 3 })

		expect(
			screen.getByRole('checkbox', { name: 'Road trip · 3' }),
		).toBeInTheDocument()
	})

	it('names the count with its countLabel in place of the bare number', () => {
		renderChip({ count: 0, countLabel: '0 trips' })

		expect(
			screen.getByRole('checkbox', { name: 'Road trip, 0 trips' }),
		).toBeInTheDocument()
	})

	it('shows no count when none is given', () => {
		renderChip()

		expect(
			screen.getByRole('checkbox', { name: LABEL }),
		).toBeInTheDocument()
	})

	it('disables the input', () => {
		renderChip({ disabled: true })

		expect(screen.getByRole('checkbox', { name: LABEL })).toBeDisabled()
	})
})
