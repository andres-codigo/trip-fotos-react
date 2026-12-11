import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

import { BUTTON } from '@/constants/test'

import BaseButton from '@/components/ui/button/BaseButton'

const SUBJECT_ID = 'subject'
const BUTTON_ID = 'button'
const LINK_ID = 'link'
const DEFAULT_LINK_ID = 'default-link'
const DISABLED_LINK_ID = 'disabled-link'
const TO = '/test'
const CUSTOM_ID = 'custom-id'
const LINK_ATTRIBUTES = { target: '_blank', rel: 'noopener' }
const SPAN_ATTRIBUTES = { id: 'disabled-span', title: 'Tip' }
const CUSTOM_LABEL = 'Custom'
const LABEL = 'Log in'
const BUSY_LABEL = 'Logging in…'

const renderWithRouter = (component) => {
	return render(<MemoryRouter>{component}</MemoryRouter>)
}

const ELEMENTS = {
	button: {},
	link: { isLink: true },
	'disabled link': { isLink: true, isDisabled: true },
}

const renderElement = (kind, props, children) =>
	renderWithRouter(
		<BaseButton
			modeType={BUTTON.MODE.FLAT}
			data-cy={SUBJECT_ID}
			{...ELEMENTS[kind]}
			{...props}>
			{children}
		</BaseButton>,
	)

describe('<BaseButton />', () => {
	describe('Rendering tests', () => {
		it('renders a button, a link, or an unfocusable span for a disabled link', () => {
			renderWithRouter(
				<>
					<BaseButton
						isDisabled
						data-cy={BUTTON_ID}>
						Button
					</BaseButton>
					<BaseButton
						isLink
						to={TO}
						data-cy={LINK_ID}>
						Link
					</BaseButton>
					<BaseButton
						isLink
						data-cy={DEFAULT_LINK_ID}>
						Home
					</BaseButton>
					<BaseButton
						isLink
						isDisabled
						to={TO}
						data-cy={DISABLED_LINK_ID}>
						Disabled
					</BaseButton>
				</>,
			)

			expect(screen.getByTestId(BUTTON_ID).tagName).toBe('BUTTON')
			expect(screen.getByTestId(BUTTON_ID)).toBeDisabled()
			expect(screen.getByTestId(LINK_ID)).toHaveAttribute('href', TO)
			expect(screen.getByTestId(LINK_ID)).not.toHaveAttribute(
				'aria-disabled',
			)
			expect(screen.getByTestId(DEFAULT_LINK_ID)).toHaveAttribute(
				'href',
				'/',
			)
			const span = screen.getByTestId(DISABLED_LINK_ID)
			expect(span.tagName).toBe('SPAN')
			expect(span).not.toHaveAttribute('href')
			expect(span).toHaveAttribute('aria-disabled', 'true')
			expect(span).toHaveAttribute('tabindex', '-1')
		})

		it.each([
			[
				'button',
				{ id: CUSTOM_ID, tabIndex: 2 },
				{ id: CUSTOM_ID, tabindex: '2' },
			],
			['link', LINK_ATTRIBUTES, LINK_ATTRIBUTES],
			['disabled link', SPAN_ATTRIBUTES, SPAN_ATTRIBUTES],
		])('spreads additional props to the %s', (kind, props, attributes) => {
			renderElement(kind, { ...props, onClick: () => {} }, 'Label')

			for (const [name, value] of Object.entries(attributes)) {
				expect(screen.getByTestId(SUBJECT_ID)).toHaveAttribute(
					name,
					value,
				)
			}
		})
	})

	describe('Behaviour tests', () => {
		it.each(Object.keys(ELEMENTS))(
			'focuses the %s when isError is true',
			(kind) => {
				renderElement(kind, { isError: true }, 'Error')

				expect(screen.getByTestId(SUBJECT_ID)).toHaveFocus()
			},
		)
	})

	describe('Accessibility tests', () => {
		it.each([
			['button', 'Button'],
			['link', 'Link'],
			['disabled link', 'Link'],
		])(
			'labels a %s with non-string children "%s" by default',
			(kind, label) => {
				renderElement(kind, {}, <span>🔥</span>)

				expect(screen.getByTestId(SUBJECT_ID)).toHaveAttribute(
					'aria-label',
					label,
				)
			},
		)

		it.each(Object.keys(ELEMENTS))(
			'uses a custom aria-label on a %s with non-string children',
			(kind) => {
				renderElement(
					kind,
					{ ariaLabel: CUSTOM_LABEL },
					<span>🔥</span>,
				)

				expect(screen.getByTestId(SUBJECT_ID)).toHaveAttribute(
					'aria-label',
					CUSTOM_LABEL,
				)
			},
		)

		it.each(Object.keys(ELEMENTS))(
			'adds no aria-label to a %s with string children',
			(kind) => {
				renderElement(kind, {}, 'Click me')

				expect(screen.getByTestId(SUBJECT_ID)).not.toHaveAttribute(
					'aria-label',
				)
			},
		)
	})

	describe('Busy state', () => {
		it('keeps the button, swaps in the -ing label and marks it busy', () => {
			renderWithRouter(
				<BaseButton
					type="submit"
					busyLabel={BUSY_LABEL}>
					{LABEL}
				</BaseButton>,
			)
			const button = screen.getByRole('button', { name: BUSY_LABEL })

			expect(button).toBeDisabled()
			expect(button).toHaveAttribute('aria-busy', 'true')
		})

		it('is not busy without a busy label', () => {
			renderWithRouter(<BaseButton type="submit">{LABEL}</BaseButton>)

			expect(
				screen.getByRole('button', { name: LABEL }),
			).not.toHaveAttribute('aria-busy')
		})
	})
})
