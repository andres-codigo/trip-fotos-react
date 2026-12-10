import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PHOTO_REORDER, MOCK_PHOTO_ALTS } from '@/constants/test'
import { TRIP_PHOTOS_CONFIG } from '@/constants/travellers'

import PhotoReorder from '@/components/forms/photo-reorder/PhotoReorder'

const PHOTOS = [
	{ key: 'a', name: MOCK_PHOTO_ALTS.CHARLES_BRIDGE, isNew: false },
	{ key: 'b', name: MOCK_PHOTO_ALTS.OLD_TOWN_SQUARE, isNew: false },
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
const grip = (index) => screen.getAllByTestId(PHOTO_REORDER.GRIP)[index]
const openMenu = (index) => fireEvent.click(grip(index))
const menuMove = (index, item) => {
	openMenu(index)
	fireEvent.click(screen.getByTestId(PHOTO_REORDER[item]))
}
const moveLater = (index) => menuMove(index, 'MOVE_LATER')
const moveEarlier = (index) => menuMove(index, 'MOVE_EARLIER')
const menuItems = () =>
	screen.getAllByRole('menuitem').map((item) => item.textContent)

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
				name: TRIP_PHOTOS_CONFIG.REORDER_GRIP(
					MOCK_PHOTO_ALTS.OLD_TOWN_SQUARE,
				),
			}),
		).toHaveAttribute('aria-haspopup', 'menu')
	})

	it.each([
		[
			'the first photo',
			0,
			[TRIP_PHOTOS_CONFIG.MOVE_LATER, TRIP_PHOTOS_CONFIG.MOVE_TO_END],
		],
		[
			'a middle photo',
			1,
			[
				TRIP_PHOTOS_CONFIG.MAKE_COVER,
				TRIP_PHOTOS_CONFIG.MOVE_EARLIER,
				TRIP_PHOTOS_CONFIG.MOVE_LATER,
				TRIP_PHOTOS_CONFIG.MOVE_TO_END,
			],
		],
		[
			'the last photo',
			2,
			[TRIP_PHOTOS_CONFIG.MAKE_COVER, TRIP_PHOTOS_CONFIG.MOVE_EARLIER],
		],
	])('offers only the moves %s can make', (_, index, items) => {
		renderReorder()
		open()
		openMenu(index)

		expect(menuItems()).toEqual(items)
	})

	it.each([
		[
			'MAKE_COVER',
			2,
			[
				'Tram 22',
				MOCK_PHOTO_ALTS.CHARLES_BRIDGE,
				MOCK_PHOTO_ALTS.OLD_TOWN_SQUARE,
			],
		],
		[
			'MOVE_EARLIER',
			2,
			[
				MOCK_PHOTO_ALTS.CHARLES_BRIDGE,
				'Tram 22',
				MOCK_PHOTO_ALTS.OLD_TOWN_SQUARE,
			],
		],
		[
			'MOVE_LATER',
			0,
			[
				MOCK_PHOTO_ALTS.OLD_TOWN_SQUARE,
				MOCK_PHOTO_ALTS.CHARLES_BRIDGE,
				'Tram 22',
			],
		],
		[
			'MOVE_TO_END',
			0,
			[
				MOCK_PHOTO_ALTS.OLD_TOWN_SQUARE,
				'Tram 22',
				MOCK_PHOTO_ALTS.CHARLES_BRIDGE,
			],
		],
	])('%s moves the photo and closes the menu', (item, index, order) => {
		renderReorder()
		open()
		menuMove(index, item)

		order.forEach((name, place) => expect(names()[place]).toContain(name))
		expect(screen.queryByRole('menu')).not.toBeInTheDocument()
	})

	it('closes the menu on Escape and leaves the sheet open', async () => {
		renderReorder()
		open()
		openMenu(1)
		fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' })

		await waitFor(() =>
			expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
		)
		expect(screen.getByRole('dialog')).toBeInTheDocument()
		expect(grip(1)).toHaveFocus()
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
		expect(names()[0]).toContain(MOCK_PHOTO_ALTS.CHARLES_BRIDGE)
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
		['one place', () => moveLater(0), 1],
		['to the cover', () => menuMove(2, 'MAKE_COVER'), 0],
		['to the end', () => menuMove(0, 'MOVE_TO_END'), 2],
	])('puts focus on the grip of a photo moved %s', async (_, press, row) => {
		renderReorder()
		open()
		press()

		await waitFor(() =>
			expect(
				within(rows()[row]).getByTestId(PHOTO_REORDER.GRIP),
			).toHaveFocus(),
		)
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
				.getByText(MOCK_PHOTO_ALTS.CHARLES_BRIDGE)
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
