import {
	ACCOUNT_MENU_SELECTORS,
	HEADER_SELECTORS,
	TOP_NAVIGATION_SELECTORS,
} from '@/constants/test'

import Header from '@/components/layout/header/Header'

// The nav items sit in the header from the tablet width; on a phone the tab bar carries them
const assertNav = ({ exists, visible }) => {
	if (!exists) {
		cy.get(TOP_NAVIGATION_SELECTORS.NAV_MENU_CONTAINER).should('not.exist')
		return
	}
	cy.get(TOP_NAVIGATION_SELECTORS.NAV_MENU_ITEMS_CONTAINER).should(
		visible ? 'be.visible' : 'not.be.visible',
	)
}

describe('<Header />', () => {
	it('shows the title and no navigation when logged out, on mobile, tablet and desktop', () => {
		cy.createMockStore(null).then((store) => {
			cy.mountWithProviders(<Header />, store)

			;['Mobile', 'Tablet', 'Desktop'].forEach((size) => {
				cy[`setViewportTo${size}`]()
				cy.assertHeaderTitleLink()
				assertNav({ exists: false })
				cy.get(ACCOUNT_MENU_SELECTORS.BUTTON).should('not.exist')
			})
		})
	})

	// The narrowest supported phone: Log in and Sign up sit on one row beside the brand, inside the screen
	it('fits Log in and Sign up beside the brand at 375px', () => {
		cy.viewport(375, 667)
		cy.createMockStore(null).then((store) => {
			cy.mountWithProviders(<Header />, store)

			cy.get(HEADER_SELECTORS.SITE_HEADER_TITLE_LINK).then(($brand) => {
				cy.get(HEADER_SELECTORS.LOG_IN).then(($logIn) => {
					cy.get(HEADER_SELECTORS.SIGN_UP).should(($signUp) => {
						const brand = $brand[0].getBoundingClientRect()
						const logIn = $logIn[0].getBoundingClientRect()
						const signUp = $signUp[0].getBoundingClientRect()
						expect(logIn.left).to.be.at.least(brand.right)
						expect(signUp.left).to.be.greaterThan(logIn.right)
						expect(signUp.top).to.equal(logIn.top)
						expect(signUp.right).to.be.at.most(375)
						expect(logIn.height).to.be.at.least(44)
						expect(signUp.height).to.be.at.least(44)
					})
				})
			})
		})
	})

	it('shows the account menu, and the nav items from the tablet width, when logged in', () => {
		cy.createMockStore(true).then((store) => {
			cy.mountWithProviders(<Header />, store)

			;[
				['Mobile', false],
				['Tablet', true],
				['Desktop', true],
			].forEach(([size, navVisible]) => {
				cy[`setViewportTo${size}`]()
				cy.assertHeaderTitleLink()
				assertNav({ exists: true, visible: navVisible })
				cy.get(ACCOUNT_MENU_SELECTORS.BUTTON).should('be.visible')
				cy.get(HEADER_SELECTORS.SIGN_UP).should('not.exist')
			})
		})
	})

	// The header and the page share one background, so a 1px border edge shows where content slides under it
	it('draws a 1px border edge under the header on mobile, tablet and desktop', () => {
		cy.createMockStore(null).then((store) => {
			cy.mountWithProviders(<Header />, store)

			;['Mobile', 'Tablet', 'Desktop'].forEach((size) => {
				cy[`setViewportTo${size}`]()
				cy.get('header')
					.should('have.css', 'border-bottom-width', '1px')
					.and('have.css', 'border-bottom-style', 'solid')
					.and('have.css', 'border-bottom-color', 'rgb(58, 55, 47)')
			})
		})
	})

	;[
		['logged out', null],
		['logged in', true],
	].forEach(([state, user]) => {
		it(`has no axe violations ${state}`, () => {
			cy.createMockStore(user).then((store) => {
				cy.mountWithProviders(<Header />, store)
				cy.assertHeaderTitleLink()
				cy.checkA11y()
			})
		})
	})
})
