import { render, screen, within } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

import { TRAVEL_STYLE_CONFIG } from '@/constants/travellers'

import TravelStyleTags from '@/components/travellers/travel-style-tags/TravelStyleTags'

describe('<TravelStyleTags />', () => {
	it('lists the tags in a list named Trip tags', () => {
		render(
			<TravelStyleTags
				tags={[
					{ id: 'couple', label: 'Couple' },
					{ id: 'road-trip', label: 'Road trip' },
				]}
			/>,
		)

		const list = screen.getByRole('list', {
			name: TRAVEL_STYLE_CONFIG.TAGS_LABEL,
		})
		expect(
			within(list)
				.getAllByRole('listitem')
				.map((item) => item.textContent),
		).toEqual(['Couple', 'Road trip'])
	})

	it('renders nothing with no tags', () => {
		const { container } = render(<TravelStyleTags tags={[]} />)

		expect(container).toBeEmptyDOMElement()
	})
})
