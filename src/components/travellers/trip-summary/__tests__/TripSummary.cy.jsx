import { MOCK_TRIP_DATES } from '@/constants/test'
import { getByDataCy } from '@/testUtils/cypress/selectors'

import TripSummary from '@/components/travellers/trip-summary/TripSummary'

const SUMMARY_ID = 'trip-summary-test'
const SUMMARY = getByDataCy(SUMMARY_ID)

const mountSummary = (props = {}) =>
	cy.mount(
		<TripSummary
			data-cy={SUMMARY_ID}
			{...props}
		/>,
	)

describe('<TripSummary />', () => {
	;[
		[
			'a date range',
			{ tripStart: MOCK_TRIP_DATES.START, tripEnd: MOCK_TRIP_DATES.END },
		],
		['an older traveller', { daysInCity: 8 }],
	].forEach(([name, props]) => {
		it(`has no axe violations for ${name}`, () => {
			mountSummary(props)
			cy.get(SUMMARY).should('be.visible')
			cy.checkA11y()
		})
	})

	it('sets the summary at 14px', () => {
		mountSummary({
			tripStart: MOCK_TRIP_DATES.START,
			tripEnd: MOCK_TRIP_DATES.END,
		})
		cy.get(SUMMARY).should('have.css', 'font-size', '14px')
	})
})
