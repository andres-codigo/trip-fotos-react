import { useState } from 'react'

import { TRAVEL_STYLE_GROUP_SELECTORS } from '@/constants/test'

import TravelStyleFields from '@/components/forms/travel-style-fields/TravelStyleFields'

// Holds the picks like TravellerRegistrationForm does
const StatefulFields = () => {
	const [value, setValue] = useState({
		whoWith: 'couple',
		tripKinds: ['hiking'],
		budget: 'comfort',
	})
	return (
		<TravelStyleFields
			value={value}
			onChange={(field, next) =>
				setValue((previous) => ({ ...previous, [field]: next }))
			}
		/>
	)
}

describe('<TravelStyleFields />', () => {
	it('has no axe violations, open with picks made', () => {
		cy.mount(<StatefulFields />)

		cy.get(TRAVEL_STYLE_GROUP_SELECTORS.ROOT).should('be.visible')
		cy.checkA11y()
	})

	it('wraps every chip inside the group at 375px', () => {
		cy.viewport(375, 812)
		cy.mount(<StatefulFields />)

		cy.get(TRAVEL_STYLE_GROUP_SELECTORS.ROOT).should(($root) => {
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

		cy.get(TRAVEL_STYLE_GROUP_SELECTORS.ROOT)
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
