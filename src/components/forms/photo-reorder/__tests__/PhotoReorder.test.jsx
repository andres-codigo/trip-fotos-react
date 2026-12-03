import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PHOTO_REORDER } from '@/constants/test'
import { TRIP_PHOTOS_CONFIG } from '@/constants/travellers'

import PhotoReorder from '@/components/forms/photo-reorder/PhotoReorder'

const PHOTOS = [
	{ key: 'a', name: 'Charles Bridge', isNew: false },
	{ key: 'b', name: 'Old Town Square', isNew: false },
	{ key: 'c', name: 'Tram 22', isNew: true },
].map((photo) => ({ ...photo, url: `https://example.com/${photo.key}.jpg` }))

const renderReorder = (props = {}) => {
	const onApply = vi.fn()
	render(
		<PhotoReorder
			photos={PHOTOS}
			onApply={onApply}
			{...props}
		/>,
	)
	return onApply
}

const open = () => fireEvent.click(screen.getByTestId(PHOTO_REORDER.BUTTON))
const rows = () => screen.getAllByTestId(PHOTO_REORDER.ROW)
const names = () => rows().map((row) => row.textContent)
const moveLater = (index) =>
	fireEvent.click(screen.getAllByTestId(PHOTO_REORDER.MOVE_LATER)[index])
const moveEarlier = (index) =>
	fireEvent.click(screen.getAllByTestId(PHOTO_REORDER.MOVE_EARLIER)[index])

describe('<PhotoReorder />', () => {
	it('offers no Reorder button for a single photo', () => {
		renderReorder({ photos: PHOTOS.slice(0, 1) })
		expect(
			screen.queryByTestId(PHOTO_REORDER.BUTTON),
		).not.toBeInTheDocument()
	})

	it('lists every photo with its place, marking the cover and new files', () => {
		renderReorder()
		open()

		expect(
			screen.getByRole('dialog', {
				name: TRIP_PHOTOS_CONFIG.REORDER_TITLE,
			}),
		).toHaveAccessibleDescription(TRIP_PHOTOS_CONFIG.REORDER_INTRO)
		expect(names()).toEqual([
			`1Charles Bridge${TRIP_PHOTOS_CONFIG.COVER}`,
			'2Old Town Square ',
			`3Tram 22${TRIP_PHOTOS_CONFIG.NEW_PHOTO}`,
		])
		expect(
			within(rows()[1]).getByRole('button', {
				name: TRIP_PHOTOS_CONFIG.MOVE_EARLIER('Old Town Square'),
			}),
		).toBeInTheDocument()
	})

	it.each([
		['Move earlier on the first photo', () => moveEarlier(0)],
		['Move later on the last photo', () => moveLater(2)],
	])('turns off %s', (_, press) => {
		renderReorder()
		open()
		press()

		expect(names()[0]).toContain('Charles Bridge')
		expect(names()[2]).toContain('Tram 22')
		expect(
			screen.getAllByTestId(PHOTO_REORDER.MOVE_EARLIER)[0],
		).toHaveAttribute('aria-disabled', 'true')
		expect(
			screen.getAllByTestId(PHOTO_REORDER.MOVE_LATER)[2],
		).toHaveAttribute('aria-disabled', 'true')
	})

	it.each([
		[
			'a place',
			() => moveEarlier(2),
			TRIP_PHOTOS_CONFIG.REORDER_POSITION('Tram 22', 2, 3),
		],
		[
			'the cover',
			() => moveEarlier(1),
			'Old Town Square, photo 1 of 3, cover',
		],
	])('announces %s after a move', (_, press, message) => {
		renderReorder()
		open()
		press()

		expect(screen.getByTestId(PHOTO_REORDER.STATUS)).toHaveTextContent(
			message,
		)
	})

	it('applies the new order on Done', () => {
		const onApply = renderReorder()
		open()
		moveEarlier(2)
		moveEarlier(1)
		fireEvent.click(screen.getByTestId(PHOTO_REORDER.DONE))

		expect(onApply).toHaveBeenCalledWith(['c', 'a', 'b'])
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
	})

	it.each([
		[
			'Cancel',
			() => fireEvent.click(screen.getByTestId(PHOTO_REORDER.CANCEL)),
		],
		[
			'Escape',
			() =>
				fireEvent.keyDown(screen.getByRole('dialog'), {
					key: 'Escape',
				}),
		],
	])('drops the change on %s', (_, dismiss) => {
		const onApply = renderReorder()
		open()
		moveLater(0)
		dismiss()

		expect(onApply).not.toHaveBeenCalled()
		open()
		expect(names()[0]).toContain('Charles Bridge')
	})

	it('applies nothing when Done leaves the order as it was', () => {
		const onApply = renderReorder()
		open()
		moveLater(0)
		moveEarlier(1)
		fireEvent.click(screen.getByTestId(PHOTO_REORDER.DONE))

		expect(onApply).not.toHaveBeenCalled()
	})

	it.each([
		[
			'keeps focus on the pressed button',
			() => moveLater(0),
			1,
			'MOVE_LATER',
		],
		[
			'moves focus to Move later at the top',
			() => moveEarlier(1),
			0,
			'MOVE_LATER',
		],
		[
			'moves focus to Move earlier at the bottom',
			() => moveLater(1),
			2,
			'MOVE_EARLIER',
		],
	])('%s', (_, press, row, button) => {
		renderReorder()
		open()
		press()

		expect(
			within(rows()[row]).getByTestId(PHOTO_REORDER[button]),
		).toHaveFocus()
	})

	it('returns focus to Reorder on Done', async () => {
		renderReorder()
		screen.getByTestId(PHOTO_REORDER.BUTTON).focus()
		open()
		fireEvent.click(screen.getByTestId(PHOTO_REORDER.DONE))

		await waitFor(() =>
			expect(screen.getByTestId(PHOTO_REORDER.BUTTON)).toHaveFocus(),
		)
	})

	it('tints the moved row only briefly', () => {
		vi.useFakeTimers()
		renderReorder()
		open()
		moveLater(0)
		const isTinted = () =>
			within(rows()[1])
				.getByText('Charles Bridge')
				.closest('li')
				.className.includes('bg-surface-accent')

		expect(isTinted()).toBe(true)
		act(() => vi.advanceTimersByTime(1000))
		expect(isTinted()).toBe(false)
		vi.useRealTimers()
	})

	it('cannot open while the form is saving', () => {
		renderReorder({ disabled: true })
		expect(screen.getByTestId(PHOTO_REORDER.BUTTON)).toBeDisabled()
	})
})
