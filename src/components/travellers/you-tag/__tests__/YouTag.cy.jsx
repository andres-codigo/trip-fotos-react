import { YOU_TAG_SELECTORS } from '@/constants/test'

import YouTag from '@/components/travellers/you-tag/YouTag'

describe('<YouTag />', () => {
	it('renders plain accent text in sentence case, with no axe violations', () => {
		cy.mount(<YouTag />)

		cy.get(YOU_TAG_SELECTORS.ROOT)
			.should('be.visible')
			.and('have.css', 'text-transform', 'none')
			// No border or fill, so it never reads as a button beside the name
			.and('have.css', 'border-top-style', 'none')
			.and('have.css', 'background-color', 'rgba(0, 0, 0, 0)')
		cy.checkA11y()
	})
})
