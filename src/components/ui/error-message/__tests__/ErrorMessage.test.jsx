import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

import ErrorMessage from '@/components/ui/error-message/ErrorMessage'

const ERROR_ID = 'email'
const ID = 'email-error'
const MESSAGE = 'Enter your name.'

describe('<ErrorMessage />', () => {
	it('renders the message as a paragraph with role="alert"', () => {
		render(<ErrorMessage>{MESSAGE}</ErrorMessage>)

		const alert = screen.getByRole('alert')
		expect(alert.tagName).toBe('P')
		expect(alert).toHaveTextContent(MESSAGE)
	})

	it('applies the id and extra attributes', () => {
		render(
			<ErrorMessage
				id={ID}
				data-cy-error={ERROR_ID}>
				Invalid email.
			</ErrorMessage>,
		)

		const alert = screen.getByRole('alert')
		expect(alert).toHaveAttribute('id', ID)
		expect(alert).toHaveAttribute('data-cy-error', ERROR_ID)
	})

	it('adds a "!" icon hidden from screen readers only when asked', () => {
		const { rerender } = render(<ErrorMessage>{MESSAGE}</ErrorMessage>)
		expect(screen.queryByText('!')).not.toBeInTheDocument()

		rerender(<ErrorMessage hasIcon>{MESSAGE}</ErrorMessage>)
		expect(screen.getByText('!')).toHaveAttribute('aria-hidden', 'true')
		expect(screen.getByRole('alert')).toHaveTextContent('!Enter your name.')
	})
})
