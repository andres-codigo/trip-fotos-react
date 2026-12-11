import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

import BaseCard from '@/components/ui/card/BaseCard'

const BASE_CARD_SELECTOR = 'base-card'
const CONTENT = 'Content'
const ANCHOR_ID = 'photos'

describe('<BaseCard />', () => {
	it('renders its children', () => {
		render(
			<BaseCard>
				<h1>Card Content</h1>
				text
			</BaseCard>,
		)

		expect(screen.getByTestId(BASE_CARD_SELECTOR)).toHaveTextContent(
			'Card Contenttext',
		)
	})

	it('does not spread arbitrary props onto the div', () => {
		render(<BaseCard role="region">{CONTENT}</BaseCard>)

		expect(screen.getByTestId(BASE_CARD_SELECTOR)).not.toHaveAttribute(
			'role',
		)
	})

	// A hash link lands on the card itself, so its top edge shows under the header
	it('takes an id and a ref for an anchor', () => {
		const ref = createRef()
		render(
			<BaseCard
				id={ANCHOR_ID}
				ref={ref}>
				{CONTENT}
			</BaseCard>,
		)

		const card = screen.getByTestId(BASE_CARD_SELECTOR)
		expect(card).toHaveAttribute('id', ANCHOR_ID)
		expect(ref.current).toBe(card)
	})
})
