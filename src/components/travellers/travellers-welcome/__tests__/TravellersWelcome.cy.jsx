import { TRAVELLERS_WELCOME_SELECTORS } from '@/constants/test'

import TravellersWelcome from '@/components/travellers/travellers-welcome/TravellersWelcome'
import { VIEWPORTS } from '@/constants/config'

describe('<TravellersWelcome />', () => {
	it('has no axe violations', () => {
		cy.mount(<TravellersWelcome />)
		cy.get(TRAVELLERS_WELCOME_SELECTORS.ROOT).should('be.visible')
		cy.checkA11y()
	})

	// A muted line on the page ground, not a band
	it('is a muted line with no box', () => {
		cy.viewport(VIEWPORTS.PHONE.WIDTH, VIEWPORTS.PHONE.HEIGHT)
		cy.mount(<TravellersWelcome />)

		cy.get(TRAVELLERS_WELCOME_SELECTORS.ROOT)
			.should('have.css', 'color', 'rgb(181, 175, 159)')
			.and('have.css', 'border-top-width', '0px')
			.and('have.css', 'background-color', 'rgba(0, 0, 0, 0)')
	})
})
