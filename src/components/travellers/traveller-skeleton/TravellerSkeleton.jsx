import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { TRAVELLER_SKELETON } from '@/constants/test'
import { CARD_PHOTOS } from '@/constants/ui'

const BLOCK = 'block animate-skeleton rounded-lg bg-skeleton'
const PHOTO_KEYS = [0, 1, 2]

// A bar centred in one line of text, so the stand-in is as tall as the text it replaces
const Line = ({ className }) => (
	<span className="flex h-lh items-center">
		<span className={cn(BLOCK, 'h-3.5', className)} />
	</span>
)

Line.propTypes = {
	className: PropTypes.string,
}

// Each card's stand-in has the card's own parts, gaps and photo strip, so the grid does not move when the cards arrive
const TravellerSkeleton = ({ isPublic = false }) => (
	<li
		aria-hidden="true"
		className="traveller-card"
		data-cy={TRAVELLER_SKELETON.ROOT}>
		{/* The card head: the avatar beside the name and trip line, then the title over the text, as the card's own two rows */}
		<div
			className="flex items-center gap-3"
			data-cy={TRAVELLER_SKELETON.HEAD}>
			<span className={cn(BLOCK, 'size-10 shrink-0 rounded-full')} />
			<div className="flex flex-1 flex-col gap-px">
				<span className="flex h-[1.21875rem] items-center">
					<span className={cn(BLOCK, 'h-3.5 w-[45%]')} />
				</span>
				<span className="flex h-[1.1rem] items-center">
					<span className={cn(BLOCK, 'h-[0.6875rem] w-[35%]')} />
				</span>
			</div>
		</div>
		<div>
			<span className="mt-3.5 flex h-[1.425rem] items-center">
				<span className={cn(BLOCK, 'h-4.5 w-4/5')} />
			</span>
			{/* The signed-in description runs to its 250-character cap; the public excerpt is clamped to two lines */}
			<div
				className="mt-3.5 mb-3"
				data-cy={TRAVELLER_SKELETON.TEXT}>
				{isPublic ? (
					<>
						<Line className="w-full" />
						<Line className="w-3/4" />
					</>
				) : (
					<>
						<Line className="w-full" />
						<Line className="w-full" />
						<Line className="w-full" />
						<Line className="w-11/12" />
						<Line className="w-1/3" />
					</>
				)}
			</div>
		</div>
		{/* A tag's line of small text and its padding */}
		<div className="flex flex-wrap gap-2 self-start text-sm">
			<span
				className={cn(BLOCK, 'h-[calc(1lh+0.5rem)] w-24 rounded-pill')}
				data-cy={TRAVELLER_SKELETON.CHIP}
			/>
		</div>
		<div className="pt-3.5">
			<ul
				className={
					isPublic ? CARD_PHOTOS.PUBLIC_LIST : CARD_PHOTOS.LIST
				}
				data-cy={TRAVELLER_SKELETON.PHOTOS}>
				{PHOTO_KEYS.map((key) => (
					<li
						key={key}
						className={cn(
							BLOCK,
							'aspect-square rounded-none',
							CARD_PHOTOS.TILE_WIDTH,
						)}
					/>
				))}
			</ul>
		</div>
		{/* View trip, the one action every card has, sized as a button with its border */}
		<div className="flex justify-end self-end">
			<span
				className={cn(BLOCK, 'h-[2.875rem] w-30 rounded-pill')}
				data-cy={TRAVELLER_SKELETON.BUTTON}
			/>
		</div>
	</li>
)

TravellerSkeleton.propTypes = {
	isPublic: PropTypes.bool,
}

export default TravellerSkeleton
