import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MOCK_NEW_YEAR_TRIP_DATES, MOCK_TRIP_DATES } from '@/constants/test'
import TripSummary from '@/components/travellers/trip-summary/TripSummary'

const DATA_CY = 'trip-summary-test'

const renderSummary = (props = {}) =>
	render(
		<TripSummary
			data-cy={DATA_CY}
			{...props}
		/>,
	)

const getSummary = () => screen.getByTestId(DATA_CY)

describe('<TripSummary />', () => {
	it('shows a same-month range and the trip length', () => {
		renderSummary({
			tripStart: MOCK_TRIP_DATES.START,
			tripEnd: MOCK_TRIP_DATES.END,
		})

		expect(getSummary()).toHaveTextContent(
			/^Trip: 12–19 Mar 2025, ·8 days$/,
		)
		expect(screen.getByText('12–19 Mar 2025')).toHaveClass(
			'font-medium',
			'text-text',
		)
		expect(screen.getByText('8 days')).toHaveClass('text-text-muted')
	})

	it('hides the separator from screen readers', () => {
		renderSummary({
			tripStart: MOCK_TRIP_DATES.START,
			tripEnd: MOCK_TRIP_DATES.END,
		})

		expect(screen.getByText('·')).toHaveAttribute('aria-hidden', 'true')
	})

	it('shows both years for a range that crosses a year', () => {
		renderSummary({
			tripStart: MOCK_NEW_YEAR_TRIP_DATES.START,
			tripEnd: MOCK_NEW_YEAR_TRIP_DATES.END,
		})

		expect(getSummary()).toHaveTextContent(
			/^Trip: 28 Dec 2024 – 3 Jan 2025, ·7 days$/,
		)
	})

	it('shows "1 day" for a day trip', () => {
		renderSummary({
			tripStart: MOCK_TRIP_DATES.START,
			tripEnd: MOCK_TRIP_DATES.START,
		})

		expect(getSummary()).toHaveTextContent(/^Trip: 12 Mar 2025, ·1 day$/)
	})

	it.each([
		['number', 8],
		['string', '8'],
	])(
		'shows only the length for an older traveller with a %s daysInCity',
		(_, daysInCity) => {
			renderSummary({ daysInCity })

			expect(getSummary()).toHaveTextContent(/^Trip: 8 days$/)
			expect(screen.queryByText('·')).not.toBeInTheDocument()
			expect(screen.getByText('8 days')).not.toHaveClass(
				'text-text-muted',
			)
		},
	)

	it('renders nothing when no trip is stored', () => {
		const { container } = renderSummary()

		expect(container).toBeEmptyDOMElement()
	})

	it('starts with a visually hidden "Trip:" prefix', () => {
		renderSummary({
			tripStart: MOCK_TRIP_DATES.START,
			tripEnd: MOCK_TRIP_DATES.END,
		})

		expect(screen.getByText('Trip:')).toHaveClass('sr-only')
	})
})
