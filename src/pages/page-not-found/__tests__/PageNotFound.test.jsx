import { render, screen } from '@testing-library/react'
import { describe, it, expect, afterEach, vi } from 'vitest'

import { TEST_IDS } from '@/constants/test'
import {
	ACCESSIBILITY,
	GLOBAL,
	PAGE_NOT_FOUND_CONFIG,
	PATHS,
} from '@/constants/ui'

import PageNotFound from '@/pages/page-not-found/PageNotFound'

vi.mock('@/components/ui/button/BaseButton', () => ({
	__esModule: true,
	default: ({ children, isLink: _isLink, to, ...props }) => (
		<a
			href={to}
			{...props}>
			{children}
		</a>
	),
}))

describe('PageNotFound', () => {
	afterEach(() => {
		vi.clearAllMocks()
	})

	it('renders <main> as the skip link target with its class and data attributes', () => {
		render(<PageNotFound />)

		const main = screen.getByRole('main')

		expect(main).toHaveAttribute('id', ACCESSIBILITY.MAIN_CONTENT_ID)
		expect(main).toHaveAttribute('tabindex', '-1')
		expect(main.className).toMatch(GLOBAL.CLASS_NAMES.MAIN_CONTAINER)
		expect(main).toHaveAttribute('data-cy', TEST_IDS.MAIN_CONTAINER)
		expect(main).toHaveAttribute(
			'data-cy-alt',
			TEST_IDS.PAGE_NOT_FOUND.CONTAINER,
		)
	})

	it('says the page is not available and why', () => {
		render(<PageNotFound />)

		expect(
			screen.getByRole('heading', {
				level: 1,
				name: PAGE_NOT_FOUND_CONFIG.TITLE,
			}),
		).toBeInTheDocument()
		expect(screen.getByText(PAGE_NOT_FOUND_CONFIG.TEXT)).toBeInTheDocument()
	})

	it('sets the document title', () => {
		render(<PageNotFound />)

		expect(document.title).toBe(
			`${PAGE_NOT_FOUND_CONFIG.DOCUMENT_TITLE} · ${GLOBAL.SITE_NAME}`,
		)
	})

	// Log in and Sign up sit in the header for a logged-out visitor, and Travellers is public, so one action serves everyone
	it('offers Go to Travellers', () => {
		render(<PageNotFound />)
		const action = screen.getByTestId(TEST_IDS.PAGE_NOT_FOUND.ACTION)

		expect(action).toHaveTextContent(PAGE_NOT_FOUND_CONFIG.TRAVELLERS_LABEL)
		expect(action).toHaveAttribute('href', PATHS.TRAVELLERS)
	})
})
