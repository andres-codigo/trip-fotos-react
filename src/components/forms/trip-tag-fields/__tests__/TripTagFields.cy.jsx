import { useState } from 'react'

import { TRIP_TAGS_GROUP_SELECTORS } from '@/constants/test'

import TripTagFields from '@/components/forms/trip-tag-fields/TripTagFields'
import { TRIP_TAGS, TRIP_TAGS_CONFIG } from '@/constants/travellers'
import { VIEWPORTS } from '@/constants/config'

// Holds the picks like TravellerRegistrationForm does
const StatefulFields = () => {
	const [value, setValue] = useState({
		whoWith: TRIP_TAGS.COUPLE.id,
		tripKinds: [TRIP_TAGS.HIKING.id],
		budget: TRIP_TAGS.COMFORT.id,
	})
	return (
		<TripTagFields
			value={value}
			onChange={(field, next) =>
				setValue((previous) => ({ ...previous, [field]: next }))
			}
		/>
	)
}

describe('<TripTagFields />', () => {
	it('has no axe violations, open with picks made', () => {
		cy.mount(<StatefulFields />)

		cy.get(TRIP_TAGS_GROUP_SELECTORS.ROOT).should('be.visible')
		cy.checkA11y()
	})

	// A text disclosure under a divider, not an outline chip like the options above it
	it('draws the details toggle as 44px text under a divider', () => {
		cy.mount(<StatefulFields />)

		// Opens with the saved Budget in view
		cy.contains('button', TRIP_TAGS_CONFIG.FEWER_DETAILS)
			.should('have.css', 'border-top-style', 'none')
			.then(($toggle) => {
				expect(
					$toggle[0].getBoundingClientRect().height,
				).to.be.at.least(44)
				expect(
					parseFloat($toggle.parent().css('border-top-width')),
				).to.equal(1)
			})
	})

	it('wraps every chip inside the group on the narrowest phone', () => {
		cy.viewport(VIEWPORTS.NARROW_PHONE.WIDTH, VIEWPORTS.NARROW_PHONE.HEIGHT)
		cy.mount(<StatefulFields />)

		cy.get(TRIP_TAGS_GROUP_SELECTORS.ROOT).should(($root) => {
			const root = $root[0].getBoundingClientRect()
			$root.find('label').each((_, label) => {
				const chip = label.getBoundingClientRect()
				expect(chip.left).to.be.at.least(root.left)
				expect(chip.right).to.be.at.most(root.right)
			})
			expect($root[0].scrollWidth).to.equal($root[0].clientWidth)
		})
	})

	// The width the group gets inside the Register card on a 390px phone
	it('keeps its heading on one line in a phone-width card', () => {
		cy.mount(
			<div style={{ width: 318 }}>
				<StatefulFields />
			</div>,
		)

		cy.get(TRIP_TAGS_GROUP_SELECTORS.ROOT)
			.find('legend')
			.first()
			.should(($legend) => {
				const lineHeight = parseFloat(
					getComputedStyle($legend[0]).lineHeight,
				)
				expect($legend[0].getBoundingClientRect().height).to.be.below(
					lineHeight * 1.5,
				)
			})
	})
})
