import { render, screen, fireEvent, within } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import {
	TRAVEL_STYLE_CONFIG,
	TRAVEL_STYLE_FIELDS,
	TRAVEL_STYLE_OPTIONS,
} from '@/constants/travellers'

import TravelStyleFields from '@/components/forms/travel-style-fields/TravelStyleFields'

const { WHO_WITH, TRIP_KINDS, BUDGET } = TRAVEL_STYLE_FIELDS
const { LEGENDS } = TRAVEL_STYLE_CONFIG

const EMPTY = { [WHO_WITH]: null, [TRIP_KINDS]: [], [BUDGET]: null }

const renderFields = (value = {}, props = {}) => {
	const onChange = vi.fn()
	render(
		<TravelStyleFields
			value={{ ...EMPTY, ...value }}
			onChange={onChange}
			{...props}
		/>,
	)
	return { onChange }
}

const group = (field) =>
	screen.getByRole('group', { name: new RegExp(`^${LEGENDS[field]}`) })

const toggle = () =>
	screen.getByRole('button', {
		name: /^(\+ Add more details|− Fewer details)$/,
	})

describe('<TravelStyleFields />', () => {
	it('names the group and says it is optional in its help text', () => {
		renderFields()

		const root = screen.getByRole('group', {
			name: TRAVEL_STYLE_CONFIG.GROUP_LEGEND,
		})
		expect(root).toHaveAccessibleDescription(
			`${TRAVEL_STYLE_CONFIG.OPTIONAL} ${TRAVEL_STYLE_CONFIG.GROUP_HELP}`,
		)
	})

	it.each([
		[WHO_WITH, TRAVEL_STYLE_CONFIG.PICK_ONE, 'radio'],
		[TRIP_KINDS, TRAVEL_STYLE_CONFIG.PICK_ANY, 'checkbox'],
	])('shows %s with its hint and its options', (field, hint, role) => {
		renderFields()

		expect(group(field)).toHaveAccessibleName(`${LEGENDS[field]} ${hint}`)
		expect(
			within(group(field))
				.getAllByRole(role)
				.map((input) => input.labels[0].textContent),
		).toEqual(TRAVEL_STYLE_OPTIONS[field].map(({ label }) => label))
	})

	it.each([
		['picks', null, 'couple'],
		['clears', 'couple', null],
	])('%s a who-with radio', (_, saved, expected) => {
		const { onChange } = renderFields({ [WHO_WITH]: saved })

		fireEvent.click(screen.getByRole('radio', { name: 'Couple' }))

		expect(onChange).toHaveBeenCalledWith(WHO_WITH, expected)
	})

	it.each([
		[
			'adds a kind in option order',
			['hiking'],
			'Road trip',
			['road-trip', 'hiking'],
		],
		['removes a kind', ['road-trip', 'hiking'], 'Road trip', ['hiking']],
	])('%s', (_, saved, label, expected) => {
		const { onChange } = renderFields({ [TRIP_KINDS]: saved })

		fireEvent.click(screen.getByRole('checkbox', { name: label }))

		expect(onChange).toHaveBeenCalledWith(TRIP_KINDS, expected)
	})

	it('keeps Budget folded away at rest and opens it on the toggle', () => {
		renderFields()

		expect(toggle()).toHaveTextContent(TRAVEL_STYLE_CONFIG.MORE_DETAILS)
		expect(toggle()).toHaveAttribute('aria-expanded', 'false')
		expect(
			screen.queryByRole('group', {
				name: new RegExp(`^${LEGENDS[BUDGET]}`),
			}),
		).not.toBeInTheDocument()

		fireEvent.click(toggle())

		expect(toggle()).toHaveTextContent(TRAVEL_STYLE_CONFIG.FEWER_DETAILS)
		expect(toggle()).toHaveAttribute('aria-expanded', 'true')
		expect(group(BUDGET)).toBeVisible()
		expect(
			document.getElementById(toggle().getAttribute('aria-controls')),
		).toContainElement(group(BUDGET))

		fireEvent.click(toggle())

		expect(toggle()).toHaveAttribute('aria-expanded', 'false')
	})

	it('starts open for a trip saved with a budget, and clears the budget', () => {
		const { onChange } = renderFields({ [BUDGET]: 'mid-range' })

		expect(toggle()).toHaveAttribute('aria-expanded', 'true')
		expect(screen.getByRole('radio', { name: 'Mid-range' })).toBeChecked()

		fireEvent.click(screen.getByRole('radio', { name: 'Mid-range' }))

		expect(onChange).toHaveBeenCalledWith(BUDGET, null)
	})

	it('disables every choice and the toggle', () => {
		renderFields({}, { disabled: true })

		screen
			.getAllByRole('radio')
			.concat(screen.getAllByRole('checkbox'))
			.forEach((input) => expect(input).toBeDisabled())
		expect(toggle()).toBeDisabled()
	})
})
