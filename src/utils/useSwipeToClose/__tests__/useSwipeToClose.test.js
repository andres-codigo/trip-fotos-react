import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { GLOBAL } from '@/constants/ui'
import useSwipeToClose from '@/utils/useSwipeToClose'

const { CLOSE_SHARE, FLICK_PX_PER_MS } = GLOBAL.SWIPE_TO_CLOSE

const HEIGHT = 400
const THRESHOLD = HEIGHT * CLOSE_SHARE
const AXIS_LOCK_PX = 10
const START = { clientX: 100, clientY: 100 }
const RESTING = { y: 0, threshold: 1, isActive: false }
// Slow enough that only the distance can close
const SLOW_MS = 1000

const touchEvent = ({ dx = 0, dy = 0, time = 0, count = 1 } = {}) => ({
	touches: Array.from({ length: count }, () => ({
		clientX: START.clientX + dx,
		clientY: START.clientY + dy,
	})),
	timeStamp: time,
	target: document.body,
})

const renderSwipe = (options = {}) => {
	const onClose = vi.fn()
	const hook = renderHook(() =>
		useSwipeToClose({ onClose, getHeight: () => HEIGHT, ...options }),
	)
	return { ...hook, onClose }
}

const swipe = (result, moves, { count = 1 } = {}) => {
	const { handlers } = result.current
	act(() => handlers.onTouchStart(touchEvent({ count })))
	moves.forEach((move) =>
		act(() => result.current.handlers.onTouchMove(touchEvent(move))),
	)
}

const release = (result) => act(() => result.current.handlers.onTouchEnd())

const setReducedMotion = (matches) =>
	vi.stubGlobal(
		'matchMedia',
		vi.fn(() => ({ matches })),
	)

describe('useSwipeToClose', () => {
	afterEach(() => {
		vi.unstubAllGlobals()
	})

	it('starts at rest', () => {
		const { result } = renderSwipe()

		expect(result.current.drag).toEqual(RESTING)
	})

	it('follows a downward drag', () => {
		const { result } = renderSwipe()

		swipe(result, [{ dy: 30, time: SLOW_MS }])

		expect(result.current.drag).toEqual({
			y: 30,
			threshold: THRESHOLD,
			isActive: true,
		})
	})

	it('holds at zero when dragged upwards', () => {
		const { result } = renderSwipe()

		swipe(result, [{ dy: -30, time: SLOW_MS }])

		expect(result.current.drag.y).toBe(0)
	})

	it.each([
		['more than one touch', { count: 2 }, {}],
		['shouldStart returning false', {}, { shouldStart: () => false }],
	])('ignores a gesture with %s', (_, start, options) => {
		const { result, onClose } = renderSwipe(options)

		swipe(result, [{ dy: THRESHOLD, time: SLOW_MS }], start)
		release(result)

		expect(result.current.drag).toEqual(RESTING)
		expect(onClose).not.toHaveBeenCalled()
	})

	it('ignores a second finger joining mid-drag', () => {
		const { result } = renderSwipe()

		swipe(result, [{ dy: 20, time: SLOW_MS }])
		act(() =>
			result.current.handlers.onTouchMove(
				touchEvent({ dy: 60, time: SLOW_MS * 2, count: 2 }),
			),
		)

		expect(result.current.drag.y).toBe(20)
	})

	it('passes the touch event to shouldStart', () => {
		const shouldStart = vi.fn(() => true)
		const { result } = renderSwipe({ shouldStart })

		swipe(result, [])

		expect(shouldStart).toHaveBeenCalledWith(
			expect.objectContaining({ touches: [START] }),
		)
	})

	describe('with an axis lock', () => {
		it('waits for the lock distance before following', () => {
			const { result } = renderSwipe({ axisLockPx: AXIS_LOCK_PX })

			swipe(result, [{ dy: AXIS_LOCK_PX - 1, time: SLOW_MS }])

			expect(result.current.drag).toEqual(RESTING)
		})

		it('follows a gesture that locks vertically', () => {
			const { result } = renderSwipe({ axisLockPx: AXIS_LOCK_PX })

			swipe(result, [{ dx: 2, dy: AXIS_LOCK_PX, time: SLOW_MS }])

			expect(result.current.drag.y).toBe(AXIS_LOCK_PX)
		})

		it('ignores a gesture that locks horizontally', () => {
			const { result, onClose } = renderSwipe({
				axisLockPx: AXIS_LOCK_PX,
			})

			swipe(result, [
				{ dx: AXIS_LOCK_PX, dy: 2, time: SLOW_MS },
				{ dx: AXIS_LOCK_PX, dy: THRESHOLD, time: SLOW_MS * 2 },
			])
			release(result)

			expect(result.current.drag).toEqual(RESTING)
			expect(onClose).not.toHaveBeenCalled()
		})
	})

	it.each([
		[
			'a slow drag below the threshold',
			[{ dy: THRESHOLD - 1, time: SLOW_MS }],
		],
		['an upward flick', [{ dy: -THRESHOLD, time: 1 }]],
	])('springs back after %s', (_, moves) => {
		const { result, onClose } = renderSwipe()

		swipe(result, moves)
		release(result)

		expect(result.current.drag).toEqual(RESTING)
		expect(onClose).not.toHaveBeenCalled()
	})

	it.each([
		['a drag to the threshold', THRESHOLD, SLOW_MS],
		['a flick', 20, 20 / FLICK_PX_PER_MS],
	])('closes after %s, settling from where it was let go', (_, dy, time) => {
		const { result, onClose } = renderSwipe()

		swipe(result, [{ dy, time }])
		release(result)

		expect(onClose).toHaveBeenCalledOnce()
		expect(result.current.drag).toEqual({
			y: dy,
			threshold: THRESHOLD,
			isActive: false,
		})
	})

	it('under reduced motion keeps still but still closes', () => {
		setReducedMotion(true)
		const { result, onClose } = renderSwipe()

		swipe(result, [{ dy: THRESHOLD, time: SLOW_MS }])

		expect(result.current.drag).toEqual(RESTING)

		release(result)

		expect(onClose).toHaveBeenCalledOnce()
		expect(result.current.drag).toEqual(RESTING)
	})

	it.each([
		['a touch cancel', (result) => result.current.handlers.onTouchCancel()],
		['reset', (result) => result.current.reset()],
	])('drops the gesture and the drag on %s', (_, stop) => {
		const { result, onClose } = renderSwipe()

		swipe(result, [{ dy: THRESHOLD, time: SLOW_MS }])
		act(() => stop(result))
		release(result)

		expect(result.current.drag).toEqual(RESTING)
		expect(onClose).not.toHaveBeenCalled()
	})
})
