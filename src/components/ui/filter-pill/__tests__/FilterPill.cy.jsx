import { useState } from 'react'

import PropTypes from 'prop-types'

import { FILTER_PILL_SELECTORS } from '@/constants/test'

import ChoiceChip from '@/components/ui/choice-chip/ChoiceChip'
import FilterPill from '@/components/ui/filter-pill/FilterPill'
import { VIEWPORTS } from '@/constants/config'

const CHOICES = ['Solo', 'Couple', 'Family']

const StatefulPill = ({ initial = [] }) => {
	const [picked, setPicked] = useState(initial)
	return (
		<div className="p-4">
			<FilterPill
				label="Who with"
				count={picked.length}
				hint="Show trips taken with"
				onClear={() => setPicked([])}>
				<div className="flex flex-wrap gap-2 px-1.5">
					{CHOICES.map((choice) => (
						<ChoiceChip
							key={choice}
							id={`who-${choice}`}
							label={choice}
							checked={picked.includes(choice)}
							onChange={(isSelected) =>
								setPicked((previous) =>
									isSelected
										? [...previous, choice]
										: previous.filter(
												(item) => item !== choice,
											),
								)
							}
						/>
					))}
				</div>
			</FilterPill>
			<div
				id="following"
				className="h-80 bg-bg">
				Following content
			</div>
		</div>
	)
}

StatefulPill.propTypes = {
	initial: PropTypes.arrayOf(PropTypes.string),
}

describe('<FilterPill />', () => {
	beforeEach(() =>
		cy.viewport(VIEWPORTS.DESKTOP.WIDTH, VIEWPORTS.DESKTOP.HEIGHT),
	)

	it('gives the pill a 44px target', () => {
		cy.mount(<StatefulPill />)

		cy.get(FILTER_PILL_SELECTORS.BUTTON)
			.invoke('outerHeight')
			.should('be.at.least', 44)
	})

	it('opens the panel below the pill, over the following content, without moving it', () => {
		cy.mount(<StatefulPill />)
		cy.get(FILTER_PILL_SELECTORS.ROOT)
			.invoke('outerHeight')
			.then((closedHeight) => {
				cy.get(FILTER_PILL_SELECTORS.BUTTON).click()

				cy.get(FILTER_PILL_SELECTORS.ROOT)
					.invoke('outerHeight')
					.should('equal', closedHeight)
			})

		cy.get(FILTER_PILL_SELECTORS.BUTTON).then(($button) => {
			const button = $button[0].getBoundingClientRect()
			cy.get(FILTER_PILL_SELECTORS.PANEL).then(($panel) => {
				const panel = $panel[0].getBoundingClientRect()
				expect(panel.top).to.be.at.least(button.bottom)

				const hit = $panel[0].ownerDocument.elementFromPoint(
					panel.left + panel.width / 2,
					panel.top + panel.height / 2,
				)
				expect($panel[0].contains(hit)).to.equal(true)
			})
		})
	})

	it('styles the pill with picks', () => {
		cy.mount(<StatefulPill initial={[CHOICES[0]]} />)

		cy.get(FILTER_PILL_SELECTORS.BUTTON)
			.should('have.css', 'background-color', 'rgb(44, 53, 35)')
			.and('have.css', 'border-top-color', 'rgb(169, 201, 138)')
	})

	it('passes axe closed and open', () => {
		cy.mount(<StatefulPill initial={[CHOICES[0]]} />)
		cy.checkA11y()

		cy.get(FILTER_PILL_SELECTORS.BUTTON).click()
		cy.get(FILTER_PILL_SELECTORS.PANEL).should('be.visible')
		cy.checkA11y()
	})
})
