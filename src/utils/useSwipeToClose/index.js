import { useCallback, useRef, useState } from 'react'

import { GLOBAL } from '@/constants/ui'

const { CLOSE_SHARE, FLICK_PX_PER_MS } = GLOBAL.SWIPE_TO_CLOSE
const RESTING = { y: 0, threshold: 1, isActive: false }

// Swipe down to close; with axisLockPx the gesture picks its axis after that much movement and ignores sideways swipes
const useSwipeToClose = ({
	onClose,
	getHeight,
	axisLockPx = 0,
	shouldStart,
}) => {
	const gestureRef = useRef(null)
	const [drag, setDrag] = useState(RESTING)

	const onTouchStart = useCallback(
		(event) => {
			gestureRef.current = null
			if (event.touches.length !== 1 || shouldStart?.(event) === false)
				return
			const { clientX, clientY } = event.touches[0]
			gestureRef.current = {
				x: clientX,
				y: clientY,
				axis: axisLockPx > 0 ? null : 'y',
				dy: 0,
				time: event.timeStamp,
				speed: 0,
				threshold: getHeight(event) * CLOSE_SHARE,
				isStill: window.matchMedia?.('(prefers-reduced-motion: reduce)')
					.matches,
			}
		},
		[axisLockPx, getHeight, shouldStart],
	)

	const onTouchMove = useCallback(
		(event) => {
			const gesture = gestureRef.current
			if (!gesture || event.touches.length !== 1) return
			const { clientX, clientY } = event.touches[0]
			const dx = clientX - gesture.x
			const dy = clientY - gesture.y
			if (!gesture.axis) {
				if (Math.max(Math.abs(dx), Math.abs(dy)) < axisLockPx) return
				gesture.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x'
			}
			if (gesture.axis !== 'y') return
			const elapsed = event.timeStamp - gesture.time
			if (elapsed > 0) gesture.speed = (dy - gesture.dy) / elapsed
			gesture.dy = dy
			gesture.time = event.timeStamp
			// Under reduced motion nothing moves, and a swipe past the threshold still closes
			if (!gesture.isStill)
				setDrag({
					y: Math.max(dy, 0),
					threshold: gesture.threshold,
					isActive: true,
				})
		},
		[axisLockPx],
	)

	const onTouchEnd = useCallback(() => {
		const gesture = gestureRef.current
		gestureRef.current = null
		if (gesture?.axis !== 'y') return
		const isPastThreshold =
			gesture.dy > 0 &&
			(gesture.dy >= gesture.threshold ||
				gesture.speed >= FLICK_PX_PER_MS)
		if (!isPastThreshold) {
			setDrag(RESTING)
			return
		}
		// The element settles from where it was let go
		setDrag((previous) => ({ ...previous, isActive: false }))
		onClose()
	}, [onClose])

	const onTouchCancel = useCallback(() => {
		gestureRef.current = null
		setDrag(RESTING)
	}, [])

	return {
		drag,
		handlers: { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel },
		reset: onTouchCancel,
	}
}

export default useSwipeToClose
