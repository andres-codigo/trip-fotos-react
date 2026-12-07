import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { TRAVELLERS_WELCOME_CONFIG } from '@/constants/travellers'

import TravellersWelcome from '@/components/travellers/travellers-welcome/TravellersWelcome'

describe('<TravellersWelcome />', () => {
	it('shows one line with no heading, button or link', () => {
		render(<TravellersWelcome />)

		expect(
			screen.getByText(TRAVELLERS_WELCOME_CONFIG.TEXT),
		).toBeInTheDocument()
		expect(screen.queryByRole('heading')).not.toBeInTheDocument()
		expect(screen.queryByRole('link')).not.toBeInTheDocument()
	})
})
