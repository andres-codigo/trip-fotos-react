import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import TravellerCardHead from '@/components/travellers/traveller-card-head/TravellerCardHead'
import {
	AVATAR,
	TRAVELLER_CARD_HEAD,
	YOU_TAG,
	MOCK_PEOPLE,
	MOCK_TRIP_DATES,
} from '@/constants/test'

const NAME_ID = 'card-head-name-test'
const TRIP_ID = 'card-head-trip-test'

const renderHead = (props = {}) =>
	render(
		<TravellerCardHead
			name={MOCK_PEOPLE.AMARA.FULL_NAME}
			title="Old Prague, then Tokyo night markets"
			tripStart={MOCK_TRIP_DATES.START}
			tripEnd={MOCK_TRIP_DATES.END}
			nameDataCy={NAME_ID}
			tripDataCy={TRIP_ID}
			{...props}
		/>,
	)

describe('<TravellerCardHead />', () => {
	it.each([
		['a full name', MOCK_PEOPLE.AMARA.FULL_NAME],
		['a public short name', 'Amara O.'],
	])('shows the initials and byline for %s', (_, name) => {
		renderHead({ name })

		expect(screen.getByTestId(AVATAR.ROOT)).toHaveTextContent(/^AO$/)
		expect(screen.getByTestId(NAME_ID)).toHaveTextContent(name)
		expect(screen.queryByRole('heading', { name })).not.toBeInTheDocument()
	})

	it.each([
		['a card', undefined, 3],
		['Traveller detail', 'h1', 1],
	])('heads %s with the trip title', (_, titleAs, level) => {
		renderHead({ titleAs })

		expect(
			screen.getByRole('heading', {
				level,
				name: 'Old Prague, then Tokyo night markets',
			}),
		).toBeInTheDocument()
	})

	it('shows the "You" tag only for the signed-in traveller', () => {
		const { rerender } = renderHead()
		expect(screen.queryByTestId(YOU_TAG.ROOT)).not.toBeInTheDocument()

		rerender(
			<TravellerCardHead
				name={MOCK_PEOPLE.AMARA.FULL_NAME}
				title="Old Prague, then Tokyo night markets"
				isOwn
			/>,
		)
		expect(screen.getByTestId(YOU_TAG.ROOT)).toHaveTextContent(/^You$/)
	})

	it('renders no trip line without dates or days', () => {
		renderHead({ tripStart: undefined, tripEnd: undefined })

		expect(screen.getByTestId(TRAVELLER_CARD_HEAD.ROOT)).toBeInTheDocument()
		expect(screen.queryByTestId(TRIP_ID)).not.toBeInTheDocument()
		expect(screen.queryByText(/Trip:/)).not.toBeInTheDocument()
	})
})
