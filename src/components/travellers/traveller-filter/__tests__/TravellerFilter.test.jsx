import { useState } from 'react'

import {
	render,
	screen,
	fireEvent,
	waitFor,
	within,
} from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import {
	FILTER_PILL,
	TRAVELLER_FILTER,
	MOCK_LEGACY_CITIES,
} from '@/constants/test'
import {
	TRAVELLER_FILTER_CONFIG,
	TRIP_TAGS,
	TRIP_TAGS_CONFIG,
} from '@/constants/travellers'

import TravellerFilter from '@/components/travellers/traveller-filter/TravellerFilter'

const options = [
	{ ...MOCK_LEGACY_CITIES.TOKYO, count: 2 },
	{ ...MOCK_LEGACY_CITIES.PRAGUE, count: 1 },
]

// A chip's accessible name: its label, then the count's label
const chipName = (label, count) =>
	`${label}, ${TRAVELLER_FILTER_CONFIG.COUNT_LABEL(count)}`

// Finds a city chip by its label, whatever its count
const cityLabel = (label) => new RegExp(`^${label}\\b`)

const manyOptions = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'].map(
	(name) => ({ id: name.toLowerCase(), label: `${name}, Land`, count: 1 }),
)

const renderFilter = (props = {}) => {
	const onToggle = vi.fn()
	const onShowAll = vi.fn()
	render(
		<TravellerFilter
			options={options}
			matchCount={4}
			onToggle={onToggle}
			onShowAll={onShowAll}
			{...props}
		/>,
	)
	return { onToggle, onShowAll }
}

// Holds the ticks like useCityFilter does, so a test can follow the filter through several clicks
const StatefulFilter = ({ initial = [], filterOptions = options }) => {
	const [selectedIds, setSelectedIds] = useState(initial)
	return (
		<TravellerFilter
			options={filterOptions}
			selectedIds={selectedIds}
			matchCount={selectedIds.length || 9}
			onToggle={(id, isSelected) =>
				setSelectedIds((previous) =>
					isSelected
						? [...previous, id]
						: previous.filter((item) => item !== id),
				)
			}
			onShowAll={() => setSelectedIds([])}
		/>
	)
}

const inline = () => within(screen.getByTestId(TRAVELLER_FILTER.ROOT))

// A pill's name starts with its label, then ", N selected" once picked
const pill = (label) =>
	inline().getByRole('button', { name: new RegExp(`^${label}`) })

const openPill = (label = TRAVELLER_FILTER_CONFIG.CITY_LABEL) => {
	fireEvent.click(pill(label))
	return inline()
}

const search = (value, scope = inline()) =>
	fireEvent.change(scope.getByTestId(TRAVELLER_FILTER.SEARCH), {
		target: { value },
	})

const openSheet = () => {
	fireEvent.click(screen.getByTestId(TRAVELLER_FILTER.TRIGGER))
	return within(screen.getByRole('dialog'))
}

describe('<TravellerFilter />', () => {
	describe('row of pills from 769px', () => {
		it('names the row from its hidden legend and lists the cities in the City pill', () => {
			renderFilter()

			expect(
				screen.getByRole('group', {
					name: TRAVELLER_FILTER_CONFIG.LEGEND,
				}),
			).toHaveAttribute('data-cy', TRAVELLER_FILTER.ROOT)
			expect(
				inline().queryByTestId(TRAVELLER_FILTER.CHECKBOX),
			).not.toBeInTheDocument()
			openPill()
			const checkboxes = inline().getAllByTestId(
				TRAVELLER_FILTER.CHECKBOX,
			)
			expect(checkboxes).toHaveLength(2)
			checkboxes.forEach((checkbox) => expect(checkbox).not.toBeChecked())
			expect(
				inline().getByLabelText(
					cityLabel(MOCK_LEGACY_CITIES.TOKYO.label),
				),
			).toHaveAttribute('id', 'filter-tokyo')
		})

		it('ticks the selected options only and counts them on the City pill', () => {
			renderFilter({ selectedIds: [MOCK_LEGACY_CITIES.PRAGUE.id] })

			expect(
				pill(TRAVELLER_FILTER_CONFIG.CITY_LABEL),
			).toHaveAccessibleName(
				`${TRAVELLER_FILTER_CONFIG.CITY_LABEL}, 1 selected`,
			)
			openPill()

			expect(
				inline().getByLabelText(
					cityLabel(MOCK_LEGACY_CITIES.PRAGUE.label),
				),
			).toBeChecked()
			expect(
				inline().getByLabelText(
					cityLabel(MOCK_LEGACY_CITIES.TOKYO.label),
				),
			).not.toBeChecked()
		})

		it('calls onToggle with the new state', () => {
			const { onToggle } = renderFilter({
				selectedIds: [MOCK_LEGACY_CITIES.PRAGUE.id],
			})
			openPill()

			fireEvent.click(
				inline().getByLabelText(
					cityLabel(MOCK_LEGACY_CITIES.TOKYO.label),
				),
			)
			expect(onToggle).toHaveBeenCalledWith(
				MOCK_LEGACY_CITIES.TOKYO.id,
				true,
			)

			fireEvent.click(
				inline().getByLabelText(
					cityLabel(MOCK_LEGACY_CITIES.PRAGUE.label),
				),
			)
			expect(onToggle).toHaveBeenCalledWith(
				MOCK_LEGACY_CITIES.PRAGUE.id,
				false,
			)
		})

		it('names each city with its count and greys out one at 0 unless it is ticked', () => {
			renderFilter({
				options: [
					{ ...options[0], count: 0 },
					{ ...options[1], count: 0 },
				],
				selectedIds: [MOCK_LEGACY_CITIES.PRAGUE.id],
			})
			openPill()

			expect(
				inline().getByRole('checkbox', {
					name: chipName(MOCK_LEGACY_CITIES.TOKYO.label, 0),
				}),
			).toBeDisabled()
			expect(
				inline().getByRole('checkbox', {
					name: chipName(MOCK_LEGACY_CITIES.PRAGUE.label, 0),
				}),
			).toBeEnabled()
		})

		it('offers Show all trips as a button, disabled until a city is ticked', () => {
			const { onShowAll } = renderFilter()
			const showAll = inline().getByTestId(TRAVELLER_FILTER.SHOW_ALL)

			expect(showAll.tagName).toBe('BUTTON')
			expect(showAll).toHaveAttribute('type', 'button')
			expect(showAll).toHaveTextContent(TRAVELLER_FILTER_CONFIG.SHOW_ALL)
			expect(showAll).toHaveAttribute('aria-disabled', 'true')

			fireEvent.click(showAll)
			expect(onShowAll).not.toHaveBeenCalled()
		})

		it('calls onShowAll once a city is ticked', () => {
			const { onShowAll } = renderFilter({
				selectedIds: [MOCK_LEGACY_CITIES.TOKYO.id],
			})
			const showAll = inline().getByTestId(TRAVELLER_FILTER.SHOW_ALL)

			expect(showAll).toHaveAttribute('aria-disabled', 'false')
			fireEvent.click(showAll)
			expect(onShowAll).toHaveBeenCalledTimes(1)
		})

		it('keeps focus on Show all trips after a reset', () => {
			render(<StatefulFilter initial={[MOCK_LEGACY_CITIES.TOKYO.id]} />)
			const showAll = inline().getByTestId(TRAVELLER_FILTER.SHOW_ALL)
			showAll.focus()

			fireEvent.click(showAll)

			expect(showAll).toHaveAttribute('aria-disabled', 'true')
			expect(showAll).toBeEnabled()
			expect(showAll).toHaveFocus()
		})

		it('announces the selection politely', () => {
			const { rerender } = render(
				<TravellerFilter
					options={options}
					matchCount={4}
					onToggle={vi.fn()}
					onShowAll={vi.fn()}
				/>,
			)
			const status = screen.getByTestId(TRAVELLER_FILTER.STATUS)

			expect(status).toHaveAttribute('aria-live', 'polite')
			expect(status).toHaveTextContent('All trips')

			rerender(
				<TravellerFilter
					options={options}
					selectedIds={[MOCK_LEGACY_CITIES.TOKYO.id]}
					matchCount={1}
					onToggle={vi.fn()}
					onShowAll={vi.fn()}
				/>,
			)
			expect(status).toHaveTextContent('1 city selected')
		})

		it('clears only the cities from the City pill', () => {
			const { onToggle } = renderFilter({
				selectedIds: [
					MOCK_LEGACY_CITIES.PRAGUE.id,
					MOCK_LEGACY_CITIES.TOKYO.id,
				],
			})
			openPill()

			fireEvent.click(inline().getByTestId(FILTER_PILL.CLEAR))

			expect(onToggle.mock.calls).toEqual([
				[MOCK_LEGACY_CITIES.PRAGUE.id, false],
				[MOCK_LEGACY_CITIES.TOKYO.id, false],
			])
		})

		it('hides the search at or below the threshold', () => {
			renderFilter({ options: manyOptions.slice(0, 4) })
			openPill()

			expect(
				inline().queryByTestId(TRAVELLER_FILTER.SEARCH),
			).not.toBeInTheDocument()
		})

		it('narrows the chips by search and says when nothing matches', () => {
			renderFilter({ options: manyOptions })
			openPill()

			search('cha')
			expect(
				inline().getAllByTestId(TRAVELLER_FILTER.CHECKBOX),
			).toHaveLength(1)

			search('zzz')
			expect(
				inline().queryByTestId(TRAVELLER_FILTER.CHECKBOX),
			).not.toBeInTheDocument()
			expect(
				inline().getByTestId(TRAVELLER_FILTER.EMPTY),
			).toHaveTextContent(TRAVELLER_FILTER_CONFIG.NO_MATCH('zzz'))
		})

		it('keeps ticks on cities hidden by the search', () => {
			render(
				<StatefulFilter
					initial={['alpha']}
					filterOptions={manyOptions}
				/>,
			)
			openPill()

			search('bra')
			fireEvent.click(inline().getByLabelText(cityLabel('Bravo, Land')))
			search('')

			expect(
				inline().getByLabelText(cityLabel('Alpha, Land')),
			).toBeChecked()
			expect(
				inline().getByLabelText(cityLabel('Bravo, Land')),
			).toBeChecked()
		})
	})

	describe('mobile trigger and sheet', () => {
		it('summarises the filter on the trigger', () => {
			render(<StatefulFilter />)
			const trigger = screen.getByTestId(TRAVELLER_FILTER.TRIGGER)

			expect(trigger).toHaveAttribute('type', 'button')
			expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
			expect(trigger).toHaveAttribute('aria-expanded', 'false')
			expect(trigger).toHaveTextContent(
				`${TRAVELLER_FILTER_CONFIG.TRIGGER_LABEL}All trips`,
			)

			fireEvent.click(
				openPill().getByLabelText(
					cityLabel(MOCK_LEGACY_CITIES.TOKYO.label),
				),
			)
			expect(trigger).toHaveTextContent('1 city')
		})

		it('opens a named modal sheet with its own checkboxes', () => {
			render(<StatefulFilter />)
			const sheet = openSheet()

			expect(
				screen.getByRole('dialog', {
					name: TRAVELLER_FILTER_CONFIG.SHEET_TITLE,
				}),
			).toBeInTheDocument()
			expect(
				screen.getByTestId(TRAVELLER_FILTER.TRIGGER),
			).toHaveAttribute('aria-expanded', 'true')
			expect(
				sheet.getByLabelText(cityLabel(MOCK_LEGACY_CITIES.TOKYO.label)),
			).toHaveAttribute('id', 'sheet-filter-tokyo')
		})

		it('filters live and states the result on the main button', () => {
			render(<StatefulFilter />)
			const sheet = openSheet()

			expect(
				sheet.getByTestId(TRAVELLER_FILTER.SHOW_MATCHES),
			).toHaveTextContent(TRAVELLER_FILTER_CONFIG.SHOW_MATCHES(9))

			fireEvent.click(
				sheet.getByLabelText(
					cityLabel(MOCK_LEGACY_CITIES.PRAGUE.label),
				),
			)

			expect(
				sheet.getByLabelText(
					cityLabel(MOCK_LEGACY_CITIES.PRAGUE.label),
				),
			).toBeChecked()
			// The sheet hides the page from assistive technology, so the trigger shows the shared state
			expect(
				screen.getByTestId(TRAVELLER_FILTER.TRIGGER),
			).toHaveTextContent('1 city')
			expect(
				sheet.getByTestId(TRAVELLER_FILTER.SHOW_MATCHES),
			).toHaveTextContent('Show 1 traveller')
		})

		it('resets from the sheet footer', () => {
			render(<StatefulFilter initial={[MOCK_LEGACY_CITIES.TOKYO.id]} />)
			const sheet = openSheet()

			fireEvent.click(sheet.getByTestId(TRAVELLER_FILTER.SHOW_ALL))

			expect(
				sheet.getByLabelText(cityLabel(MOCK_LEGACY_CITIES.TOKYO.label)),
			).not.toBeChecked()
			expect(
				sheet.getByTestId(TRAVELLER_FILTER.SHOW_ALL),
			).toHaveAttribute('aria-disabled', 'true')
		})

		it.each([
			[
				'the main button',
				(sheet) =>
					fireEvent.click(
						sheet.getByTestId(TRAVELLER_FILTER.SHOW_MATCHES),
					),
			],
			[
				'the close button',
				(sheet) =>
					fireEvent.click(
						sheet.getByRole('button', {
							name: TRAVELLER_FILTER_CONFIG.CLOSE_LABEL,
						}),
					),
			],
			[
				'Escape',
				() =>
					fireEvent.keyDown(screen.getByRole('dialog'), {
						key: 'Escape',
					}),
			],
		])('closes on %s and keeps the ticks', (_, close) => {
			render(<StatefulFilter />)
			const sheet = openSheet()
			fireEvent.click(
				sheet.getByLabelText(cityLabel(MOCK_LEGACY_CITIES.TOKYO.label)),
			)

			close(sheet)

			expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
			expect(
				screen.getByTestId(TRAVELLER_FILTER.TRIGGER),
			).toHaveTextContent('1 city')
		})

		it('returns focus to the trigger when the sheet closes', async () => {
			render(<StatefulFilter />)
			const trigger = screen.getByTestId(TRAVELLER_FILTER.TRIGGER)
			trigger.focus()
			const sheet = openSheet()

			fireEvent.click(sheet.getByTestId(TRAVELLER_FILTER.SHOW_MATCHES))

			// Radix restores focus on a timeout after the content unmounts
			await waitFor(() => expect(trigger).toHaveFocus())
		})

		it('starts the sheet search empty each time it opens', () => {
			render(<StatefulFilter filterOptions={manyOptions} />)
			let sheet = openSheet()
			search('alp', sheet)
			fireEvent.click(sheet.getByTestId(TRAVELLER_FILTER.SHOW_MATCHES))

			sheet = openSheet()
			expect(sheet.getByTestId(TRAVELLER_FILTER.SEARCH)).toHaveValue('')
		})
	})

	describe('trip tags', () => {
		const tagOptions = {
			whoWith: [
				{ ...TRIP_TAGS.COUPLE, count: 3 },
				{ ...TRIP_TAGS.SOLO, count: 2 },
			],
			tripKinds: [{ ...TRIP_TAGS.ROAD_TRIP, count: 3 }],
			budget: [],
		}
		const none = { whoWith: [], tripKinds: [], budget: [] }

		const pillLabels = () =>
			inline()
				.getAllByTestId(TRAVELLER_FILTER.PILL)
				.map((root) => within(root).getByTestId(FILTER_PILL.BUTTON))
				.map((button) => button.textContent)

		it('shows only the City pill when no trip has a tag', () => {
			renderFilter()

			expect(pillLabels()).toEqual([TRAVELLER_FILTER_CONFIG.CITY_LABEL])
		})

		it('adds a pill per sub-group in use, each tag with its trip count', () => {
			renderFilter({ tagOptions, selectedTags: none })

			expect(pillLabels()).toEqual([
				TRAVELLER_FILTER_CONFIG.CITY_LABEL,
				TRIP_TAGS_CONFIG.LEGENDS.whoWith,
				TRIP_TAGS_CONFIG.LEGENDS.tripKinds,
			])
			openPill(TRIP_TAGS_CONFIG.LEGENDS.tripKinds)
			expect(
				inline().getByText(TRAVELLER_FILTER_CONFIG.TAG_HINT),
			).toBeInTheDocument()
			expect(
				inline().getByRole('checkbox', {
					name: chipName(TRIP_TAGS.ROAD_TRIP.label, 3),
				}),
			).not.toBeChecked()
		})

		it('clears only its own sub-group from a tag pill', () => {
			const onToggleTag = vi.fn()
			renderFilter({
				tagOptions,
				selectedTags: {
					...none,
					whoWith: [TRIP_TAGS.COUPLE.id, TRIP_TAGS.SOLO.id],
					tripKinds: [TRIP_TAGS.ROAD_TRIP.id],
				},
				onToggleTag,
			})
			expect(pill(TRIP_TAGS_CONFIG.LEGENDS.whoWith)).toHaveAccessibleName(
				`${TRIP_TAGS_CONFIG.LEGENDS.whoWith}, 2 selected`,
			)
			openPill(TRIP_TAGS_CONFIG.LEGENDS.whoWith)

			fireEvent.click(inline().getByTestId(FILTER_PILL.CLEAR))

			expect(onToggleTag.mock.calls).toEqual([
				['whoWith', TRIP_TAGS.COUPLE.id, false],
				['whoWith', TRIP_TAGS.SOLO.id, false],
			])
		})

		it('ticks a tag through onToggleTag', () => {
			const onToggleTag = vi.fn()
			renderFilter({ tagOptions, selectedTags: none, onToggleTag })

			fireEvent.click(
				openPill(TRIP_TAGS_CONFIG.LEGENDS.whoWith).getByRole(
					'checkbox',
					{
						name: chipName(TRIP_TAGS.SOLO.label, 2),
					},
				),
			)

			expect(onToggleTag).toHaveBeenCalledWith(
				'whoWith',
				TRIP_TAGS.SOLO.id,
				true,
			)
		})

		it.each([
			[[], [TRIP_TAGS.COUPLE.id], 'All trips', '1 tag selected', '1 tag'],
			[
				[MOCK_LEGACY_CITIES.TOKYO.id],
				[TRIP_TAGS.COUPLE.id],
				'',
				'1 city and 1 tag selected',
				'1 city · 1 tag',
			],
		])(
			'names cities %j and tags %j in the status and on the trigger',
			(selectedIds, whoWith, _, status, summary) => {
				const { onShowAll } = renderFilter({
					tagOptions,
					selectedIds,
					selectedTags: { ...none, whoWith },
				})

				expect(
					screen.getByTestId(TRAVELLER_FILTER.STATUS),
				).toHaveTextContent(status)
				expect(
					screen.getByTestId(TRAVELLER_FILTER.TRIGGER),
				).toHaveTextContent(summary)
				fireEvent.click(inline().getByTestId(TRAVELLER_FILTER.SHOW_ALL))
				expect(onShowAll).toHaveBeenCalledTimes(1)
			},
		)

		it('greys out a tag at 0 in the sheet unless it is ticked', () => {
			renderFilter({
				tagOptions: {
					...tagOptions,
					whoWith: [
						{ ...TRIP_TAGS.COUPLE, count: 0 },
						{ ...TRIP_TAGS.SOLO, count: 0 },
					],
				},
				selectedTags: { ...none, whoWith: [TRIP_TAGS.SOLO.id] },
			})
			const sheet = openSheet()

			expect(
				sheet.getByRole('checkbox', {
					name: chipName(TRIP_TAGS.COUPLE.label, 0),
				}),
			).toBeDisabled()
			expect(
				sheet.getByRole('checkbox', {
					name: chipName(TRIP_TAGS.SOLO.label, 0),
				}),
			).toBeEnabled()
		})

		it('heads the sheet Filter, with Cities and Trip tags sections', () => {
			renderFilter({ tagOptions, selectedTags: none })
			const sheet = openSheet()

			expect(
				sheet.getByRole('heading', {
					name: TRAVELLER_FILTER_CONFIG.CITIES_HEADING,
				}),
			).toBeInTheDocument()
			expect(
				sheet.getByRole('checkbox', {
					name: chipName(TRIP_TAGS.COUPLE.label, 3),
				}),
			).toHaveAttribute('id', 'sheet-filter-whoWith-couple')
		})
	})
})
