import { useRef, useState } from 'react'

import * as RadixDialog from '@radix-ui/react-dialog'
import PropTypes from 'prop-types'

import { SHEET } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import { cn } from '@/utils/cn'

const { CLOSE_SHARE, FLICK_PX_PER_MS } = GLOBAL.SWIPE_TO_CLOSE
const RESTING = { y: 0, isActive: false }

const CloseIcon = () => (
	<svg
		aria-hidden="true"
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round">
		<path d="M18 6 6 18" />
		<path d="m6 6 12 12" />
	</svg>
)

const BaseSheet = ({
	container = document.body,
	show,
	title,
	onClose,
	closeLabel = 'Close',
	description,
	footer,
	className,
	'data-cy': dataCy = SHEET.ID,
	children,
}) => {
	// Radix only returns focus to its own Trigger, so the sheet remembers whatever opened it
	const openerRef = useRef(null)
	const contentRef = useRef(null)
	const gestureRef = useRef(null)
	const [drag, setDrag] = useState(RESTING)

	// Swipe down on the handle and title row to close; the body keeps its own scrolling and drags
	const handleTouchStart = (event) => {
		gestureRef.current = null
		if (event.touches.length !== 1 || event.target.closest('button')) return
		gestureRef.current = {
			y: event.touches[0].clientY,
			dy: 0,
			time: event.timeStamp,
			speed: 0,
			threshold: (contentRef.current?.offsetHeight ?? 0) * CLOSE_SHARE,
			isStill: window.matchMedia?.('(prefers-reduced-motion: reduce)')
				.matches,
		}
	}

	const handleTouchMove = (event) => {
		const gesture = gestureRef.current
		if (!gesture || event.touches.length !== 1) return
		const dy = event.touches[0].clientY - gesture.y
		const elapsed = event.timeStamp - gesture.time
		if (elapsed > 0) gesture.speed = (dy - gesture.dy) / elapsed
		gesture.dy = dy
		gesture.time = event.timeStamp
		// Under reduced motion the sheet stays put, and a swipe past the threshold still closes it
		if (!gesture.isStill) setDrag({ y: Math.max(dy, 0), isActive: true })
	}

	const handleTouchEnd = () => {
		const gesture = gestureRef.current
		gestureRef.current = null
		if (!gesture) return
		const isPastThreshold =
			gesture.dy > 0 &&
			(gesture.dy >= gesture.threshold ||
				gesture.speed >= FLICK_PX_PER_MS)
		if (!isPastThreshold) {
			setDrag(RESTING)
			return
		}
		// The sheet slides away from where it was let go
		setDrag((previous) => ({ ...previous, isActive: false }))
		onClose()
	}

	const handleTouchCancel = () => {
		gestureRef.current = null
		setDrag(RESTING)
	}

	const dragStyle =
		drag.y > 0
			? {
					transform: `translateY(${drag.y}px)`,
					'--sheet-drag': `${drag.y}px`,
				}
			: undefined

	return (
		<RadixDialog.Root
			open={show}
			onOpenChange={(open) => {
				if (!open) onClose()
			}}>
			<RadixDialog.Portal container={container}>
				<RadixDialog.Overlay
					className="fixed inset-0 z-overlay bg-overlay data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in"
					onClick={onClose}
					data-cy={SHEET.BACKDROP}
				/>
				<RadixDialog.Content
					ref={contentRef}
					style={dragStyle}
					className={cn(
						'fixed inset-x-0 bottom-0 z-modal flex max-h-[85dvh] flex-col rounded-t-[1.5rem] border border-b-0 border-border-card bg-surface text-text shadow-overlay data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in motion-reduce:data-[state=closed]:animate-fade-out motion-reduce:data-[state=open]:animate-fade-in',
						!drag.isActive &&
							'transition-transform duration-300 ease-out',
						className,
					)}
					data-cy={dataCy}
					aria-modal="true"
					// Without a description, Radix warns unless aria-describedby is explicitly undefined
					{...(description ? {} : { 'aria-describedby': undefined })}
					// Runs before focus moves into the sheet, so the opener is still focused
					onOpenAutoFocus={() => {
						openerRef.current = document.activeElement
						setDrag(RESTING)
					}}
					onCloseAutoFocus={(e) => {
						e.preventDefault()
						openerRef.current?.focus()
					}}
					// The backdrop's own click handler closes the sheet
					onPointerDownOutside={(e) => e.preventDefault()}
					onInteractOutside={(e) => e.preventDefault()}>
					{/* touch-none: the browser leaves the swipe to the sheet rather than scrolling the page */}
					<div
						className="flex-none touch-none"
						onTouchStart={handleTouchStart}
						onTouchMove={handleTouchMove}
						onTouchEnd={handleTouchEnd}
						onTouchCancel={handleTouchCancel}
						data-cy={SHEET.DRAG_HANDLE}>
						<div
							aria-hidden="true"
							className="mx-auto mt-2 h-1 w-10 rounded-pill bg-border-strong"
						/>
						<div className="flex items-center justify-between gap-2 py-1 pr-1 pl-4">
							<RadixDialog.Title className="m-0 text-xl leading-tight font-bold">
								{title}
							</RadixDialog.Title>
							<RadixDialog.Close
								type="button"
								aria-label={closeLabel}
								className="inline-flex size-11 flex-none cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-text hover:bg-surface-accent"
								data-cy={SHEET.CLOSE}>
								<CloseIcon />
							</RadixDialog.Close>
						</div>
					</div>
					{description && (
						<RadixDialog.Description className="m-0 px-4 text-text-muted">
							{description}
						</RadixDialog.Description>
					)}
					{/* The body takes the remaining height and scrolls, so the header and footer stay in view */}
					<div
						className="min-h-0 flex-1 overflow-y-auto px-4 py-2"
						data-cy={SHEET.BODY}>
						{children}
					</div>
					{footer && (
						<div
							className="flex flex-none items-center gap-2 border-t border-border px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]"
							data-cy={SHEET.FOOTER}>
							{footer}
						</div>
					)}
				</RadixDialog.Content>
			</RadixDialog.Portal>
		</RadixDialog.Root>
	)
}

BaseSheet.propTypes = {
	container: PropTypes.instanceOf(Element),
	show: PropTypes.bool.isRequired,
	title: PropTypes.string.isRequired,
	onClose: PropTypes.func.isRequired,
	closeLabel: PropTypes.string,
	description: PropTypes.string,
	footer: PropTypes.node,
	className: PropTypes.string,
	'data-cy': PropTypes.string,
	children: PropTypes.node,
}

export default BaseSheet
