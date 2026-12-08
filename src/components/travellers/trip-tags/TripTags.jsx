import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { TRIP_TAGS_CONFIG } from '@/constants/travellers'

const TripTags = ({ tags, className, 'data-cy': dataCy }) => {
	if (tags.length === 0) {
		return null
	}

	return (
		<ul
			aria-label={TRIP_TAGS_CONFIG.TAGS_LABEL}
			className={cn('m-0 flex list-none flex-wrap gap-2 p-0', className)}
			data-cy={dataCy}>
			{tags.map(({ id, label }) => (
				<li
					key={id}
					className="inline-flex items-center rounded-pill border border-border-strong px-[0.6875rem] py-[0.1875rem] text-[0.8125rem] leading-[1.4] text-text">
					{label}
				</li>
			))}
		</ul>
	)
}

TripTags.propTypes = {
	tags: PropTypes.arrayOf(
		PropTypes.shape({
			id: PropTypes.string.isRequired,
			label: PropTypes.string.isRequired,
		}),
	).isRequired,
	className: PropTypes.string,
	'data-cy': PropTypes.string,
}

export default TripTags
