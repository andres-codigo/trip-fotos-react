import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

import BaseBadge from '@/components/ui/badge/BaseBadge'

const TITLE = 'Tokyo'

describe('<BaseBadge />', () => {
	it('renders the title', () => {
		render(<BaseBadge title={TITLE} />)
		expect(screen.getByText(TITLE)).toBeInTheDocument()
	})

	it('hides the pin icon from assistive technology', () => {
		const { container } = render(<BaseBadge title={TITLE} />)
		expect(container.querySelector('svg')).toHaveAttribute(
			'aria-hidden',
			'true',
		)
	})
})
