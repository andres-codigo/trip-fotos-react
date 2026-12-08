import { useState } from 'react'

import {
	render,
	screen,
	fireEvent,
	waitFor,
	within,
} from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import { TRAVELLER_FILTER } from '@/constants/test'
import {
	TRAVELLER_FILTER_CONFIG,
	TRIP_TAGS,
	TRIP_TAGS_CONFIG,
} from '@/constants/travellers'

import TravellerFilter from '@/components/travellers/traveller-filter/TravellerFilter'

const options = [
	{ id: 'tokyo', label: 'Tokyo, Japan' },
	{ id: 'prague', label: 'Prague, Czechia' },
]

const manyOptions = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo'].map(
	(name) => ({ id: name.toLowerCase(), label: `${name}, Land` }),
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

const search = (value, scope = inline()) =>
	fireEvent.change(scope.getByTestId(TRAVELLER_FILTER.SEARCH), {
		target: { value },
	})

const openSheet = () => {
	fireEvent.click(screen.getByTestId(TRAVELLER_FILTER.TRIGGER))
	return within(screen.getByRole('dialog'))
}

describe('<TravellerFilter />', () => {
	describe('inline filter', () => {
		it('names the fieldset from its heading and renders one unticked checkbox per option', () => {
			renderFilter()

			expect(
				screen.getByRole('group', {
					name: TRAVELLER_FILTER_CONFIG.LEGEND,
				}),
			).toHaveAttribute('data-cy', TRAVELLER_FILTER.ROOT)
			const checkboxes = inline().getAllByTestId(
				TRAVELLER_FILTER.CHECKBOX,
			)
			expect(checkboxes).toHaveLength(2)
			checkboxes.forEach((checkbox) => expect(checkbox).not.toBeChecked())
			expect(inline().getByLabelText('Tokyo, Japan')).toHaveAttribute(
				'id',
				'filter-tokyo',
			)
		})

		it('ticks the selected options only', () => {
			renderFilter({ selectedIds: ['prague'] })

			expect(inline().getByLabelText('Prague, Czechia')).toBeChecked()
			expect(inline().getByLabelText('Tokyo, Japan')).not.toBeChecked()
		})

		it('calls onToggle with the new state', () => {
			const { onToggle } = renderFilter({ selectedIds: ['prague'] })

			fireEvent.click(inline().getByLabelText('Tokyo, Japan'))
			expect(onToggle).toHaveBeenCalledWith('tokyo', true)

			fireEvent.click(inline().getByLabelText('Prague, Czechia'))
			expect(onToggle).toHaveBeenCalledWith('prague', false)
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
			const { onShowAll } = renderFilter({ selectedIds: ['tokyo'] })
			const showAll = inline().getByTestId(TRAVELLER_FILTER.SHOW_ALL)

			expect(showAll).toHaveAttribute('aria-disabled', 'false')
			fireEvent.click(showAll)
			expect(onShowAll).toHaveBeenCalledTimes(1)
		})

		it('keeps focus on Show all trips after a reset', () => {
			render(<StatefulFilter initial={['tokyo']} />)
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
					selectedIds={['tokyo']}
					matchCount={1}
					onToggle={vi.fn()}
					onShowAll={vi.fn()}
				/>,
			)
			expect(status).toHaveTextContent('1 city selected')
		})

		it('hides the search at or below the threshold', () => {
			renderFilter({ options: manyOptions.slice(0, 4) })

			expect(
				inline().queryByTestId(TRAVELLER_FILTER.SEARCH),
			).not.toBeInTheDocument()
		})

		it('narrows the chips by search and says when nothing matches', () => {
			renderFilter({ options: manyOptions })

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

			search('bra')
			fireEvent.click(inline().getByLabelText('Bravo, Land'))
			search('')

			expect(inline().getByLabelText('Alpha, Land')).toBeChecked()
			expect(inline().getByLabelText('Bravo, Land')).toBeChecked()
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

			fireEvent.click(inline().getByLabelText('Tokyo, Japan'))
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
			expect(sheet.getByLabelText('Tokyo, Japan')).toHaveAttribute(
				'id',
				'sheet-filter-tokyo',
			)
		})

		it('filters live and states the result on the main button', () => {
			render(<StatefulFilter />)
			const sheet = openSheet()

			expect(
				sheet.getByTestId(TRAVELLER_FILTER.SHOW_MATCHES),
			).toHaveTextContent(TRAVELLER_FILTER_CONFIG.SHOW_MATCHES(9))

			fireEvent.click(sheet.getByLabelText('Prague, Czechia'))

			expect(sheet.getByLabelText('Prague, Czechia')).toBeChecked()
			expect(inline().getByLabelText('Prague, Czechia')).toBeChecked()
			expect(
				sheet.getByTestId(TRAVELLER_FILTER.SHOW_MATCHES),
			).toHaveTextContent('Show 1 traveller')
		})

		it('resets from the sheet footer', () => {
			render(<StatefulFilter initial={['tokyo']} />)
			const sheet = openSheet()

			fireEvent.click(sheet.getByTestId(TRAVELLER_FILTER.SHOW_ALL))

			expect(sheet.getByLabelText('Tokyo, Japan')).not.toBeChecked()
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
			fireEvent.click(sheet.getByLabelText('Tokyo, Japan'))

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

		it('leaves the section out when no trip has a tag', () => {
			renderFilter()

			expect(
				inline().queryByRole('heading', {
					name: TRAVELLER_FILTER_CONFIG.TAGS_HEADING,
				}),
			).not.toBeInTheDocument()
		})

		it('lists only the sub-groups in use, each tag with its trip count', () => {
			renderFilter({ tagOptions, selectedTags: none })

			expect(
				inline().getByRole('heading', {
					name: TRAVELLER_FILTER_CONFIG.TAGS_HEADING,
				}),
			).toBeInTheDocument()
			expect(
				inline().getByRole('group', {
					name: TRIP_TAGS_CONFIG.LEGENDS.whoWith,
				}),
			).toBeInTheDocument()
			expect(
				inline().queryByRole('group', {
					name: TRIP_TAGS_CONFIG.LEGENDS.budget,
				}),
			).not.toBeInTheDocument()
			expect(
				inline().getByRole('checkbox', {
					name: `${TRIP_TAGS.ROAD_TRIP.label} · 3`,
				}),
			).not.toBeChecked()
		})

		it('ticks a tag through onToggleTag', () => {
			const onToggleTag = vi.fn()
			renderFilter({ tagOptions, selectedTags: none, onToggleTag })

			fireEvent.click(
				inline().getByRole('checkbox', {
					name: `${TRIP_TAGS.SOLO.label} · 2`,
				}),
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
				['tokyo'],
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
					name: `${TRIP_TAGS.COUPLE.label} · 3`,
				}),
			).toHaveAttribute('id', 'sheet-filter-whoWith-couple')
		})
	})
})
