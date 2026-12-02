import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { EMAIL_INPUT_SELECTORS } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import EmailInput from '@/components/ui/form/email-input/EmailInput'

const HINT = GLOBAL.EMAIL_TYPO_HINT

const Controlled = ({ onChange = () => {}, ...props }) => {
	const [value, setValue] = useState('')
	return (
		<EmailInput
			id="email"
			label="Email"
			value={value}
			onChange={(e) => {
				onChange(e)
				setValue(e.target.value)
			}}
			{...props}
		/>
	)
}

const renderField = (props) => {
	render(<Controlled {...props} />)
	return screen.getByLabelText('Email')
}

const typeAndLeave = (input, value) => {
	fireEvent.change(input, { target: { value } })
	fireEvent.blur(input)
}

describe('<EmailInput />', () => {
	it('shows no hint while typing', () => {
		const input = renderField()
		fireEvent.change(input, { target: { value: 'x@icloud.co' } })

		expect(input).toHaveAttribute('type', 'email')
		expect(screen.queryByRole('button')).not.toBeInTheDocument()
	})

	it('offers the fixed address, with the fix in bold, once the field is left', () => {
		const input = renderField()
		typeAndLeave(input, 'x@icloud.co')

		const bold = screen.getByText('om')
		expect(bold.tagName).toBe('B')
		expect(bold.closest(EMAIL_INPUT_SELECTORS.HINT)).toHaveTextContent(
			`${HINT.PROMPT} x@icloud.com?`,
		)
		expect(
			screen.getByRole('button', {
				name: HINT.USE_LABEL('x@icloud.com'),
			}),
		).toHaveTextContent(HINT.USE)
		expect(input).toHaveAttribute('aria-invalid', 'false')
	})

	it.each([
		['an unknown domain', 'x@example.org', {}],
		['a listed provider', 'x@icloud.com', {}],
		['a field with an error', 'x@icloud.co', { isValid: false }],
	])('shows no hint for %s', (_, value, props) => {
		const input = renderField(props)
		typeAndLeave(input, value)

		expect(screen.queryByRole('button')).not.toBeInTheDocument()
	})

	it('hides the hint once the value changes', () => {
		const input = renderField()
		typeAndLeave(input, 'x@icloud.co')
		fireEvent.change(input, { target: { value: 'x@icloud.c' } })

		expect(screen.queryByRole('button')).not.toBeInTheDocument()
	})

	it('uses the fixed address, returns focus to the field and announces the change', () => {
		const onChange = vi.fn()
		const input = renderField({ onChange })
		typeAndLeave(input, 'x@icloud.co')
		onChange.mockClear()

		fireEvent.click(
			screen.getByRole('button', {
				name: HINT.USE_LABEL('x@icloud.com'),
			}),
		)

		expect(onChange).toHaveBeenCalledWith({
			target: { value: 'x@icloud.com' },
		})
		expect(input).toHaveValue('x@icloud.com')
		expect(input).toHaveFocus()
		expect(screen.queryByRole('button')).not.toBeInTheDocument()
		expect(
			screen
				.getByText(HINT.APPLIED('x@icloud.com'))
				.closest('[aria-live]'),
		).toHaveAttribute('aria-live', 'polite')

		fireEvent.change(input, { target: { value: 'y@icloud.com' } })
		expect(
			screen.queryByText(HINT.APPLIED('x@icloud.com')),
		).not.toBeInTheDocument()
	})

	it("still calls the caller's onBlur", () => {
		const onBlur = vi.fn()
		const input = renderField({ onBlur })
		fireEvent.blur(input)

		expect(onBlur).toHaveBeenCalledTimes(1)
	})
})
