import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { FILTER_SKELETON } from '@/constants/test'

const BLOCK = 'block animate-skeleton rounded-lg bg-skeleton'
const PILL = cn(BLOCK, 'h-11 rounded-pill')
const TAG_PILL_WIDTHS = ['w-28', 'w-30', 'w-26']

// TravellerFilter's two forms at their own sizes: the row of pills from 769px, the sheet trigger bar at 768px and below. Logged out, the cards carry no tags, so only the City pill shows; a tag pill the loaded list lacks only shortens the row sideways
const FilterSkeleton = ({ isPublic = false }) => (
	<div
		aria-hidden="true"
		data-cy={FILTER_SKELETON.ROOT}>
		<div
			className="my-4 mobile:hidden"
			data-cy={FILTER_SKELETON.INLINE}>
			<div className="flex flex-wrap items-center gap-2">
				<span
					className={cn(PILL, 'w-22')}
					data-cy={FILTER_SKELETON.PILL}
				/>
				{!isPublic && (
					<div
						className="flex items-center gap-2"
						data-cy={FILTER_SKELETON.TAGS}>
						<span className="mx-1 h-7 w-px bg-border" />
						{TAG_PILL_WIDTHS.map((width) => (
							<span
								key={width}
								className={cn(PILL, width)}
								data-cy={FILTER_SKELETON.PILL}
							/>
						))}
					</div>
				)}
			</div>
			<span className="mt-2 flex h-5 items-center">
				<span className={cn(BLOCK, 'h-3 w-40')} />
			</span>
		</div>
		<span
			className={cn(
				BLOCK,
				'my-4 hidden h-11 w-full rounded-md mobile:block',
			)}
			data-cy={FILTER_SKELETON.TRIGGER}
		/>
	</div>
)

FilterSkeleton.propTypes = {
	isPublic: PropTypes.bool,
}

export default FilterSkeleton
