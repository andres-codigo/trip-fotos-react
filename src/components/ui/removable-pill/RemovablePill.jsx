import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { REMOVABLE_PILL } from '@/constants/test'

const RemovablePill = ({
	id,
	name,
	removeLabel,
	onRemove,
	disabled = false,
	className,
	'data-cy': dataCy = REMOVABLE_PILL.ROOT,
	removeDataCy = REMOVABLE_PILL.REMOVE,
}) => (
	<li
		// Important: the global li reset is unlayered, so it beats utilities. The gap clears the focus ring drawn 5px outside the remove button
		className={cn(
			'inline-flex items-center gap-2 rounded-pill bg-surface-accent py-0! pr-0! pl-3! text-accent-text',
			className,
		)}
		data-cy={dataCy}>
		<span>{name}</span>
		<button
			id={id}
			type="button"
			className="size-11 cursor-pointer rounded-full border-0 bg-transparent text-[1.25rem] leading-none text-inherit hover:bg-surface"
			aria-label={removeLabel}
			onClick={onRemove}
			disabled={disabled}
			data-cy={removeDataCy}>
			<span aria-hidden="true">&times;</span>
		</button>
	</li>
)

RemovablePill.propTypes = {
	id: PropTypes.string,
	name: PropTypes.string.isRequired,
	removeLabel: PropTypes.string.isRequired,
	onRemove: PropTypes.func.isRequired,
	disabled: PropTypes.bool,
	className: PropTypes.string,
	'data-cy': PropTypes.string,
	removeDataCy: PropTypes.string,
}

export default RemovablePill
