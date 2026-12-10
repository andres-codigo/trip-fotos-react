import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'

import { RECAPTCHA } from '@/constants/api'
import { PATHS, PRIVACY_CONFIG } from '@/constants/ui'

import Footer from '@/components/layout/footer/Footer'

const renderFooter = () =>
	render(
		<MemoryRouter>
			<Footer />
		</MemoryRouter>,
	)

describe('Footer', () => {
	describe('Rendering tests', () => {
		it('renders the privacy policy link', () => {
			renderFooter()

			const link = screen.getByRole('link', {
				name: PRIVACY_CONFIG.TITLE,
			})

			expect(link).toHaveAttribute('href', PATHS.PRIVACY)
		})

		it("credits reCAPTCHA with Google's links, as the badge is hidden", () => {
			renderFooter()

			expect(
				screen.getByText(/protected by reCAPTCHA/),
			).toBeInTheDocument()
			expect(
				screen.getByRole('link', { name: 'Privacy Policy' }),
			).toHaveAttribute('href', RECAPTCHA.PRIVACY_URL)
			expect(
				screen.getByRole('link', { name: 'Terms of Service' }),
			).toHaveAttribute('href', RECAPTCHA.TERMS_URL)
		})
	})
})
