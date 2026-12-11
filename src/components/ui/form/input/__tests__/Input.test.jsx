import { render, fireEvent, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import Input from '@/components/ui/form/input/Input'

const VALUE = 'abc'
const FULL_ID = 'full-input'
const FULL_LABEL = 'Full Label'
const EMAIL_ERROR = 'Invalid email'
const PASSWORD_ID = 'pw'
const PASSWORD_LABEL = 'Password'
const HELP_TEXT = 'At least 6 characters.'
const PASSWORD_ERROR = 'Enter your password.'

describe('<Input />', () => {
	describe('Rendering tests', () => {
		it('renders with minimal required props', () => {
			render(
				<Input
					id="test-input"
					value={VALUE}
					onChange={() => {}}
				/>,
			)
			const input = screen.getByRole('textbox')
			expect(input).toBeInTheDocument()
			expect(input).toHaveValue(VALUE)
		})

		it('renders with all props', () => {
			render(
				<Input
					id={FULL_ID}
					label={FULL_LABEL}
					type="email"
					value="test@example.com"
					onChange={() => {}}
					onBlur={() => {}}
					isValid={false}
					message={EMAIL_ERROR}
					disabled={true}
					required={true}
					showRequiredMark={true}
				/>,
			)
			const input = screen.getByRole('textbox', {
				name: new RegExp(FULL_LABEL),
			})
			expect(input).toHaveAttribute('id', FULL_ID)
			expect(input).toHaveAttribute('type', 'email')
			expect(input).toBeDisabled()
			expect(input).toBeRequired()
			expect(input).toHaveAttribute('aria-required', 'true')
			expect(input).toHaveAttribute('aria-invalid', 'true')
			expect(input).toHaveAttribute(
				'aria-describedby',
				'full-input-error',
			)
			expect(screen.getByText(FULL_LABEL)).toBeInTheDocument()
			expect(screen.getByText('*')).toBeInTheDocument()
			expect(screen.getByText(EMAIL_ERROR)).toBeInTheDocument()
		})

		it('does not render label if not provided', () => {
			render(
				<Input
					id="no-label"
					value=""
					onChange={() => {}}
				/>,
			)
			expect(screen.queryByLabelText(/.+/)).not.toBeInTheDocument()
		})
	})

	describe('Behaviour tests', () => {
		it('calls onChange when input value changes', () => {
			const handleChange = vi.fn()
			render(
				<Input
					id="change-input"
					value=""
					onChange={handleChange}
				/>,
			)
			const input = screen.getByRole('textbox')
			fireEvent.change(input, { target: { value: 'new' } })
			expect(handleChange).toHaveBeenCalled()
		})

		it('calls onBlur when input loses focus', () => {
			const handleBlur = vi.fn()
			render(
				<Input
					id="blur-input"
					value=""
					onChange={() => {}}
					onBlur={handleBlur}
				/>,
			)
			const input = screen.getByRole('textbox')
			fireEvent.blur(input)
			expect(handleBlur).toHaveBeenCalled()
		})
	})
	describe('Helper text, required mark and password', () => {
		it('reads the helper text before the error, and hides the asterisk from screen readers', () => {
			render(
				<Input
					id={PASSWORD_ID}
					label={PASSWORD_LABEL}
					value=""
					onChange={() => {}}
					helpText={HELP_TEXT}
					isValid={false}
					message={PASSWORD_ERROR}
					required
				/>,
			)
			const input = screen.getByLabelText(PASSWORD_LABEL, {
				selector: 'input',
				exact: false,
			})

			expect(input).toHaveAttribute(
				'aria-describedby',
				'pw-help pw-error',
			)
			expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
		})

		it('puts the error under the label and helper text, before the field, with a hidden "!" icon', () => {
			render(
				<Input
					id={PASSWORD_ID}
					label={PASSWORD_LABEL}
					type="password"
					value=""
					onChange={() => {}}
					helpText={HELP_TEXT}
					isValid={false}
					message={PASSWORD_ERROR}
				/>,
			)
			const label = screen.getByText(PASSWORD_LABEL, {
				selector: 'label',
				exact: false,
			})
			const help = screen.getByText(HELP_TEXT)
			const error = screen.getByRole('alert')
			const input = screen.getByLabelText(PASSWORD_LABEL, {
				selector: 'input',
				exact: false,
			})

			const follows = (a, b) =>
				Boolean(
					a.compareDocumentPosition(b) &
					Node.DOCUMENT_POSITION_FOLLOWING,
				)
			expect(follows(label, help)).toBe(true)
			expect(follows(help, error)).toBe(true)
			expect(follows(error, input)).toBe(true)
			expect(error).toHaveTextContent('!Enter your password.')
			expect(screen.getByText('!')).toHaveAttribute('aria-hidden', 'true')
		})

		it('shows and hides a password, naming the button after what it does', () => {
			render(
				<Input
					id={PASSWORD_ID}
					label={PASSWORD_LABEL}
					type="password"
					value="secret12"
					onChange={() => {}}
				/>,
			)
			const input = screen.getByLabelText(PASSWORD_LABEL, {
				selector: 'input',
				exact: false,
			})
			expect(input).toHaveAttribute('type', 'password')

			fireEvent.click(
				screen.getByRole('button', { name: 'Show password' }),
			)
			expect(input).toHaveAttribute('type', 'text')

			fireEvent.click(
				screen.getByRole('button', { name: 'Hide password' }),
			)
			expect(input).toHaveAttribute('type', 'password')
		})

		it('gives other input types no show button', () => {
			render(
				<Input
					id="e"
					label="Email"
					type="email"
					value=""
					onChange={() => {}}
				/>,
			)
			expect(screen.queryByRole('button')).not.toBeInTheDocument()
		})
	})
})
