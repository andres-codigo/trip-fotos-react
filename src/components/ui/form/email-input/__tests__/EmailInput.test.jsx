import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { EMAIL_INPUT_SELECTORS } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import EmailInput from '@/components/ui/form/email-input/EmailInput'

const HINT = GLOBAL.EMAIL_TYPO_HINT
const LABEL = 'Email'
const TYPO = 'x@icloud.co'
const FIXED = 'x@icloud.com'

const Controlled = ({ onChange = () => {}, ...props }) => {
	const [value, setValue] = useState('')
	return (
		<EmailInput
			id="email"
			label={LABEL}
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
	return screen.getByLabelText(LABEL)
}

const typeAndLeave = (input, value) => {
	fireEvent.change(input, { target: { value } })
	fireEvent.blur(input)
}

describe('<EmailInput />', () => {
	it('shows no hint while typing', () => {
		const input = renderField()
		fireEvent.change(input, { target: { value: TYPO } })

		expect(input).toHaveAttribute('type', 'email')
		expect(screen.queryByRole('button')).not.toBeInTheDocument()
	})

	it('offers the fixed address, with the fix in bold, once the field is left', () => {
		const input = renderField()
		typeAndLeave(input, TYPO)

		const bold = screen.getByText('om')
		expect(bold.tagName).toBe('B')
		expect(bold.closest(EMAIL_INPUT_SELECTORS.HINT)).toHaveTextContent(
			`${HINT.PROMPT} ${FIXED}?`,
		)
		expect(
			screen.getByRole('button', {
				name: HINT.USE_LABEL(FIXED),
			}),
		).toHaveTextContent(HINT.USE)
		expect(input).toHaveAttribute('aria-invalid', 'false')
	})

	it.each([
		['an unknown domain', 'x@example.org', {}],
		['a listed provider', FIXED, {}],
		['a field with an error', TYPO, { isValid: false }],
	])('shows no hint for %s', (_, value, props) => {
		const input = renderField(props)
		typeAndLeave(input, value)

		expect(screen.queryByRole('button')).not.toBeInTheDocument()
	})

	it('hides the hint once the value changes', () => {
		const input = renderField()
		typeAndLeave(input, TYPO)
		fireEvent.change(input, { target: { value: 'x@icloud.c' } })

		expect(screen.queryByRole('button')).not.toBeInTheDocument()
	})

	it('uses the fixed address, returns focus to the field and announces the change', () => {
		const onChange = vi.fn()
		const input = renderField({ onChange })
		typeAndLeave(input, TYPO)
		onChange.mockClear()

		fireEvent.click(
			screen.getByRole('button', {
				name: HINT.USE_LABEL(FIXED),
			}),
		)

		expect(onChange).toHaveBeenCalledWith({
			target: { value: FIXED },
		})
		expect(input).toHaveValue(FIXED)
		expect(input).toHaveFocus()
		expect(screen.queryByRole('button')).not.toBeInTheDocument()
		expect(
			screen.getByText(HINT.APPLIED(FIXED)).closest('[aria-live]'),
		).toHaveAttribute('aria-live', 'polite')

		fireEvent.change(input, { target: { value: 'y@icloud.com' } })
		expect(screen.queryByText(HINT.APPLIED(FIXED))).not.toBeInTheDocument()
	})

	it("still calls the caller's onBlur", () => {
		const onBlur = vi.fn()
		const input = renderField({ onBlur })
		fireEvent.blur(input)

		expect(onBlur).toHaveBeenCalledTimes(1)
	})
})
