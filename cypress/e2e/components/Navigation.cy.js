import {
	ACCOUNT_MENU_SELECTORS,
	AUTHENTICATION_FORM_SELECTORS,
	COMMON_SELECTORS,
	HEADER_SELECTORS,
	TAB_BAR_SELECTORS,
	TOP_NAVIGATION_SELECTORS,
	TRAVELLER_DETAIL_SELECTORS,
	TRAVELLER_REGISTRATION_FORM_SELECTORS,
	TRAVELLERS_LIST_SELECTORS,
} from '../../../src/constants/test/selectors/components'
import { BASE_URL_CYPRESS, PATHS } from '../../../src/constants/ui/paths'
import { TEST_USERS } from '../../../src/constants/config/users'
import { VIEWPORTS } from '../../../src/constants/config/viewports'

import { performLogin } from '../../support/utils/authHelpers'

const LOGIN_TIMEOUT = 10000

describe('Not logged in > Navigation', () => {
	beforeEach(() => {
		cy.visit(BASE_URL_CYPRESS + PATHS.AUTHENTICATION)
	})

	it('shows the brand only: no nav, account button or tab bar', () => {
		cy.setViewportToMobile()

		cy.get(TOP_NAVIGATION_SELECTORS.NAV_MENU_CONTAINER).should('not.exist')
		cy.get(ACCOUNT_MENU_SELECTORS.BUTTON).should('not.exist')
		cy.get(TAB_BAR_SELECTORS.ROOT).should('not.exist')
	})

	// Travellers is public, so the brand leads there signed in or not
	it('links the brand to the public Travellers list', () => {
		cy.get(HEADER_SELECTORS.SITE_HEADER_TITLE_LINK).click()
		cy.url().should('eq', BASE_URL_CYPRESS + PATHS.TRAVELLERS)
	})

	it('offers Log in in the header on the public Travellers list', () => {
		cy.visit(BASE_URL_CYPRESS + PATHS.TRAVELLERS)
		cy.get(HEADER_SELECTORS.LOG_IN).click()
		cy.location('pathname').should('eq', PATHS.AUTHENTICATION)
		cy.get(HEADER_SELECTORS.LOG_IN).should('not.exist')
	})
})

describe('Logged in, not a traveller > Navigation', () => {
	beforeEach(() => {
		// An earlier spec can leave a traveller record for this user, which swaps Register for My trip
		cy.resetEmulators()
		performLogin()
	})

	it('links the brand to Travellers', () => {
		cy.get(HEADER_SELECTORS.SITE_HEADER_TITLE_LINK).click()
		cy.url().should('eq', BASE_URL_CYPRESS + PATHS.TRAVELLERS)
	})

	it('offers Travellers and Register in the tab bar on a phone', () => {
		cy.setViewportToMobile()

		cy.get(TAB_BAR_SELECTORS.ROOT).should('be.visible')
		cy.get(TAB_BAR_SELECTORS.REGISTER).click()
		cy.url().should('include', PATHS.REGISTER)
		cy.get(TAB_BAR_SELECTORS.REGISTER).should(
			'have.attr',
			'aria-current',
			'page',
		)
	})
})

describe('Logged in as a traveller > Navigation', () => {
	beforeEach(() => {
		cy.resetEmulators()
		performLogin(TEST_USERS.TRAVELLER.EMAIL, TEST_USERS.TRAVELLER.PASSWORD)
	})

	it('moves between Travellers, Messages and My trip from the desktop nav', () => {
		cy.setViewportToDesktop()

		cy.get(TAB_BAR_SELECTORS.ROOT).should('not.be.visible')
		cy.get(TOP_NAVIGATION_SELECTORS.NAV_MENU_ITEM_MESSAGES).click()
		cy.url().should('include', PATHS.MESSAGES)
		cy.get(TOP_NAVIGATION_SELECTORS.NAV_MENU_ITEM_MESSAGES).should(
			'have.attr',
			'aria-current',
			'page',
		)

		cy.get(TOP_NAVIGATION_SELECTORS.NAV_MENU_ITEM_MY_TRIP).click()
		cy.url().should(
			'eq',
			`${BASE_URL_CYPRESS}${PATHS.TRAVELLERS}/${TEST_USERS.TRAVELLER.ID}`,
		)
		cy.get(TOP_NAVIGATION_SELECTORS.NAV_MENU_ITEM_MY_TRIP).should(
			'have.attr',
			'aria-current',
			'page',
		)
	})

	it('moves between places from the tab bar on a phone', () => {
		cy.setViewportToMobile()

		cy.get(TOP_NAVIGATION_SELECTORS.NAV_MENU_CONTAINER).should(
			'not.be.visible',
		)
		cy.get(TAB_BAR_SELECTORS.MESSAGES).click()
		cy.url().should('include', PATHS.MESSAGES)
		cy.get(TAB_BAR_SELECTORS.MY_TRIP).click()
		cy.url().should(
			'include',
			`${PATHS.TRAVELLERS}/${TEST_USERS.TRAVELLER.ID}`,
		)
		cy.get(TAB_BAR_SELECTORS.MY_TRIP).should(
			'have.attr',
			'aria-current',
			'page',
		)
	})

	it('logs out from the account menu on desktop', () => {
		cy.setViewportToDesktop()

		cy.get(ACCOUNT_MENU_SELECTORS.BUTTON).click()
		cy.get(ACCOUNT_MENU_SELECTORS.SIGNED_IN_AS).should('be.visible')
		cy.get(ACCOUNT_MENU_SELECTORS.LOG_OUT).click()

		cy.url().should('include', PATHS.AUTHENTICATION)
		cy.visit(PATHS.MESSAGES)
		cy.url().should('include', PATHS.AUTHENTICATION)
	})

	it('logs out from a trip to a plain login page, which leads back to Travellers', () => {
		cy.setViewportToDesktop()
		cy.visit(`${PATHS.TRAVELLERS}/${TEST_USERS.TRAVELLER.ID}`)

		cy.get(ACCOUNT_MENU_SELECTORS.BUTTON).click()
		cy.get(ACCOUNT_MENU_SELECTORS.LOG_OUT).click()

		cy.location('pathname').should('eq', PATHS.AUTHENTICATION)
		cy.location('search').should('eq', '')
		cy.get(AUTHENTICATION_FORM_SELECTORS.NOTICE).should('not.exist')

		cy.login(TEST_USERS.TRAVELLER.EMAIL, TEST_USERS.TRAVELLER.PASSWORD)
		cy.location('pathname', { timeout: LOGIN_TIMEOUT }).should(
			'eq',
			PATHS.TRAVELLERS,
		)
	})
})

describe('Logged in as a traveller > Navigation > Scroll position', () => {
	const MY_TRIP_PATH = `${PATHS.TRAVELLERS}/${TEST_USERS.TRAVELLER.ID}`

	// Short enough that both pages scroll at either width
	const HEIGHT = 400

	const scrollDown = (
		content = TRAVELLERS_LIST_SELECTORS.TRAVELLERS_LIST,
	) => {
		cy.get(content).should('be.visible')
		// Scrolls again on each retry, as the page may not yet be taller than the viewport
		cy.window().should((win) => {
			win.scrollTo(0, win.document.body.scrollHeight)
			expect(win.scrollY).to.be.gt(0)
		})
	}
	const shouldBeAtTop = () => cy.window().its('scrollY').should('eq', 0)

	beforeEach(() => {
		cy.resetEmulators()
		performLogin(TEST_USERS.TRAVELLER.EMAIL, TEST_USERS.TRAVELLER.PASSWORD)
	})

	const WIDTHS = [
		{
			name: 'phone tab bar',
			setViewport: () => cy.viewport(VIEWPORTS.PHONE.WIDTH, HEIGHT),
			travellers: TAB_BAR_SELECTORS.TRAVELLERS,
			myTrip: TAB_BAR_SELECTORS.MY_TRIP,
		},
		{
			name: 'desktop nav',
			setViewport: () => cy.viewport(VIEWPORTS.DESKTOP.WIDTH, HEIGHT),
			travellers: TOP_NAVIGATION_SELECTORS.NAV_MENU_ITEM_TRAVELLERS,
			myTrip: TOP_NAVIGATION_SELECTORS.NAV_MENU_ITEM_MY_TRIP,
		},
	]

	WIDTHS.forEach(({ name, setViewport, travellers, myTrip }) => {
		describe(name, () => {
			beforeEach(() => {
				setViewport()
				cy.visit(PATHS.TRAVELLERS)
			})

			it('returns to the top when the current page is tapped', () => {
				scrollDown()
				cy.get(travellers).click()
				shouldBeAtTop()
			})

			// Travellers is already in the store, so it renders full height at once rather than clamping the scroll while it loads
			it('opens another page at the top', () => {
				cy.get(TRAVELLERS_LIST_SELECTORS.TRAVELLERS_LIST).should(
					'be.visible',
				)
				cy.get(myTrip).click()
				cy.url().should('eq', BASE_URL_CYPRESS + MY_TRIP_PATH)
				cy.get(COMMON_SELECTORS.BASE_SPINNER).should('not.exist')
				scrollDown(TRAVELLER_DETAIL_SELECTORS.NAME)
				cy.get(travellers).click()
				cy.get(TRAVELLERS_LIST_SELECTORS.TRAVELLERS_LIST).should(
					'be.visible',
				)
				shouldBeAtTop()
			})

			it('still lands on the photos for a #photos link', () => {
				cy.get(myTrip).click()
				cy.get(TRAVELLER_DETAIL_SELECTORS.ADD_PHOTOS).click()
				cy.url().should('include', '#photos')
				cy.get(TRAVELLER_REGISTRATION_FORM_SELECTORS.PHOTOS_SECTION)
					.should('be.visible')
					.should(($section) => {
						const { top, bottom } =
							$section[0].getBoundingClientRect()
						const win = $section[0].ownerDocument.defaultView
						expect(top).to.be.lessThan(win.innerHeight)
						expect(bottom).to.be.greaterThan(0)
						expect(win.scrollY).to.be.greaterThan(0)
					})
			})
		})
	})
})
