import { render, screen, within } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

import { TRIP_TAGS, TRIP_TAGS_CONFIG } from '@/constants/travellers'

import TripTags from '@/components/travellers/trip-tags/TripTags'

describe('<TripTags />', () => {
	it('lists the tags in a list named Trip tags', () => {
		render(<TripTags tags={[TRIP_TAGS.COUPLE, TRIP_TAGS.ROAD_TRIP]} />)

		const list = screen.getByRole('list', {
			name: TRIP_TAGS_CONFIG.TAGS_LABEL,
		})
		expect(
			within(list)
				.getAllByRole('listitem')
				.map((item) => item.textContent),
		).toEqual([TRIP_TAGS.COUPLE.label, TRIP_TAGS.ROAD_TRIP.label])
	})

	it('renders nothing with no tags', () => {
		const { container } = render(<TripTags tags={[]} />)

		expect(container).toBeEmptyDOMElement()
	})
})
