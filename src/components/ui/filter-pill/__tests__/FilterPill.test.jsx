import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import { FILTER_PILL } from '@/constants/test'

import FilterPill from '@/components/ui/filter-pill/FilterPill'

const LABEL = 'Who with'
const FIRST_CHOICE = 'Solo'
const SECOND_CHOICE = 'Family'
const OUTSIDE = 'Outside'

const renderPill = (props = {}) => {
	const onClear = vi.fn()
	render(
		<>
			<FilterPill
				label={LABEL}
				onClear={onClear}
				{...props}>
				<label>
					<input type="checkbox" />
					{FIRST_CHOICE}
				</label>
				<label>
					<input type="checkbox" />
					{SECOND_CHOICE}
				</label>
			</FilterPill>
			<p>{OUTSIDE}</p>
		</>,
	)
	return { onClear }
}

const pillButton = () => screen.getByTestId(FILTER_PILL.BUTTON)

describe('<FilterPill />', () => {
	it('starts closed', () => {
		renderPill()

		expect(pillButton()).toHaveAttribute('aria-expanded', 'false')
		expect(screen.queryByRole('group')).not.toBeInTheDocument()
	})

	it('opens on click and moves focus to the first checkbox', () => {
		renderPill()

		fireEvent.click(pillButton())

		expect(pillButton()).toHaveAttribute('aria-expanded', 'true')
		const panel = screen.getByRole('group', { name: LABEL })
		expect(pillButton()).toHaveAttribute('aria-controls', panel.id)
		expect(
			screen.getByRole('checkbox', { name: FIRST_CHOICE }),
		).toHaveFocus()
	})

	it('focuses the first chip, not a scroll box ahead of it', () => {
		render(
			<FilterPill
				label="City"
				onClear={vi.fn()}>
				<div tabIndex={0}>
					<label>
						<input type="checkbox" />
						Oslo
					</label>
				</div>
			</FilterPill>,
		)

		fireEvent.click(pillButton())

		expect(screen.getByRole('checkbox', { name: 'Oslo' })).toHaveFocus()
	})

	it('closes on a second click', () => {
		renderPill()

		fireEvent.click(pillButton())
		fireEvent.click(pillButton())

		expect(pillButton()).toHaveAttribute('aria-expanded', 'false')
	})

	it.each([
		[
			'the panel',
			() => screen.getByRole('checkbox', { name: SECOND_CHOICE }),
		],
		['the button', pillButton],
	])(
		'closes on Escape from %s and returns focus to the button',
		(_, target) => {
			renderPill()
			fireEvent.click(pillButton())

			fireEvent.keyDown(target(), { key: 'Escape' })

			expect(screen.queryByRole('group')).not.toBeInTheDocument()
			expect(pillButton()).toHaveFocus()
		},
	)

	it('closes on a pointerdown outside without moving focus', () => {
		renderPill()
		fireEvent.click(pillButton())
		const checkbox = screen.getByRole('checkbox', { name: FIRST_CHOICE })

		fireEvent.pointerDown(screen.getByText(OUTSIDE))

		expect(screen.queryByRole('group')).not.toBeInTheDocument()
		expect(checkbox).not.toBeInTheDocument()
		expect(pillButton()).not.toHaveFocus()
	})

	it('stays open on a pointerdown inside', () => {
		renderPill()
		fireEvent.click(pillButton())

		fireEvent.pointerDown(
			screen.getByRole('checkbox', { name: SECOND_CHOICE }),
		)

		expect(screen.getByRole('group')).toBeInTheDocument()
	})

	it('names the picks and shows the badge', () => {
		renderPill({ count: 2 })

		expect(
			screen.getByRole('button', { name: 'Who with, 2 selected' }),
		).toBeInTheDocument()
		expect(pillButton()).toHaveTextContent('2')
	})

	it('shows no count with no picks', () => {
		renderPill()

		expect(screen.getByRole('button', { name: LABEL })).toBeInTheDocument()
	})

	it('clears the picks and stays open', () => {
		const { onClear } = renderPill({ count: 2 })
		fireEvent.click(pillButton())

		fireEvent.click(screen.getByTestId(FILTER_PILL.CLEAR))

		expect(onClear).toHaveBeenCalledTimes(1)
		expect(screen.getByRole('group')).toBeInTheDocument()
		expect(screen.getByText('2 selected')).toBeInTheDocument()
	})

	it('does nothing on Clear with no picks', () => {
		const { onClear } = renderPill()
		fireEvent.click(pillButton())
		const clear = screen.getByTestId(FILTER_PILL.CLEAR)

		fireEvent.click(clear)

		expect(clear).toHaveAttribute('aria-disabled', 'true')
		expect(onClear).not.toHaveBeenCalled()
	})

	it('shows the hint at the top of the panel', () => {
		renderPill({ hint: 'Pick any' })
		fireEvent.click(pillButton())

		expect(screen.getByRole('group')).toHaveTextContent(/^Pick any/)
	})
})
