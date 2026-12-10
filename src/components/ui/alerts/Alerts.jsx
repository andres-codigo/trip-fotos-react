import { useState, useEffect, useCallback, useRef } from 'react'
import { cva } from 'class-variance-authority'
import PropTypes from 'prop-types'

import { ACCESSIBILITY, GLOBAL } from '@/constants/ui'

import BaseButton from '@/components/ui/button/BaseButton'

const alertVariants = cva(
	'relative z-alert flex w-full items-center justify-between gap-4 rounded-sm px-6 py-4 [&_p]:m-0 [&_p]:font-medium',
	{
		variants: {
			type: {
				success: 'bg-success text-on-success',
				error: 'bg-danger text-on-danger',
				info: 'bg-accent text-on-accent',
			},
			closing: {
				true: 'animate-alert-out',
				false: 'animate-alert-in',
			},
		},
		defaultVariants: { type: 'success', closing: false },
	},
)

const Alerts = ({ message, type = 'success', duration = 5000, onClose }) => {
	const [isVisible, setIsVisible] = useState(true)
	const [isClosing, setIsClosing] = useState(false)
	const rootRef = useRef(null)

	// A notice follows a navigation, so focus starts on it rather than on whatever the last page left
	useEffect(() => {
		rootRef.current?.focus()
	}, [])

	const handleClose = useCallback(() => {
		if (isClosing) return

		setIsClosing(true)
	}, [isClosing])

	const handleAnimationEnd = useCallback(
		(event) => {
			if (!isClosing || event.currentTarget !== event.target) return

			// Focus inside the notice would drop to the page with it, so it moves on to the page's content
			if (event.currentTarget.contains(document.activeElement)) {
				document.getElementById(ACCESSIBILITY.MAIN_CONTENT_ID)?.focus()
			}
			setIsVisible(false)
			if (onClose) onClose()
		},
		[isClosing, onClose],
	)

	useEffect(() => {
		if (!duration) return undefined

		const timer = setTimeout(() => {
			handleClose()
		}, duration)

		return () => clearTimeout(timer)
	}, [duration, handleClose])

	if (!isVisible) return null

	return (
		<div
			className={alertVariants({ type, closing: isClosing })}
			onAnimationEnd={handleAnimationEnd}
			ref={rootRef}
			tabIndex={-1}
			role="alert">
			<p>{message}</p>
			<BaseButton
				onClick={handleClose}
				className="h-auto w-auto text-2xl leading-none opacity-80 hover:bg-transparent hover:font-bold hover:opacity-100 focus:font-bold focus:opacity-100 active:font-bold active:opacity-100"
				aria-label={GLOBAL.CLOSE_MESSAGE_LABEL}
				modeType="text">
				&times;
			</BaseButton>
		</div>
	)
}

Alerts.propTypes = {
	message: PropTypes.string.isRequired,
	type: PropTypes.oneOf(['success', 'error', 'info']),
	duration: PropTypes.number,
	onClose: PropTypes.func,
}

export default Alerts
