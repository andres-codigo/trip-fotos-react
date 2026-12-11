import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

import { SHEET } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import {
	render,
	screen,
	fireEvent,
	createEvent,
	waitFor,
} from '@testing-library/react'
import BaseSheet from '@/components/ui/sheet/BaseSheet'

const FOOTER_LABEL = 'Show all'
const CLOSE_LABEL = 'Close city filter'
const DESCRIPTION = 'Choose the cities to show'
const OPENER_LABEL = 'Open'

const defaultProps = {
	show: true,
	onClose: vi.fn(),
	title: 'Filter by city',
	children: 'Sheet content',
}

const renderSheet = (props = {}) =>
	render(
		<BaseSheet
			{...defaultProps}
			{...props}
		/>,
	)

describe('<BaseSheet />', () => {
	beforeEach(() => {
		defaultProps.onClose.mockClear()
	})

	describe('Rendering tests', () => {
		it('renders the title as an h2 and the children when show is true', () => {
			renderSheet()
			expect(
				screen.getByRole('heading', {
					level: 2,
					name: defaultProps.title,
				}),
			).toBeInTheDocument()
			expect(screen.getByTestId(SHEET.BODY)).toHaveTextContent(
				defaultProps.children,
			)
		})

		it('renders nothing when show is false', () => {
			renderSheet({ show: false })
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
			expect(
				screen.queryByText(defaultProps.title),
			).not.toBeInTheDocument()
		})

		it('renders the footer when given', () => {
			renderSheet({
				footer: <button type="button">{FOOTER_LABEL}</button>,
			})
			expect(screen.getByTestId(SHEET.FOOTER)).toContainElement(
				screen.getByRole('button', { name: FOOTER_LABEL }),
			)
		})

		it('renders no footer row without a footer', () => {
			renderSheet()
			expect(screen.queryByTestId(SHEET.FOOTER)).not.toBeInTheDocument()
		})
	})

	describe('Behaviour tests', () => {
		it('calls onClose when the close button is clicked', () => {
			renderSheet()
			fireEvent.click(screen.getByTestId(SHEET.CLOSE))
			expect(defaultProps.onClose).toHaveBeenCalledTimes(1)
		})

		it('calls onClose when Escape is pressed', () => {
			renderSheet()
			fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
			expect(defaultProps.onClose).toHaveBeenCalledTimes(1)
		})

		it('calls onClose when the backdrop is clicked', () => {
			renderSheet()
			fireEvent.click(screen.getByTestId(SHEET.BACKDROP))
			expect(defaultProps.onClose).toHaveBeenCalled()
		})

		it('does not call onClose on an outside pointer press, only on a backdrop click', () => {
			renderSheet()
			fireEvent.pointerDown(document.body)
			expect(defaultProps.onClose).not.toHaveBeenCalled()
		})
	})

	describe('Swipe to close', () => {
		// 400px tall, so the threshold (a quarter of it) is 100px
		const SHEET_HEIGHT = 400

		beforeEach(() => {
			vi.spyOn(
				HTMLElement.prototype,
				'offsetHeight',
				'get',
			).mockReturnValue(SHEET_HEIGHT)
		})

		afterEach(() => {
			vi.restoreAllMocks()
			vi.unstubAllGlobals()
		})

		const touch = (type, target, clientY, timeStamp) => {
			// Radix's scroll lock reads changedTouches too
			const point = { clientX: 0, clientY }
			const event = createEvent[type](target, {
				touches: type === 'touchEnd' ? [] : [point],
				changedTouches: [point],
			})
			// React reads a 0 timeStamp as Date.now(), so every gesture starts at 1s
			Object.defineProperty(event, 'timeStamp', {
				value: 1000 + timeStamp,
			})
			fireEvent(target, event)
		}

		// Moves from 0 to each y in turn, stepMs apart, then lets go
		const swipe = (
			ys,
			stepMs = 100,
			target = screen.getByTestId(SHEET.DRAG_HANDLE),
		) => {
			touch('touchStart', target, 0, 0)
			ys.forEach((y, step) =>
				touch('touchMove', target, y, (step + 1) * stepMs),
			)
			touch('touchEnd', target, 0, (ys.length + 1) * stepMs)
		}

		const sheetTransform = () => screen.getByRole('dialog').style.transform

		it.each([
			['a slow drag past a quarter of its height', [50, 100], 100, 1],
			['a fast downward flick', [30], 10, 1],
			['a slow drag that stops short', [40, 60], 100, 0],
			['an upward drag', [-80, -150], 10, 0],
		])('on %s, calls onClose as needed', (_, ys, stepMs, calls) => {
			renderSheet()
			swipe(ys, stepMs)
			expect(defaultProps.onClose).toHaveBeenCalledTimes(calls)
		})

		it('follows the finger down, never up, and springs back when let go short', () => {
			renderSheet()
			const handle = screen.getByTestId(SHEET.DRAG_HANDLE)

			touch('touchStart', handle, 0, 0)
			touch('touchMove', handle, 60, 100)
			expect(sheetTransform()).toBe('translateY(60px)')
			touch('touchMove', handle, -40, 200)
			expect(sheetTransform()).toBe('')
			touch('touchMove', handle, 30, 400)
			touch('touchEnd', handle, 0, 500)

			expect(sheetTransform()).toBe('')
			expect(defaultProps.onClose).not.toHaveBeenCalled()
		})

		it('does not start a swipe on the close button', () => {
			renderSheet()
			swipe([150], 100, screen.getByTestId(SHEET.CLOSE))
			expect(defaultProps.onClose).not.toHaveBeenCalled()
		})

		it('under reduced motion, stays put while dragged and still closes past the threshold', () => {
			vi.stubGlobal('matchMedia', (query) => ({
				matches: query === '(prefers-reduced-motion: reduce)',
			}))
			renderSheet()
			const handle = screen.getByTestId(SHEET.DRAG_HANDLE)

			touch('touchStart', handle, 0, 0)
			touch('touchMove', handle, 150, 100)
			expect(sheetTransform()).toBe('')
			touch('touchEnd', handle, 0, 200)

			expect(defaultProps.onClose).toHaveBeenCalledTimes(1)
		})
	})

	describe('Accessibility tests', () => {
		it('names the dialog after its title and marks it modal', () => {
			renderSheet()
			const dialog = screen.getByRole('dialog')
			expect(dialog).toHaveAccessibleName(defaultProps.title)
			expect(dialog).toHaveAttribute('aria-modal', 'true')
		})

		it('gives the close button the default accessible name', () => {
			renderSheet()
			expect(
				screen.getByRole('button', { name: GLOBAL.CLOSE_LABEL }),
			).toBeInTheDocument()
		})

		it('gives the close button a custom accessible name', () => {
			renderSheet({ closeLabel: CLOSE_LABEL })
			expect(
				screen.getByRole('button', { name: CLOSE_LABEL }),
			).toBeInTheDocument()
		})

		it('hides the grab handle and close icon from assistive technology', () => {
			renderSheet()
			expect(
				screen.getByTestId(SHEET.DRAG_HANDLE).firstElementChild,
			).toHaveAttribute('aria-hidden', 'true')
			expect(
				screen.getByTestId(SHEET.CLOSE).querySelector('svg'),
			).toHaveAttribute('aria-hidden', 'true')
		})

		it('has no description unless one is given', () => {
			renderSheet()
			expect(screen.getByRole('dialog')).not.toHaveAttribute(
				'aria-describedby',
			)
		})

		it('links a given description', () => {
			renderSheet({ description: DESCRIPTION })
			expect(screen.getByRole('dialog')).toHaveAccessibleDescription(
				DESCRIPTION,
			)
		})
	})

	describe('Focus', () => {
		it('returns focus to whatever opened it when it closes', async () => {
			const Opener = ({ show }) => (
				<>
					<button type="button">{OPENER_LABEL}</button>
					<BaseSheet
						{...defaultProps}
						show={show}
					/>
				</>
			)
			const { rerender } = render(<Opener show={false} />)
			const opener = screen.getByRole('button', { name: OPENER_LABEL })
			opener.focus()

			rerender(<Opener show />)
			expect(opener).not.toHaveFocus()

			rerender(<Opener show={false} />)
			// Radix restores focus on a timeout after the content unmounts
			await waitFor(() => expect(opener).toHaveFocus())
		})
	})
})
