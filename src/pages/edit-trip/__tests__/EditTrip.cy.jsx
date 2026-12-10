import { Route, Routes } from 'react-router-dom'
import configureTestStore from '@/testUtils/configureTestStore'

import EditTrip from '@/pages/edit-trip/EditTrip'
import authenticationReducer from '@/store/slices/authenticationSlice'
import travellersReducer from '@/store/slices/travellersSlice'

import {
	COMMON_SELECTORS,
	EDIT_TRIP_SELECTORS,
	TRAVELLER_REGISTRATION_FORM_SELECTORS,
} from '@/constants/test'
import { VIEWPORTS } from '@/constants/config'
import { GLOBAL } from '@/constants/ui'

const traveller = {
	firstName: 'Ada',
	lastName: 'Lovelace',
	tripDescription: 'Loves analytical engines',
	tripStart: '2024-03-05',
	tripEnd: '2024-03-11',
	cities: ['tokyo'],
	files: ['https://example.com/0.jpg', 'https://example.com/1.jpg'],
}

describe('<EditTrip />', () => {
	const mountPage = () => {
		const store = configureTestStore({
			reducer: {
				authentication: authenticationReducer,
				travellers: travellersReducer,
			},
			preloadedState: {
				authentication: {
					...authenticationReducer(undefined, { type: '@@init' }),
					emailVerified: true,
					userId: 'me',
				},
			},
		})

		cy.mountWithProviders(
			<Routes>
				<Route
					path="/travellers/:id/edit"
					element={<EditTrip />}
				/>
			</Routes>,
			store,
			{ initialEntries: ['/travellers/me/edit'] },
		)
	}

	const rect = (selector) =>
		cy.get(selector).then(($el) => $el[0].getBoundingClientRect())

	beforeEach(() => {
		cy.intercept('GET', '**/travellers/me.json', { body: traveller })
	})

	describe('Layout either side of 1024px', () => {
		it('puts Delete my trip under the form in the 640px column at 1023px', () => {
			cy.viewport(GLOBAL.BREAKPOINT.TABLET - 1, VIEWPORTS.DESKTOP.HEIGHT)
			mountPage()
			rect(TRAVELLER_REGISTRATION_FORM_SELECTORS.ROOT).then((form) => {
				expect(form.width).to.be.closeTo(640, 1)
				rect(EDIT_TRIP_SELECTORS.DELETE_SECTION).then((section) => {
					expect(section.top).to.be.greaterThan(form.bottom)
				})
			})
		})

		it('puts Delete my trip under Trip details in the left column from 1024px, after Save', () => {
			cy.viewport(GLOBAL.BREAKPOINT.TABLET, VIEWPORTS.DESKTOP.HEIGHT)
			mountPage()
			rect(TRAVELLER_REGISTRATION_FORM_SELECTORS.TRIP_DETAILS).then(
				(details) => {
					cy.get(EDIT_TRIP_SELECTORS.DELETE_SECTION)
						.closest(COMMON_SELECTORS.BASE_CARD)
						.then(($card) => {
							const card = $card[0].getBoundingClientRect()
							expect(card.left).to.be.closeTo(details.left, 1)
							expect(card.width).to.be.closeTo(380, 1)
						})
				},
			)
			rect(TRAVELLER_REGISTRATION_FORM_SELECTORS.ACTIONS).then(
				(actions) => {
					rect(EDIT_TRIP_SELECTORS.DELETE)
						.its('top')
						.should('be.greaterThan', actions.bottom)
				},
			)
		})
	})
})
