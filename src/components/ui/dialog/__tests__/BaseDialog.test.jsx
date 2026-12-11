import { describe, it, expect, beforeEach, vi } from 'vitest'

import { DIALOG } from '@/constants/test'

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import BaseDialog from '@/components/ui/dialog/BaseDialog'

const HEADER = 'Custom Header'
const ACTION = 'Custom Action'
const DESCRIPTION = 'The first photo is the cover.'
const DONE_LABEL = 'Done'
const OPENER_LABEL = 'Opener'

const defaultProps = {
	show: true,
	onClose: vi.fn(),
	title: 'Dialog Title',
	children: 'Dialog Content',
}

const renderDialog = (props = {}) =>
	render(
		<BaseDialog
			{...defaultProps}
			{...props}
		/>,
	)

describe('<BaseDialog />', () => {
	beforeEach(() => {
		defaultProps.onClose.mockClear()
	})

	describe('Rendering tests', () => {
		it('renders a modal dialog named by its title and described by its content', () => {
			renderDialog()
			const dialog = screen.getByRole('dialog')
			expect(dialog).toHaveAttribute('aria-modal', 'true')
			expect(dialog).toHaveAccessibleName(defaultProps.title)
			expect(dialog).toHaveAccessibleDescription(defaultProps.children)
		})

		it('renders the children inside the text content region', () => {
			renderDialog({ sectionClasses: true })
			expect(screen.getByTestId(DIALOG.TEXT_CONTENT)).toHaveTextContent(
				defaultProps.children,
			)
		})

		it('does not render when show is false', () => {
			renderDialog({ show: false })
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
		})

		it('renders custom header if provided', () => {
			renderDialog({ header: <div>{HEADER}</div> })
			expect(screen.getByText(HEADER)).toBeInTheDocument()
		})

		it('renders actions if provided', () => {
			renderDialog({ actions: <button>{ACTION}</button> })
			expect(screen.getByText(ACTION)).toBeInTheDocument()
		})

		it('renders default close button if no actions', () => {
			renderDialog()
			expect(
				screen.getByRole('button', { name: /close/i }),
			).toBeInTheDocument()
		})

		it('sets correct role for error dialog', () => {
			renderDialog({ isError: true })
			expect(screen.getByRole('alertdialog')).toBeInTheDocument()
		})
	})

	describe('Panel', () => {
		const renderPanel = (props = {}) =>
			renderDialog({
				panel: true,
				description: DESCRIPTION,
				closeLabel: 'Close the list',
				actions: <button type="button">{DONE_LABEL}</button>,
				...props,
			})

		it('is named by its title and described by its description, with a close button and the actions', () => {
			renderPanel()
			const dialog = screen.getByRole('dialog')
			expect(dialog).toHaveAccessibleName(defaultProps.title)
			expect(dialog).toHaveAccessibleDescription(DESCRIPTION)
			expect(screen.getByTestId(DIALOG.TEXT_CONTENT)).toHaveTextContent(
				defaultProps.children,
			)
			expect(
				screen.getByRole('button', { name: DONE_LABEL }),
			).toBeInTheDocument()
		})

		it('closes from its close button', () => {
			renderPanel()
			fireEvent.click(screen.getByTestId(DIALOG.CLOSE))
			expect(defaultProps.onClose).toHaveBeenCalled()
		})

		it('has no description without one', () => {
			renderPanel({ description: undefined })
			expect(screen.getByRole('dialog')).not.toHaveAttribute(
				'aria-describedby',
			)
		})
	})

	describe('Behaviour tests', () => {
		it('calls onClose when backdrop is clicked', () => {
			renderDialog()
			fireEvent.click(screen.getByTestId(DIALOG.BACKDROP))
			expect(defaultProps.onClose).toHaveBeenCalled()
		})

		it('does not call onClose when fixed is true and backdrop is clicked', () => {
			renderDialog({ fixed: true })
			fireEvent.click(screen.getByTestId(DIALOG.BACKDROP))
			expect(defaultProps.onClose).not.toHaveBeenCalled()
		})

		it('calls onClose when close button is clicked', () => {
			renderDialog()
			fireEvent.click(screen.getByRole('button', { name: /close/i }))
			expect(defaultProps.onClose).toHaveBeenCalled()
		})

		it('calls onClose when Escape key is pressed', () => {
			renderDialog()
			fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
			expect(defaultProps.onClose).toHaveBeenCalled()
		})

		it('focuses the close button of an error dialog', () => {
			renderDialog({ isError: true })
			expect(screen.getByTestId(DIALOG.BUTTON)).toHaveFocus()
		})

		it('returns focus to whatever opened it', async () => {
			const { rerender } = render(
				<>
					<button type="button">{OPENER_LABEL}</button>
					<BaseDialog
						{...defaultProps}
						show={false}
					/>
				</>,
			)
			const opener = screen.getByRole('button', { name: OPENER_LABEL })
			opener.focus()
			const renderWith = (show) =>
				rerender(
					<>
						<button type="button">{OPENER_LABEL}</button>
						<BaseDialog
							{...defaultProps}
							show={show}
						/>
					</>,
				)
			renderWith(true)
			expect(opener).not.toHaveFocus()
			renderWith(false)

			await waitFor(() => expect(opener).toHaveFocus())
		})

		it('does not call onClose on an outside pointer press, only on a backdrop click', () => {
			renderDialog()
			fireEvent.pointerDown(document.body)
			expect(defaultProps.onClose).not.toHaveBeenCalled()
		})
	})
})
