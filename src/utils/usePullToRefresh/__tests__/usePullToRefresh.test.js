import { act, fireEvent, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { GLOBAL } from '@/constants/ui'
import usePullToRefresh from '@/utils/usePullToRefresh'

const { THRESHOLD, MAX_PULL, RESISTANCE } = GLOBAL.PULL_TO_REFRESH

const START_Y = 100
const TOUCH_EVENTS = ['touchstart', 'touchmove', 'touchend', 'touchcancel']

const fingerTravelFor = (distance) => distance / RESISTANCE

const setScrollY = (value) => {
	Object.defineProperty(window, 'scrollY', {
		configurable: true,
		writable: true,
		value,
	})
}

const touches = (...ys) => ys.map((clientY) => ({ clientY }))

const renderPull = (props = {}) => {
	const target = document.createElement('div')
	document.body.appendChild(target)
	const targetRef = { current: target }
	const onRefresh = vi.fn()
	const hook = renderHook(
		(hookProps) => usePullToRefresh({ targetRef, ...hookProps }),
		{
			initialProps: {
				onRefresh,
				isEnabled: true,
				isRefreshing: false,
				...props,
			},
		},
	)
	return { ...hook, target, onRefresh }
}

const start = (target, ...ys) =>
	act(() => {
		fireEvent.touchStart(target, {
			touches: touches(...(ys.length ? ys : [START_Y])),
		})
	})

const moveBy = (target, dy) => {
	let notPrevented
	act(() => {
		notPrevented = fireEvent.touchMove(target, {
			touches: touches(START_Y + dy),
		})
	})
	return notPrevented
}

const end = (target) =>
	act(() => {
		fireEvent.touchEnd(target, { changedTouches: touches(START_Y) })
	})

const pull = (target, dy) => {
	start(target)
	moveBy(target, dy)
}

describe('usePullToRefresh', () => {
	beforeEach(() => {
		setScrollY(0)
	})

	afterEach(() => {
		document.body.innerHTML = ''
		document.documentElement.style.overscrollBehaviorY = ''
	})

	it('starts idle', () => {
		const { result } = renderPull()

		expect(result.current).toEqual({
			pullDistance: 0,
			isPulling: false,
			isReady: false,
		})
	})

	it.each([
		['past the threshold', THRESHOLD, true, 1],
		['below the threshold', THRESHOLD - 1, false, 0],
	])(
		'refreshes on release only when pulled %s',
		(_, distance, isReady, calls) => {
			const { result, target, onRefresh } = renderPull()

			pull(target, fingerTravelFor(distance))
			expect(result.current).toEqual({
				pullDistance: distance,
				isPulling: true,
				isReady,
			})

			end(target)
			expect(onRefresh).toHaveBeenCalledTimes(calls)
			expect(result.current).toEqual({
				pullDistance: 0,
				isPulling: false,
				isReady: false,
			})
		},
	)

	it('applies the resistance and caps the pull at MAX_PULL', () => {
		const { result, target } = renderPull()

		pull(target, 40)
		expect(result.current.pullDistance).toBe(40 * RESISTANCE)

		moveBy(target, fingerTravelFor(MAX_PULL) * 2)
		expect(result.current.pullDistance).toBe(MAX_PULL)
	})

	it('drops the distance to 0 when the finger moves back above the start', () => {
		const { result, target } = renderPull()

		pull(target, 40)
		moveBy(target, -20)

		expect(result.current).toMatchObject({
			pullDistance: 0,
			isPulling: true,
		})
	})

	it('prevents the default scroll on a pulling move', () => {
		const { target } = renderPull()

		start(target)

		expect(moveBy(target, 40)).toBe(false)
	})

	it('does not pull when the page is not scrolled to the top', () => {
		setScrollY(10)
		const { result, target, onRefresh } = renderPull()

		pull(target, fingerTravelFor(MAX_PULL))
		end(target)

		expect(result.current.isPulling).toBe(false)
		expect(onRefresh).not.toHaveBeenCalled()
	})

	it('abandons the pull when the page scrolls away from the top', () => {
		const { result, target, onRefresh } = renderPull()

		pull(target, fingerTravelFor(THRESHOLD))
		setScrollY(10)
		moveBy(target, fingerTravelFor(MAX_PULL))
		end(target)

		expect(result.current.isPulling).toBe(false)
		expect(onRefresh).not.toHaveBeenCalled()
	})

	it('abandons the gesture when the first move is upward, leaving the scroll alone', () => {
		const { result, target, onRefresh } = renderPull()

		start(target)
		expect(moveBy(target, -10)).toBe(true)
		moveBy(target, fingerTravelFor(MAX_PULL))
		end(target)

		expect(result.current.isPulling).toBe(false)
		expect(onRefresh).not.toHaveBeenCalled()
	})

	it('resets without refreshing on touchcancel', () => {
		const { result, target, onRefresh } = renderPull()

		pull(target, fingerTravelFor(MAX_PULL))
		act(() => {
			fireEvent.touchCancel(target)
		})
		end(target)

		expect(result.current.isPulling).toBe(false)
		expect(onRefresh).not.toHaveBeenCalled()
	})

	it.each([
		['while refreshing', { isRefreshing: true }],
		['while disabled', { isEnabled: false }],
	])('ignores the gesture %s', (_, props) => {
		const { result, target, onRefresh } = renderPull(props)

		pull(target, fingerTravelFor(MAX_PULL))
		end(target)

		expect(result.current.isPulling).toBe(false)
		expect(onRefresh).not.toHaveBeenCalled()
	})

	it('ignores a multi-touch start', () => {
		const { result, target, onRefresh } = renderPull()

		start(target, START_Y, START_Y + 50)
		moveBy(target, fingerTravelFor(MAX_PULL))
		end(target)

		expect(result.current.isPulling).toBe(false)
		expect(onRefresh).not.toHaveBeenCalled()
	})

	it('resets when disabled mid-gesture', () => {
		const { result, target, onRefresh, rerender } = renderPull()

		pull(target, fingerTravelFor(MAX_PULL))
		rerender({ onRefresh, isEnabled: false, isRefreshing: false })
		end(target)

		expect(result.current.isPulling).toBe(false)
		expect(onRefresh).not.toHaveBeenCalled()
	})

	it('calls the latest onRefresh without re-attaching the listeners', () => {
		const { target, onRefresh, rerender } = renderPull()
		const addSpy = vi.spyOn(target, 'addEventListener')
		const latest = vi.fn()

		rerender({ onRefresh: latest, isEnabled: true, isRefreshing: false })
		pull(target, fingerTravelFor(THRESHOLD))
		end(target)

		expect(addSpy).not.toHaveBeenCalled()
		expect(onRefresh).not.toHaveBeenCalled()
		expect(latest).toHaveBeenCalledTimes(1)
	})

	it('contains the overscroll while enabled and restores it when disabled', () => {
		document.documentElement.style.overscrollBehaviorY = 'auto'
		const { onRefresh, rerender } = renderPull()

		expect(document.documentElement.style.overscrollBehaviorY).toBe(
			'contain',
		)

		rerender({ onRefresh, isEnabled: false, isRefreshing: false })
		expect(document.documentElement.style.overscrollBehaviorY).toBe('auto')
	})

	it('removes its listeners and restores the overscroll on unmount', () => {
		const { target, onRefresh, unmount } = renderPull()
		const removeSpy = vi.spyOn(target, 'removeEventListener')

		unmount()
		pull(target, fingerTravelFor(MAX_PULL))
		end(target)

		TOUCH_EVENTS.forEach((type) =>
			expect(removeSpy).toHaveBeenCalledWith(type, expect.any(Function)),
		)
		expect(onRefresh).not.toHaveBeenCalled()
		expect(document.documentElement.style.overscrollBehaviorY).toBe('')
	})
})
