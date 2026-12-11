import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { TEST_IDS } from '@/constants/test'

const BaseCard = ({ id, ref, className, children }) => {
	const combinedClassName = cn(
		'mx-auto max-w-160 rounded-lg border border-border-card bg-surface p-4 shadow-card',
		className,
	)

	return (
		<div
			id={id}
			ref={ref}
			className={combinedClassName}
			data-cy={TEST_IDS.BASE_CARD}>
			{children}
		</div>
	)
}

BaseCard.propTypes = {
	id: PropTypes.string,
	ref: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
	className: PropTypes.string,
	children: PropTypes.node.isRequired,
}

export default BaseCard
