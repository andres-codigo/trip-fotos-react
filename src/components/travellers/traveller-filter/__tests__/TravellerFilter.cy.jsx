import { useState } from 'react'

import PropTypes from 'prop-types'

import TravellerFilter from '@/components/travellers/traveller-filter/TravellerFilter'

import {
	FILTER_PILL_SELECTORS,
	TRAVELLER_FILTER_SELECTORS,
} from '@/constants/test'
import { TRAVELLER_FILTER_CONFIG, TRIP_TAGS } from '@/constants/travellers'

const options = [
	{ id: 'tokyo', label: 'Tokyo, Japan' },
	{ id: 'prague', label: 'Prague, Czechia' },
]

const many = Array.from({ length: 40 }, (_, i) => ({
	id: `city-${i}`,
	label: `City ${i}, Land`,
}))

// Holds the ticks like useCityFilter does
const StatefulFilter = ({ filterOptions = options, filterTags }) => {
	const [selectedIds, setSelectedIds] = useState([])
	return (
		<TravellerFilter
			options={filterOptions}
			tagOptions={filterTags}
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

StatefulFilter.propTypes = {
	filterOptions: PropTypes.array,
	filterTags: PropTypes.object,
}

const checkbox = (label) => cy.contains('label', label).find('input')

const tagOptions = {
	whoWith: [
		{ ...TRIP_TAGS.COUPLE, count: 3 },
		{ ...TRIP_TAGS.SOLO, count: 2 },
	],
	tripKinds: [{ ...TRIP_TAGS.ROAD_TRIP, count: 3 }],
	budget: [{ ...TRIP_TAGS.MID_RANGE, count: 4 }],
}

const openCity = () =>
	cy
		.contains(
			TRAVELLER_FILTER_SELECTORS.PILL,
			TRAVELLER_FILTER_CONFIG.CITY_LABEL,
		)
		.find(FILTER_PILL_SELECTORS.BUTTON)
		.click()

const height = ($element) => $element[0].getBoundingClientRect().height

describe('<TravellerFilter />', () => {
	describe('desktop, from 769px', () => {
		beforeEach(() => cy.viewport(1280, 800))

		it('shows the row of pills and hides the trigger', () => {
			cy.mount(<StatefulFilter />)

			cy.get(TRAVELLER_FILTER_SELECTORS.ROOT).should('be.visible')
			cy.get(TRAVELLER_FILTER_SELECTORS.TRIGGER).should('not.be.visible')
			cy.checkA11y()
		})

		// FilterSkeleton draws the same 72px: a 44px row, an 8px gap and the 20px status line
		;[769, 1280].forEach((width) => {
			it(`keeps every pill and Show all trips on one 44px row, 72px with the status, at ${width}px`, () => {
				cy.viewport(width, 800)
				cy.mount(
					<StatefulFilter
						filterOptions={many}
						filterTags={tagOptions}
					/>,
				)

				cy.get(TRAVELLER_FILTER_SELECTORS.ROOT).should(($root) =>
					expect(height($root)).to.equal(72),
				)
				cy.get(TRAVELLER_FILTER_SELECTORS.PILL)
					.should('have.length', 4)
					.then(($pills) => {
						const top = $pills[0].getBoundingClientRect().top
						;[...$pills].forEach((pill) =>
							expect(pill.getBoundingClientRect().top).to.equal(
								top,
							),
						)
						cy.get(TRAVELLER_FILTER_SELECTORS.SHOW_ALL).should(
							($showAll) =>
								expect(
									$showAll[0].getBoundingClientRect().top,
								).to.equal(top),
						)
					})
			})
		})

		it('opens the City panel over the cards, without pushing them down', () => {
			cy.mount(
				<div>
					<StatefulFilter filterOptions={many} />
					<p>Cards</p>
				</div>,
			)
			cy.contains('p', 'Cards').then(($below) => {
				const before = $below[0].getBoundingClientRect().top
				openCity()
				cy.get(TRAVELLER_FILTER_SELECTORS.SEARCH).should('have.focus')
				cy.contains('p', 'Cards').should(($after) =>
					expect($after[0].getBoundingClientRect().top).to.equal(
						before,
					),
				)
			})
			cy.checkA11y()
		})

		it('styles a ticked chip', () => {
			cy.mount(<StatefulFilter />)
			openCity()

			cy.contains('label', 'Tokyo, Japan').click()
			cy.contains('label', 'Tokyo, Japan')
				.should('have.css', 'background-color', 'rgb(44, 53, 35)')
				.and('have.css', 'border-top-color', 'rgb(169, 201, 138)')
		})

		it('gives chips a 44px target and keeps the hidden checkbox focusable', () => {
			cy.mount(<StatefulFilter />)
			openCity()

			cy.get(TRAVELLER_FILTER_SELECTORS.OPTION)
				.first()
				.invoke('outerHeight')
				.should('be.at.least', 44)
			checkbox('Prague, Czechia').focus().should('have.focus')
		})

		it("keeps a chip's 5px focus ring (3px ring, 2px offset) inside the scrolling list", () => {
			cy.mount(<StatefulFilter filterOptions={many} />)
			openCity()

			cy.get(TRAVELLER_FILTER_SELECTORS.LIST).then(($list) => {
				const list = $list[0].getBoundingClientRect()
				const chip = $list
					.find(TRAVELLER_FILTER_SELECTORS.OPTION)[0]
					.getBoundingClientRect()
				expect(chip.top - list.top).to.be.at.least(5)
				expect(chip.left - list.left).to.be.at.least(5)
			})
		})

		it('caps the list height and lets the keyboard scroll it', () => {
			cy.mount(<StatefulFilter filterOptions={many} />)
			openCity()

			cy.get(TRAVELLER_FILTER_SELECTORS.LIST)
				.invoke('outerHeight')
				.should('be.at.most', 192)
			cy.get(TRAVELLER_FILTER_SELECTORS.LIST).focus().should('have.focus')
		})
	})

	describe('mobile, 768px and below', () => {
		;[
			[390, 844],
			[768, 1024],
		].forEach(([width, height]) => {
			it(`shows a 44px trigger instead of the row of pills at ${width}px`, () => {
				cy.viewport(width, height)
				cy.mount(<StatefulFilter />)

				cy.get(TRAVELLER_FILTER_SELECTORS.ROOT).should('not.be.visible')
				cy.get(TRAVELLER_FILTER_SELECTORS.TRIGGER)
					.should('be.visible')
					.invoke('outerHeight')
					.should('be.at.least', 44)
			})
		})

		it('has no axe violations in the open sheet, and styles the trigger of an active filter', () => {
			cy.viewport(390, 844)
			cy.mount(<StatefulFilter />)

			cy.get(TRAVELLER_FILTER_SELECTORS.TRIGGER).click()
			cy.get(TRAVELLER_FILTER_SELECTORS.SHEET).should('be.visible')
			cy.checkA11y()

			cy.get(TRAVELLER_FILTER_SELECTORS.SHEET)
				.contains('label', 'Prague, Czechia')
				.click()
			cy.get(TRAVELLER_FILTER_SELECTORS.SHOW_MATCHES).click()
			cy.get(TRAVELLER_FILTER_SELECTORS.SHEET).should('not.exist')
			cy.get(TRAVELLER_FILTER_SELECTORS.TRIGGER).should(
				'have.css',
				'background-color',
				'rgb(44, 53, 35)',
			)
		})

		it('scrolls a long list inside the sheet, keeping the footer in view', () => {
			cy.viewport(390, 844)
			cy.mount(<StatefulFilter filterOptions={many} />)

			cy.get(TRAVELLER_FILTER_SELECTORS.TRIGGER).click()
			cy.get(TRAVELLER_FILTER_SELECTORS.SEARCH).should('be.visible')
			cy.get(TRAVELLER_FILTER_SELECTORS.SHOW_MATCHES).should('be.visible')
			cy.get(TRAVELLER_FILTER_SELECTORS.SHEET)
				.invoke('outerHeight')
				.should('be.at.most', 844)
		})
	})
})
