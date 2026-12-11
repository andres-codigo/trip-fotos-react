import PropTypes from 'prop-types'

import { GLOBAL } from '@/constants/ui'

import SpinnerIcon from '@/components/ui/spinner/SpinnerIcon'
import { cn } from '@/utils/cn'
import { TEST_IDS } from '@/constants/test'

const { REFRESHING_HEIGHT, LABEL } = GLOBAL.PULL_TO_REFRESH

// Hidden from screen readers: the page announces the refresh in its own live region
const PullToRefreshIndicator = ({
	distance = 0,
	isPulling = false,
	isReady = false,
	isRefreshing = false,
	className,
}) => {
	const height = isRefreshing ? REFRESHING_HEIGHT : distance
	const isOpen = height > 0

	let label = LABEL.PULL
	if (isRefreshing) label = LABEL.REFRESHING
	else if (isReady) label = LABEL.READY

	return (
		<div
			aria-hidden="true"
			data-cy={TEST_IDS.PULL_TO_REFRESH_INDICATOR.ROOT}
			style={{ height: `${height}px` }}
			className={cn(
				'box-border flex items-center justify-center gap-2 overflow-hidden bg-surface-sunken text-[0.9375rem] text-text-muted',
				// Follows the finger while pulling; eases only when let go
				!isPulling &&
					'transition-[height] duration-200 ease-out motion-reduce:transition-none',
				isOpen && 'border-0 border-b border-solid border-border',
				isReady && !isRefreshing && 'text-accent-text',
				className,
			)}>
			{isRefreshing ? (
				<SpinnerIcon size="sm" />
			) : (
				<svg
					aria-hidden="true"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className={cn(
						'size-5 shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none',
						isReady && 'rotate-180',
					)}>
					<path d="M12 5v14M19 12l-7 7-7-7" />
				</svg>
			)}
			<span>{label}</span>
		</div>
	)
}

PullToRefreshIndicator.propTypes = {
	distance: PropTypes.number,
	isPulling: PropTypes.bool,
	isReady: PropTypes.bool,
	isRefreshing: PropTypes.bool,
	className: PropTypes.string,
}

export default PullToRefreshIndicator
