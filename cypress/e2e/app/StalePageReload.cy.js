import { PAGE_SELECTORS } from '../../../src/constants/test/selectors/pages'
import { FOOTER_SELECTORS } from '../../../src/constants/test/selectors/components'
import { BASE_URL_CYPRESS, PATHS } from '../../../src/constants/ui/paths'
import { APP_ERROR_CONFIG } from '../../../src/constants/ui/navigation'

// A tab left open across a deploy asks for a page file the new build no longer serves
const PRIVACY_PAGE_FILE = '/assets/Privacy-*.js'

describe('Stale page file after a deploy', () => {
	it('reloads onto the page instead of showing an error', () => {
		cy.intercept(
			{ method: 'GET', url: PRIVACY_PAGE_FILE, times: 1 },
			{ statusCode: 404 },
		)
		cy.visit(BASE_URL_CYPRESS + PATHS.AUTHENTICATION)
		// Gone once the page has reloaded
		cy.window().then((win) => {
			win.beforeReload = true
		})

		cy.get(FOOTER_SELECTORS.PRIVACY_LINK).click()

		cy.get(PAGE_SELECTORS.PRIVACY_MAIN_CONTAINER).should('be.visible')
		cy.window().should('not.have.property', 'beforeReload')
		cy.contains('h1', APP_ERROR_CONFIG.TITLE).should('not.exist')
	})

	it('shows the app error screen, not the router default, when the reload does not help', () => {
		cy.intercept(
			{ method: 'GET', url: PRIVACY_PAGE_FILE },
			{ statusCode: 404 },
		)
		// React Router logs the error it caught; failOnConsole skips a window already marked as recorded
		cy.on('window:before:load', (win) => {
			win.__consoleRecorded = true
			cy.stub(win.console, 'error').as('consoleError')
		})
		cy.visit(BASE_URL_CYPRESS + PATHS.PRIVACY)

		cy.contains('h1', APP_ERROR_CONFIG.TITLE).should('be.visible')
		cy.contains('Unexpected Application Error').should('not.exist')
		cy.get('main').should('contain', APP_ERROR_CONFIG.TEXT)
		cy.contains('button', APP_ERROR_CONFIG.RELOAD_LABEL).should(
			'be.visible',
		)
		cy.contains('a', APP_ERROR_CONFIG.TRAVELLERS_LABEL).should(
			'have.attr',
			'href',
			PATHS.TRAVELLERS,
		)
		cy.get('@consoleError').should('have.been.called')
		cy.checkA11y()
	})
})
