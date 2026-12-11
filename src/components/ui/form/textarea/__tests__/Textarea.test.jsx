import { render, fireEvent, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import Textarea from '@/components/ui/form/textarea/Textarea'

const ID = 'notes'
const VALUE = 'hello'
const LABEL = 'Description'
const PLACEHOLDER = 'Write here'
const ERROR = 'Message must not be empty.'
const ERROR_DATA_CY = 'cy-notes-error'
const HELP_TEXT = 'A line or two.'

const renderTextarea = (props = {}) =>
	render(
		<Textarea
			id={ID}
			value=""
			onChange={() => {}}
			{...props}
		/>,
	)

describe('<Textarea />', () => {
	describe('Rendering tests', () => {
		it('renders with minimal required props', () => {
			renderTextarea({ value: VALUE })

			const textarea = screen.getByRole('textbox')
			expect(textarea).toHaveValue(VALUE)
			expect(textarea).toHaveAttribute('id', ID)
		})

		it('defaults to three rows and accepts a custom number', () => {
			const { unmount } = renderTextarea()
			expect(screen.getByRole('textbox')).toHaveAttribute('rows', '3')
			unmount()

			renderTextarea({ rows: 8 })
			expect(screen.getByRole('textbox')).toHaveAttribute('rows', '8')
		})

		it('renders the label tied to the textarea', () => {
			renderTextarea({ label: LABEL })

			expect(screen.getByLabelText(LABEL)).toBe(
				screen.getByRole('textbox'),
			)
		})

		it('renders no label when none is given', () => {
			renderTextarea()

			expect(screen.queryByText('*')).not.toBeInTheDocument()
			expect(document.querySelector('label')).not.toBeInTheDocument()
		})

		it.each([
			['required', { required: true }],
			['showRequiredMark', { showRequiredMark: true }],
		])('shows the required mark when %s is set', (_, props) => {
			renderTextarea({ label: LABEL, ...props })

			expect(screen.getByText('*')).toBeInTheDocument()
		})

		it('hides the required mark by default', () => {
			renderTextarea({ label: LABEL })

			expect(screen.queryByText('*')).not.toBeInTheDocument()
		})

		it('passes other props through', () => {
			renderTextarea({ placeholder: PLACEHOLDER })

			expect(screen.getByRole('textbox')).toHaveAttribute(
				'placeholder',
				PLACEHOLDER,
			)
		})
	})

	describe('Validation tests', () => {
		it('is valid and has no error message by default', () => {
			renderTextarea({ message: 'ignored while valid' })

			const textarea = screen.getByRole('textbox')
			expect(textarea).toHaveAttribute('aria-invalid', 'false')
			expect(textarea).not.toHaveAttribute('aria-describedby')
			expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		})

		it('shows the message as an alert and links it when invalid', () => {
			renderTextarea({
				isValid: false,
				message: ERROR,
				'data-cy-error': ERROR_DATA_CY,
			})

			const textarea = screen.getByRole('textbox')
			const alert = screen.getByRole('alert')
			expect(textarea).toHaveAttribute('aria-invalid', 'true')
			expect(textarea).toHaveAttribute('aria-describedby', 'notes-error')
			expect(alert).toHaveAttribute('id', 'notes-error')
			expect(alert).toHaveTextContent(ERROR)
			expect(alert).toHaveAttribute('data-cy-error', ERROR_DATA_CY)
		})

		it('puts the error under the label and helper text, before the textarea, with a hidden "!" icon', () => {
			renderTextarea({
				label: LABEL,
				helpText: HELP_TEXT,
				isValid: false,
				message: 'Tell other travellers about your trip.',
			})
			const label = screen.getByText(LABEL, {
				selector: 'label',
				exact: false,
			})
			const help = screen.getByText(HELP_TEXT)
			const error = screen.getByRole('alert')
			const textarea = screen.getByRole('textbox')

			const follows = (a, b) =>
				Boolean(
					a.compareDocumentPosition(b) &
					Node.DOCUMENT_POSITION_FOLLOWING,
				)
			expect(follows(label, help)).toBe(true)
			expect(follows(help, error)).toBe(true)
			expect(follows(error, textarea)).toBe(true)
			expect(screen.getByText('!')).toHaveAttribute('aria-hidden', 'true')
			expect(textarea).toHaveAttribute(
				'aria-describedby',
				'notes-help notes-error',
			)
		})

		it('shows no alert when invalid without a message', () => {
			renderTextarea({ isValid: false })

			expect(screen.getByRole('textbox')).toHaveAttribute(
				'aria-invalid',
				'true',
			)
			expect(screen.getByRole('textbox')).not.toHaveAttribute(
				'aria-describedby',
			)
			expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		})
	})

	describe('Behaviour tests', () => {
		it('calls onChange when the user types', () => {
			const onChange = vi.fn()
			renderTextarea({ onChange })

			fireEvent.change(screen.getByRole('textbox'), {
				target: { value: 'a' },
			})

			expect(onChange).toHaveBeenCalledTimes(1)
		})

		it('calls onBlur when the textarea loses focus', () => {
			const onBlur = vi.fn()
			renderTextarea({ onBlur })

			fireEvent.blur(screen.getByRole('textbox'))

			expect(onBlur).toHaveBeenCalledTimes(1)
		})

		it('marks the textarea as disabled and required for assistive technology', () => {
			renderTextarea({ disabled: true, required: true })

			const textarea = screen.getByRole('textbox')
			expect(textarea).toBeDisabled()
			expect(textarea).toBeRequired()
			expect(textarea).toHaveAttribute('aria-required', 'true')
		})
	})
})
