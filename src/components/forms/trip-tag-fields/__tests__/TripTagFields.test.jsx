import { render, screen, fireEvent, within } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import {
	TRIP_TAGS,
	TRIP_TAGS_CONFIG,
	TRIP_TAG_FIELDS,
	TRIP_TAG_OPTIONS,
} from '@/constants/travellers'

import TripTagFields from '@/components/forms/trip-tag-fields/TripTagFields'

const { WHO_WITH, TRIP_KINDS, BUDGET } = TRIP_TAG_FIELDS
const { LEGENDS } = TRIP_TAGS_CONFIG

const EMPTY = { [WHO_WITH]: null, [TRIP_KINDS]: [], [BUDGET]: null }

const renderFields = (value = {}, props = {}) => {
	const onChange = vi.fn()
	render(
		<TripTagFields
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
		name: (name) =>
			[
				TRIP_TAGS_CONFIG.MORE_DETAILS,
				TRIP_TAGS_CONFIG.FEWER_DETAILS,
			].includes(name),
	})

describe('<TripTagFields />', () => {
	it('names the group and says it is optional in its help text', () => {
		renderFields()

		const root = screen.getByRole('group', {
			name: TRIP_TAGS_CONFIG.GROUP_LEGEND,
		})
		expect(root).toHaveAccessibleDescription(TRIP_TAGS_CONFIG.GROUP_HELP)
	})

	it.each([
		[WHO_WITH, TRIP_TAGS_CONFIG.PICK_ONE, 'radio'],
		[TRIP_KINDS, TRIP_TAGS_CONFIG.PICK_ANY, 'checkbox'],
	])('shows %s with its hint and its options', (field, hint, role) => {
		renderFields()

		expect(group(field)).toHaveAccessibleName(`${LEGENDS[field]} ${hint}`)
		expect(
			within(group(field))
				.getAllByRole(role)
				.map((input) => input.labels[0].textContent),
		).toEqual(TRIP_TAG_OPTIONS[field].map(({ label }) => label))
	})

	it.each([
		['picks', null, TRIP_TAGS.COUPLE.id],
		['clears', TRIP_TAGS.COUPLE.id, null],
	])('%s a who-with radio', (_, saved, expected) => {
		const { onChange } = renderFields({ [WHO_WITH]: saved })

		fireEvent.click(
			screen.getByRole('radio', { name: TRIP_TAGS.COUPLE.label }),
		)

		expect(onChange).toHaveBeenCalledWith(WHO_WITH, expected)
	})

	it.each([
		[
			'adds a kind in option order',
			[TRIP_TAGS.HIKING.id],
			TRIP_TAGS.ROAD_TRIP.label,
			[TRIP_TAGS.ROAD_TRIP.id, TRIP_TAGS.HIKING.id],
		],
		[
			'removes a kind',
			[TRIP_TAGS.ROAD_TRIP.id, TRIP_TAGS.HIKING.id],
			TRIP_TAGS.ROAD_TRIP.label,
			[TRIP_TAGS.HIKING.id],
		],
	])('%s', (_, saved, label, expected) => {
		const { onChange } = renderFields({ [TRIP_KINDS]: saved })

		fireEvent.click(screen.getByRole('checkbox', { name: label }))

		expect(onChange).toHaveBeenCalledWith(TRIP_KINDS, expected)
	})

	it('keeps Budget folded away at rest and opens it on the toggle', () => {
		renderFields()

		expect(toggle()).toHaveTextContent(TRIP_TAGS_CONFIG.MORE_DETAILS)
		expect(toggle()).toHaveAttribute('aria-expanded', 'false')
		expect(
			screen.queryByRole('group', {
				name: new RegExp(`^${LEGENDS[BUDGET]}`),
			}),
		).not.toBeInTheDocument()

		fireEvent.click(toggle())

		expect(toggle()).toHaveTextContent(TRIP_TAGS_CONFIG.FEWER_DETAILS)
		expect(toggle()).toHaveAttribute('aria-expanded', 'true')
		expect(group(BUDGET)).toBeVisible()
		expect(
			document.getElementById(toggle().getAttribute('aria-controls')),
		).toContainElement(group(BUDGET))

		fireEvent.click(toggle())

		expect(toggle()).toHaveAttribute('aria-expanded', 'false')
	})

	it('starts open for a trip saved with a budget, and clears the budget', () => {
		const { onChange } = renderFields({ [BUDGET]: TRIP_TAGS.MID_RANGE.id })

		expect(toggle()).toHaveAttribute('aria-expanded', 'true')
		expect(
			screen.getByRole('radio', { name: TRIP_TAGS.MID_RANGE.label }),
		).toBeChecked()

		fireEvent.click(
			screen.getByRole('radio', { name: TRIP_TAGS.MID_RANGE.label }),
		)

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
