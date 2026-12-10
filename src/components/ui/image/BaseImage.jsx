import { useState } from 'react'
import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { IMAGE } from '@/constants/test'
import { CARD_PHOTOS, GLOBAL } from '@/constants/ui'

const PLACEHOLDER_DIMENSIONS = { width: 4, height: 3 }

const BaseImage = ({
	title,
	url,
	dimensions,
	thumbnails,
	description = '',
	city = '',
	sizes = GLOBAL.IMAGE_THUMBNAIL_SIZES,
	onOpen,
}) => {
	const [hasError, setHasError] = useState(false)
	const [isThumbnailFailed, setIsThumbnailFailed] = useState(false)
	const [isLoaded, setIsLoaded] = useState(false)

	const alt = description || `${title}'s photo`
	const { width, height } = dimensions ?? PLACEHOLDER_DIMENSIONS

	// Photos uploaded before thumbnails existed, or whose thumbnail fails, load the original
	const sources =
		!isThumbnailFailed && thumbnails?.length
			? [...thumbnails].sort((a, b) => a.width - b.width)
			: null
	const handleError = () =>
		sources ? setIsThumbnailFailed(true) : setHasError(true)

	const image = (
		<img
			src={sources ? sources[0].url : url}
			srcSet={sources
				?.map((source) => `${source.url} ${source.width}w`)
				.join(', ')}
			sizes={sources ? sizes : undefined}
			alt={alt}
			width={width}
			height={height}
			loading="lazy"
			// A cached photo can finish before React attaches onLoad
			ref={(node) => {
				if (node?.complete && node.naturalWidth > 0) setIsLoaded(true)
			}}
			onLoad={() => setIsLoaded(true)}
			onError={handleError}
			className={cn(
				'transition-opacity duration-150 motion-reduce:transition-none',
				!isLoaded && 'opacity-0',
			)}
			data-cy={IMAGE.THUMBNAIL}
		/>
	)

	return (
		<li className={cn('flex flex-col gap-1', CARD_PHOTOS.TILE_WIDTH)}>
			<div
				data-cy={IMAGE.ID}
				className={cn(
					'relative aspect-square overflow-hidden [&_img]:block [&_img]:h-full [&_img]:w-full [&_img]:object-cover',
					// The skeleton while loading, so a slow grid never reads as dead black squares; the sunken well only behind "unavailable"
					hasError
						? 'bg-surface-sunken'
						: !isLoaded && 'animate-tile-pulse bg-skeleton',
					onOpen && 'tile-focus-ring [&_img]:cursor-pointer',
				)}>
				{/* Nothing to enlarge, so the fallback is not a button */}
				{hasError ? (
					<span
						className="flex h-full items-center justify-center p-4 text-center text-text-muted"
						role="img"
						aria-label={GLOBAL.IMAGE_UNAVAILABLE_LABEL(alt)}
						data-cy={IMAGE.FALLBACK}>
						{GLOBAL.IMAGE_UNAVAILABLE}
					</span>
				) : onOpen ? (
					<button
						type="button"
						className="block h-full w-full cursor-pointer border-0 bg-transparent p-0"
						aria-label={
							description
								? `View ${title}'s photo: ${description}`
								: `View ${title}'s photo`
						}
						onClick={onOpen}
						data-cy={IMAGE.BUTTON}>
						{image}
					</button>
				) : (
					image
				)}
			</div>
			{city && (
				<p
					className="m-0 flex items-center gap-1 text-[0.8125rem] text-text-muted"
					data-cy={IMAGE.CITY}>
					<svg
						aria-hidden="true"
						focusable="false"
						width="14"
						height="14"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
						className="flex-none">
						<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
						<circle
							cx="12"
							cy="10"
							r="3"
						/>
					</svg>
					<span className="min-w-0 truncate">{city}</span>
				</p>
			)}
		</li>
	)
}

BaseImage.propTypes = {
	title: PropTypes.string.isRequired,
	description: PropTypes.string,
	// The city's display name; a photo without one shows no caption
	city: PropTypes.string,
	url: PropTypes.string.isRequired,
	dimensions: PropTypes.shape({
		width: PropTypes.number.isRequired,
		height: PropTypes.number.isRequired,
	}),
	thumbnails: PropTypes.arrayOf(
		PropTypes.shape({
			width: PropTypes.number.isRequired,
			url: PropTypes.string.isRequired,
		}),
	),
	// The tile's rendered width, so the browser picks the smallest thumbnail that fills it
	sizes: PropTypes.string,
	// Without it the tile is a plain image, for a preview with nothing to enlarge
	onOpen: PropTypes.func,
}

export default BaseImage
