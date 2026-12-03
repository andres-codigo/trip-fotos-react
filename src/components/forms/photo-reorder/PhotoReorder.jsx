import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'

import { PHOTO_REORDER } from '@/constants/test'
import { TRIP_PHOTOS_CONFIG } from '@/constants/travellers'

import { cn } from '@/utils/cn'
import { applyOrder, moveItem } from '@/utils/tripPhotos'
import useViewport from '@/utils/useViewport'

import BaseButton from '@/components/ui/button/BaseButton'
import BaseDialog from '@/components/ui/dialog/BaseDialog'
import BaseSheet from '@/components/ui/sheet/BaseSheet'

const TINT_MS = 1000

// aria-disabled rather than disabled, so a button that reaches an end keeps focus until it moves on
const moveButtonClasses =
	'inline-flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border border-border-strong bg-transparent p-0 text-text hover:bg-surface-accent aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-transparent'

const ArrowIcon = ({ up }) => (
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
		<path d={up ? 'M12 19V5M5 12l7-7 7 7' : 'M12 5v14M19 12l-7 7-7-7'} />
	</svg>
)

ArrowIcon.propTypes = { up: PropTypes.bool }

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
	const listRef = useRef(null)

	// Focus follows the moved photo; at an end its pressed button turns off, so the row's other button takes it
	useEffect(() => {
		if (!moved) return undefined
		const row = listRef.current?.querySelector(
			`[data-key="${CSS.escape(moved.key)}"]`,
		)
		const pressed = row?.querySelector(
			`[data-cy="${moved.step < 0 ? PHOTO_REORDER.MOVE_EARLIER : PHOTO_REORDER.MOVE_LATER}"]`,
		)
		const other = row?.querySelector(
			`[data-cy="${moved.step < 0 ? PHOTO_REORDER.MOVE_LATER : PHOTO_REORDER.MOVE_EARLIER}"]`,
		)
		;(pressed?.getAttribute('aria-disabled') === 'true'
			? other
			: pressed
		)?.focus()

		const timer = setTimeout(() => setMoved(null), TINT_MS)
		return () => clearTimeout(timer)
	}, [moved])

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
	}

	const close = () => setDraft(null)

	const done = () => {
		const order = rows.map(({ key }) => key)
		if (order.some((key, index) => key !== photos[index].key)) {
			onApply(order)
		}
		close()
	}

	const move = (index, step) => {
		const target = index + step
		if (target < 0 || target >= total) return
		setDraft(moveItem(rows, index, step).map(({ key }) => key))
		// A new object each time, so a second move of the same photo still moves focus and tints the row again
		setMoved({ key: rows[index].key, step })
		setAnnouncement(
			TRIP_PHOTOS_CONFIG.REORDER_POSITION(
				rows[index].name,
				target + 1,
				total,
			),
		)
	}

	const list = (
		<>
			<ul
				ref={listRef}
				className="m-0 -mx-2 list-none p-0">
				{rows.map(({ key, name, url, thumbnails, isNew }, index) => {
					const isFirst = index === 0
					const isLast = index === total - 1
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
							className={cn(
								'grid grid-cols-[1.5rem_3rem_minmax(0,1fr)_auto] items-center gap-2.5 rounded-md border-b border-border p-2 transition-colors duration-300 last:border-b-0 motion-reduce:transition-none',
								moved?.key === key &&
									'bg-surface-accent motion-reduce:bg-transparent',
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
							<span className="flex gap-1.5">
								<button
									type="button"
									className={moveButtonClasses}
									aria-label={TRIP_PHOTOS_CONFIG.MOVE_EARLIER(
										name,
									)}
									aria-disabled={isFirst}
									onClick={() => move(index, -1)}
									data-cy={PHOTO_REORDER.MOVE_EARLIER}>
									<ArrowIcon up />
								</button>
								<button
									type="button"
									className={moveButtonClasses}
									aria-label={TRIP_PHOTOS_CONFIG.MOVE_LATER(
										name,
									)}
									aria-disabled={isLast}
									onClick={() => move(index, 1)}
									data-cy={PHOTO_REORDER.MOVE_LATER}>
									<ArrowIcon />
								</button>
							</span>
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
