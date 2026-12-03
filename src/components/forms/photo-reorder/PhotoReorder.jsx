import { useCallback, useEffect, useRef, useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import PropTypes from 'prop-types'

import { PHOTO_REORDER } from '@/constants/test'
import { TRIP_PHOTOS_CONFIG } from '@/constants/travellers'

import { cn } from '@/utils/cn'
import { applyOrder, dropIndexOf, moveItemTo } from '@/utils/tripPhotos'
import useViewport from '@/utils/useViewport'

import BaseButton from '@/components/ui/button/BaseButton'
import BaseDialog from '@/components/ui/dialog/BaseDialog'
import BaseSheet from '@/components/ui/sheet/BaseSheet'

const TINT_MS = 1000
// How far a pointer travels on the grip before a press becomes a drag rather than a click
const DRAG_THRESHOLD_PX = 4
// Near the list's top or bottom edge a drag scrolls it, faster the closer it gets
const SCROLL_EDGE_PX = 48
const SCROLL_MAX_PX = 12

const GripIcon = () => (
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
		<path d="M5 8h14M5 12h14M5 16h14" />
	</svg>
)

const scrollParentOf = (element) => {
	for (let node = element?.parentElement; node; node = node.parentElement) {
		if (/auto|scroll/.test(getComputedStyle(node).overflowY)) return node
	}
	return null
}

const Thumbnail = ({ url, thumbnails }) => {
	const [hasError, setHasError] = useState(false)
	const smallest = thumbnails?.length
		? [...thumbnails].sort((a, b) => a.width - b.width)[0].url
		: url

	return (
		<span className="block size-12 overflow-hidden rounded-sm bg-surface-sunken">
			{!hasError && (
				<img
					src={smallest}
					alt=""
					loading="lazy"
					onError={() => setHasError(true)}
					className="block size-full object-cover"
				/>
			)}
		</span>
	)
}

Thumbnail.propTypes = {
	url: PropTypes.string.isRequired,
	thumbnails: PropTypes.arrayOf(
		PropTypes.shape({
			width: PropTypes.number.isRequired,
			url: PropTypes.string.isRequired,
		}),
	),
}

const PhotoReorder = ({ photos, onApply, disabled = false, className }) => {
	const { isMobile } = useViewport()
	const [draft, setDraft] = useState(null)
	const [moved, setMoved] = useState(null)
	const [announcement, setAnnouncement] = useState('')
	const [menuKey, setMenuKey] = useState(null)
	const [drag, setDrag] = useState(null)
	const listRef = useRef(null)
	// The pointer's own bookkeeping, kept out of state so a move does not wait for a render
	const pressRef = useRef(null)
	const draggedRef = useRef(false)

	// Focus follows the moved photo to its grip
	useEffect(() => {
		if (!moved) return undefined
		listRef.current
			?.querySelector(
				`[data-key="${CSS.escape(moved.key)}"] [data-cy="${PHOTO_REORDER.GRIP}"]`,
			)
			?.focus()

		const timer = setTimeout(() => setMoved(null), TINT_MS)
		return () => clearTimeout(timer)
	}, [moved])

	const endDrag = useCallback(() => {
		cancelAnimationFrame(pressRef.current?.frame)
		pressRef.current = null
		setDrag(null)
	}, [])

	useEffect(() => () => cancelAnimationFrame(pressRef.current?.frame), [])

	// Escape drops a drag where it started; capturing on window keeps it from also closing the sheet
	useEffect(() => {
		if (!drag) return undefined
		const onKeyDown = (event) => {
			if (event.key !== 'Escape') return
			event.preventDefault()
			event.stopPropagation()
			endDrag()
		}
		window.addEventListener('keydown', onKeyDown, true)
		return () => window.removeEventListener('keydown', onKeyDown, true)
	}, [drag, endDrag])

	if (photos.length < 2) {
		return null
	}

	const isOpen = draft !== null
	const rows = isOpen ? applyOrder(photos, draft, ({ key }) => key) : photos
	const total = rows.length

	const open = () => {
		setDraft(photos.map(({ key }) => key))
		setMoved(null)
		setAnnouncement('')
		setMenuKey(null)
	}

	const close = () => {
		endDrag()
		setDraft(null)
	}

	const done = () => {
		const order = rows.map(({ key }) => key)
		if (order.some((key, index) => key !== photos[index].key)) {
			onApply(order)
		}
		close()
	}

	const moveTo = (index, target) => {
		if (target === index || target < 0 || target >= total) return
		setDraft(moveItemTo(rows, index, target).map(({ key }) => key))
		// A new object each time, so a second move of the same photo still moves focus and tints the row again
		setMoved({ key: rows[index].key })
		setAnnouncement(
			TRIP_PHOTOS_CONFIG.REORDER_POSITION(
				rows[index].name,
				target + 1,
				total,
			),
		)
	}

	// Row tops and middles are measured against the list, so scrolling the list during a drag leaves them true
	const follow = (clientY) => {
		const press = pressRef.current
		const listTop = listRef.current.getBoundingClientRect().top
		const offset = clientY - listTop - press.startInList
		const middle =
			press.tops[press.from] + offset + press.heights[press.from] / 2
		setDrag({
			key: press.key,
			from: press.from,
			to: dropIndexOf(press.middles, press.from, middle),
			offset,
			height: press.heights[press.from],
		})
	}

	const autoScroll = () => {
		const press = pressRef.current
		if (!press?.scroller || !listRef.current) return
		const { top, bottom } = press.scroller.getBoundingClientRect()
		const nearTop = top + SCROLL_EDGE_PX - press.clientY
		const nearBottom = press.clientY - (bottom - SCROLL_EDGE_PX)
		const step =
			nearTop > 0
				? -Math.min(nearTop, SCROLL_EDGE_PX)
				: Math.max(Math.min(nearBottom, SCROLL_EDGE_PX), 0)
		if (step) {
			press.scroller.scrollTop += (step / SCROLL_EDGE_PX) * SCROLL_MAX_PX
			follow(press.clientY)
		}
		press.frame = requestAnimationFrame(autoScroll)
	}

	const onGripPointerDown = (event, index) => {
		// Stops the menu opening on press, so a press can still become a drag; a click opens it instead
		event.preventDefault()
		if (event.button !== 0) return
		draggedRef.current = false
		pressRef.current = {
			key: rows[index].key,
			from: index,
			pointerId: event.pointerId,
			startY: event.clientY,
			clientY: event.clientY,
			startInList:
				event.clientY - listRef.current.getBoundingClientRect().top,
		}
		try {
			event.currentTarget.setPointerCapture(event.pointerId)
		} catch {
			// A synthetic pointer has nothing to capture
		}
	}

	const onGripPointerMove = (event) => {
		const press = pressRef.current
		if (!press || press.pointerId !== event.pointerId) return
		press.clientY = event.clientY
		if (!press.tops) {
			if (Math.abs(event.clientY - press.startY) < DRAG_THRESHOLD_PX)
				return
			const listTop = listRef.current.getBoundingClientRect().top
			const boxes = [...listRef.current.children].map((row) =>
				row.getBoundingClientRect(),
			)
			press.tops = boxes.map(({ top }) => top - listTop)
			press.heights = boxes.map(({ height }) => height)
			press.middles = press.tops.map(
				(top, index) => top + press.heights[index] / 2,
			)
			press.scroller = scrollParentOf(listRef.current)
			draggedRef.current = true
			setMenuKey(null)
			press.frame = requestAnimationFrame(autoScroll)
		}
		follow(event.clientY)
	}

	const onGripPointerUp = (event) => {
		const press = pressRef.current
		if (!press || press.pointerId !== event.pointerId) return
		if (drag) moveTo(drag.from, drag.to)
		endDrag()
	}

	const onGripClick = (key) => {
		// The click that ends a drag is not a request for the menu
		if (draggedRef.current) {
			draggedRef.current = false
			return
		}
		setMenuKey(key)
	}

	const shiftOf = (index) => {
		if (!drag || index === drag.from) return 0
		if (drag.from < drag.to && index > drag.from && index <= drag.to)
			return -drag.height
		if (drag.to < drag.from && index >= drag.to && index < drag.from)
			return drag.height
		return 0
	}

	const menuItems = (index) =>
		[
			index > 0 && [TRIP_PHOTOS_CONFIG.MAKE_COVER, 0, 'MAKE_COVER'],
			index > 0 && [
				TRIP_PHOTOS_CONFIG.MOVE_EARLIER,
				index - 1,
				'MOVE_EARLIER',
			],
			index < total - 1 && [
				TRIP_PHOTOS_CONFIG.MOVE_LATER,
				index + 1,
				'MOVE_LATER',
			],
			index < total - 1 && [
				TRIP_PHOTOS_CONFIG.MOVE_TO_END,
				total - 1,
				'MOVE_TO_END',
			],
		].filter(Boolean)

	const list = (
		<>
			<ul
				ref={listRef}
				className="m-0 -mx-2 list-none p-0">
				{rows.map(({ key, name, url, thumbnails, isNew }, index) => {
					const isFirst = index === 0
					const isDragged = drag?.key === key
					const shift = isDragged ? drag.offset : shiftOf(index)
					const note = [
						isFirst && TRIP_PHOTOS_CONFIG.COVER,
						isNew && TRIP_PHOTOS_CONFIG.NEW_PHOTO,
					]
						.filter(Boolean)
						.join(' · ')

					return (
						<li
							key={key}
							data-key={key}
							style={
								shift
									? { transform: `translateY(${shift}px)` }
									: undefined
							}
							className={cn(
								'relative grid grid-cols-[1.5rem_3rem_minmax(0,1fr)_2.75rem] items-center gap-2.5 rounded-md border-b border-border bg-surface p-2 transition-[background-color,transform] duration-200 ease-out last:border-b-0 motion-reduce:transition-none',
								moved?.key === key &&
									'bg-surface-accent motion-reduce:bg-surface',
								isDragged &&
									'z-raised scale-[1.02] border border-border-card shadow-overlay transition-none',
							)}
							data-cy={PHOTO_REORDER.ROW}>
							<span className="text-right font-medium text-text-muted tabular-nums">
								{index + 1}
							</span>
							<Thumbnail
								url={url}
								thumbnails={thumbnails}
							/>
							<span className="min-w-0">
								<span className="block truncate font-medium">
									{name}
								</span>
								<span className="block text-[0.8125rem] text-text-muted">
									{note || ' '}
								</span>
							</span>
							<DropdownMenu.Root
								open={menuKey === key}
								onOpenChange={(isMenuOpen) =>
									setMenuKey(isMenuOpen ? key : null)
								}>
								<DropdownMenu.Trigger asChild>
									<button
										type="button"
										aria-label={TRIP_PHOTOS_CONFIG.REORDER_GRIP(
											name,
										)}
										className={cn(
											'inline-flex size-11 flex-none cursor-grab touch-none items-center justify-center rounded-md border border-transparent bg-transparent p-0 text-text-muted select-none hover:bg-surface-accent data-[state=open]:border-accent-text data-[state=open]:bg-surface-accent data-[state=open]:text-accent-text',
											isDragged &&
												'cursor-grabbing text-accent-text',
										)}
										onPointerDown={(event) =>
											onGripPointerDown(event, index)
										}
										onPointerMove={onGripPointerMove}
										onPointerUp={onGripPointerUp}
										onPointerCancel={endDrag}
										onClick={() => onGripClick(key)}
										data-cy={PHOTO_REORDER.GRIP}>
										<GripIcon />
									</button>
								</DropdownMenu.Trigger>
								<DropdownMenu.Portal>
									<DropdownMenu.Content
										side="left"
										align="start"
										alignOffset={44}
										collisionPadding={8}
										className="z-menu w-53 rounded-md border border-border-card bg-surface p-1.5 text-text shadow-overlay"
										data-cy={PHOTO_REORDER.MENU}>
										{menuItems(index).map(
											([label, target, id]) => (
												<DropdownMenu.Item
													key={id}
													className="flex min-h-11 cursor-pointer items-center rounded-sm px-3 text-[0.9375rem] select-none data-[highlighted]:bg-surface-accent"
													onSelect={() =>
														moveTo(index, target)
													}
													data-cy={PHOTO_REORDER[id]}>
													{label}
												</DropdownMenu.Item>
											),
										)}
									</DropdownMenu.Content>
								</DropdownMenu.Portal>
							</DropdownMenu.Root>
						</li>
					)
				})}
			</ul>
			<p
				role="status"
				className="sr-only"
				data-cy={PHOTO_REORDER.STATUS}>
				{announcement}
			</p>
		</>
	)

	const actions = (
		<>
			<BaseButton
				type="button"
				modeType="flat"
				className={cn(isMobile && 'ml-auto')}
				onClick={close}
				data-cy={PHOTO_REORDER.CANCEL}>
				{TRIP_PHOTOS_CONFIG.REORDER_CANCEL}
			</BaseButton>
			<BaseButton
				type="button"
				onClick={done}
				data-cy={PHOTO_REORDER.DONE}>
				{TRIP_PHOTOS_CONFIG.REORDER_DONE}
			</BaseButton>
		</>
	)

	return (
		<>
			<BaseButton
				type="button"
				modeType="outline"
				isDisabled={disabled}
				aria-haspopup="dialog"
				className={cn('min-h-11 px-4.5 py-0', className)}
				onClick={open}
				data-cy={PHOTO_REORDER.BUTTON}>
				{TRIP_PHOTOS_CONFIG.REORDER}
			</BaseButton>
			{isMobile ? (
				<BaseSheet
					show={isOpen}
					title={TRIP_PHOTOS_CONFIG.REORDER_TITLE}
					description={TRIP_PHOTOS_CONFIG.REORDER_INTRO}
					closeLabel={TRIP_PHOTOS_CONFIG.REORDER_CLOSE}
					onClose={close}
					footer={actions}
					data-cy={PHOTO_REORDER.SHEET}>
					{list}
				</BaseSheet>
			) : (
				<BaseDialog
					show={isOpen}
					panel
					title={TRIP_PHOTOS_CONFIG.REORDER_TITLE}
					description={TRIP_PHOTOS_CONFIG.REORDER_INTRO}
					closeLabel={TRIP_PHOTOS_CONFIG.REORDER_CLOSE}
					onClose={close}
					actions={actions}
					className="w-[min(32.5rem,calc(100%-2rem))] md:w-[min(32.5rem,calc(100%-2rem))]"
					data-cy={PHOTO_REORDER.DIALOG}>
					{list}
				</BaseDialog>
			)}
		</>
	)
}

PhotoReorder.propTypes = {
	photos: PropTypes.arrayOf(
		PropTypes.shape({
			key: PropTypes.string.isRequired,
			name: PropTypes.string.isRequired,
			url: PropTypes.string.isRequired,
			thumbnails: PropTypes.arrayOf(
				PropTypes.shape({
					width: PropTypes.number.isRequired,
					url: PropTypes.string.isRequired,
				}),
			),
			isNew: PropTypes.bool.isRequired,
		}),
	).isRequired,
	onApply: PropTypes.func.isRequired,
	disabled: PropTypes.bool,
	className: PropTypes.string,
}

export default PhotoReorder
