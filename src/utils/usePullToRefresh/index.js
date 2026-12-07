import { useEffect, useRef, useState } from 'react'
import { GLOBAL } from '@/constants/ui'

const { THRESHOLD, MAX_PULL, RESISTANCE } = GLOBAL.PULL_TO_REFRESH

const IDLE = Object.freeze({ pullDistance: 0, isPulling: false })

const usePullToRefresh = ({
	targetRef,
	onRefresh,
	isEnabled,
	isRefreshing,
}) => {
	const [pull, setPull] = useState(IDLE)
	const onRefreshRef = useRef(onRefresh)
	const isRefreshingRef = useRef(isRefreshing)

	useEffect(() => {
		onRefreshRef.current = onRefresh
		isRefreshingRef.current = isRefreshing
	}, [onRefresh, isRefreshing])

	useEffect(() => {
		const target = targetRef.current
		if (!isEnabled || !target) return undefined

		// null: no gesture; 'pending': touched, direction not known yet
		let phase = null
		let startY = 0
		let distance = 0

		const reset = () => {
			phase = null
			distance = 0
			setPull(IDLE)
		}

		const handleTouchStart = (event) => {
			if (
				isRefreshingRef.current ||
				window.scrollY !== 0 ||
				event.touches.length !== 1
			) {
				return
			}
			phase = 'pending'
			startY = event.touches[0].clientY
		}

		const handleTouchMove = (event) => {
			if (!phase) return
			if (window.scrollY !== 0 || event.touches.length !== 1) {
				reset()
				return
			}
			const dy = event.touches[0].clientY - startY
			if (phase === 'pending') {
				if (dy <= 0) {
					phase = null
					return
				}
				phase = 'pulling'
			}
			if (event.cancelable) event.preventDefault()
			distance = dy > 0 ? Math.min(dy * RESISTANCE, MAX_PULL) : 0
			setPull({ pullDistance: distance, isPulling: true })
		}

		const handleTouchEnd = () => {
			if (!phase) return
			const shouldRefresh = phase === 'pulling' && distance >= THRESHOLD
			reset()
			if (shouldRefresh) onRefreshRef.current?.()
		}

		target.addEventListener('touchstart', handleTouchStart, {
			passive: true,
		})
		target.addEventListener('touchmove', handleTouchMove, {
			passive: false,
		})
		target.addEventListener('touchend', handleTouchEnd)
		target.addEventListener('touchcancel', reset)

		return () => {
			target.removeEventListener('touchstart', handleTouchStart)
			target.removeEventListener('touchmove', handleTouchMove)
			target.removeEventListener('touchend', handleTouchEnd)
			target.removeEventListener('touchcancel', reset)
			reset()
		}
	}, [isEnabled, targetRef])

	// Stops the browser's own pull-to-reload firing alongside ours
	useEffect(() => {
		if (!isEnabled) return undefined
		const { style } = document.documentElement
		const previous = style.overscrollBehaviorY
		style.overscrollBehaviorY = 'contain'
		return () => {
			style.overscrollBehaviorY = previous
		}
	}, [isEnabled])

	return {
		pullDistance: pull.pullDistance,
		isPulling: pull.isPulling,
		isReady: pull.pullDistance >= THRESHOLD,
	}
}

export default usePullToRefresh
