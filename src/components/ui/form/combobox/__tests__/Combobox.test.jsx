import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'

import { COMBOBOX } from '@/constants/test'

import Combobox from '@/components/ui/form/combobox/Combobox'

const LABEL = 'Search for a city'
const QUERY = 'syd'
const STATUS = '2 cities found.'
const ERROR = 'Add at least one city.'
const DESCRIBED_BY = 'cities-error'

const OPTIONS = [
	{ id: 'a', label: 'Sydney, New South Wales, Australia' },
	{ id: 'b', label: 'Sydney, Nova Scotia, Canada' },
]

const Harness = ({ onSelect = vi.fn(), options = OPTIONS, ...props }) => {
	const [value, setValue] = useState('')
	return (
		<form onSubmit={props.onSubmit ?? ((e) => e.preventDefault())}>
			<Combobox
				id="city"
				label={LABEL}
				value={value}
				onChange={setValue}
				options={options}
				onSelect={onSelect}
				{...props}
			/>
		</form>
	)
}

const getInput = () => screen.getByRole('combobox', { name: LABEL })

describe('<Combobox />', () => {
	it('renders a labelled combobox, collapsed until typing', () => {
		render(<Harness />)
		const input = getInput()
		expect(input).toHaveAttribute('aria-expanded', 'false')
		expect(input).toHaveAttribute('aria-autocomplete', 'list')
		expect(screen.queryByRole('listbox')).toBeNull()
	})

	it('opens the listbox when typing and links it to the input', () => {
		render(<Harness />)
		fireEvent.change(getInput(), { target: { value: QUERY } })

		const listbox = screen.getByRole('listbox')
		expect(getInput()).toHaveAttribute('aria-expanded', 'true')
		expect(getInput()).toHaveAttribute('aria-controls', listbox.id)
		expect(screen.getAllByRole('option')).toHaveLength(2)
	})

	it('stays collapsed with no options', () => {
		render(<Harness options={[]} />)
		fireEvent.change(getInput(), { target: { value: QUERY } })
		expect(getInput()).toHaveAttribute('aria-expanded', 'false')
	})

	it('moves the active option with arrow keys and wraps', () => {
		render(<Harness />)
		const input = getInput()
		fireEvent.change(input, { target: { value: QUERY } })

		fireEvent.keyDown(input, { key: 'ArrowDown' })
		const [first, second] = screen.getAllByRole('option')
		expect(input).toHaveAttribute('aria-activedescendant', first.id)
		expect(first).toHaveAttribute('aria-selected', 'true')

		fireEvent.keyDown(input, { key: 'ArrowDown' })
		expect(input).toHaveAttribute('aria-activedescendant', second.id)

		fireEvent.keyDown(input, { key: 'ArrowDown' })
		expect(input).toHaveAttribute('aria-activedescendant', first.id)

		fireEvent.keyDown(input, { key: 'ArrowUp' })
		expect(input).toHaveAttribute('aria-activedescendant', second.id)
	})

	it('selects the active option with Enter, clears and closes', () => {
		const onSelect = vi.fn()
		render(<Harness onSelect={onSelect} />)
		const input = getInput()
		fireEvent.change(input, { target: { value: QUERY } })
		fireEvent.keyDown(input, { key: 'ArrowDown' })
		fireEvent.keyDown(input, { key: 'Enter' })

		expect(onSelect).toHaveBeenCalledWith(OPTIONS[0])
		expect(input).toHaveValue('')
		expect(screen.queryByRole('listbox')).toBeNull()
	})

	it('selects an option on click', () => {
		const onSelect = vi.fn()
		render(<Harness onSelect={onSelect} />)
		fireEvent.change(getInput(), { target: { value: QUERY } })
		fireEvent.click(screen.getAllByRole('option')[1])

		expect(onSelect).toHaveBeenCalledWith(OPTIONS[1])
	})

	it('never adds typed text on Enter and does not submit the form', () => {
		const onSelect = vi.fn()
		const onSubmit = vi.fn((e) => e.preventDefault())
		render(
			<Harness
				onSelect={onSelect}
				onSubmit={onSubmit}
			/>,
		)
		const input = getInput()
		fireEvent.change(input, { target: { value: QUERY } })
		const event = fireEvent.keyDown(input, { key: 'Enter' })

		expect(event).toBe(false)
		expect(onSelect).not.toHaveBeenCalled()
		expect(input).toHaveValue(QUERY)
	})

	it('closes with Escape, then clears on a second Escape', () => {
		render(<Harness />)
		const input = getInput()
		fireEvent.change(input, { target: { value: QUERY } })

		fireEvent.keyDown(input, { key: 'Escape' })
		expect(screen.queryByRole('listbox')).toBeNull()
		expect(input).toHaveValue(QUERY)

		fireEvent.keyDown(input, { key: 'Escape' })
		expect(input).toHaveValue('')
	})

	it('closes on blur', () => {
		render(<Harness />)
		const input = getInput()
		fireEvent.change(input, { target: { value: QUERY } })
		fireEvent.blur(input)
		expect(screen.queryByRole('listbox')).toBeNull()
	})

	it('announces the status message and links it and errors to the input', () => {
		render(
			<Harness
				statusMessage={STATUS}
				describedBy={DESCRIBED_BY}
				isValid={false}
				required
			/>,
		)
		const status = screen.getByTestId(COMBOBOX.STATUS)
		expect(status).toHaveAttribute('role', 'status')
		expect(status).toHaveTextContent(STATUS)

		const input = getInput()
		expect(input.getAttribute('aria-describedby')).toBe(
			`${status.id} ${DESCRIBED_BY}`,
		)
		expect(input).toHaveAttribute('aria-invalid', 'true')
		expect(input).toHaveAttribute('aria-required', 'true')
	})

	it('shows its own error under the label, before the input, with a hidden "!" icon', () => {
		render(
			<Harness
				statusMessage={STATUS}
				isValid={false}
				message={ERROR}
			/>,
		)
		const label = screen.getByText(LABEL, {
			selector: 'label',
			exact: false,
		})
		const error = screen.getByRole('alert')
		const input = getInput()

		expect(error).toHaveTextContent(ERROR)
		expect(
			label.compareDocumentPosition(error) &
				Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy()
		expect(
			error.compareDocumentPosition(input) &
				Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy()
		expect(screen.getByText('!')).toHaveAttribute('aria-hidden', 'true')
		expect(input.getAttribute('aria-describedby')).toBe(
			`${screen.getByTestId(COMBOBOX.STATUS).id} ${error.id}`,
		)
	})

	it('marks a required field visually and focuses the input from its label', () => {
		render(<Harness required />)
		const label = screen.getByText(LABEL, { exact: false })
		expect(label.tagName).toBe('LABEL')
		expect(label.querySelector('[aria-hidden="true"]')).toHaveTextContent(
			'*',
		)

		fireEvent.click(label)
		expect(label.htmlFor).toBe(getInput().id)
	})
})
