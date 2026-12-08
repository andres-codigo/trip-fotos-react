import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'

const TickIcon = () => (
	<svg
		aria-hidden="true"
		width="11"
		height="11"
		viewBox="0 0 12 12">
		<path
			d="M2.5 6.2 5 8.6l4.5-5"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
)

const ChoiceChip = ({
	id,
	type = 'checkbox',
	name,
	label,
	checked = false,
	onChange,
	count,
	countLabel,
	disabled = false,
	className,
	'data-cy': dataCy,
	inputDataCy,
}) => {
	const isClearable = type === 'radio' && checked

	// A checked radio fires no change event, so a second click clears the pick
	const handleClick = () => {
		if (isClearable) {
			onChange(false)
		}
	}

	// Chromium sends no click for Space on a checked radio; cancelling the key stops browsers that do from re-picking it
	const handleKeyDown = (event) => {
		if (isClearable && event.key === ' ') {
			event.preventDefault()
			onChange(false)
		}
	}

	return (
		// The selected look keys off the input's state, so a caller's background (bg-bg in the sheet) never hides it
		<label
			htmlFor={id}
			className={cn(
				'relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border border-border-strong bg-surface pr-3.5 pl-3 select-none hover:bg-surface-accent has-[:checked]:border-accent-text has-[:checked]:bg-surface-accent has-[:disabled]:cursor-default has-[:disabled]:opacity-60 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus has-[:focus-visible]:outline-solid',
				className,
			)}
			data-cy={dataCy}>
			<input
				type={type}
				id={id}
				name={name}
				className="sr-only"
				checked={checked}
				disabled={disabled}
				onClick={handleClick}
				onKeyDown={handleKeyDown}
				onChange={(event) => onChange(event.target.checked)}
				data-cy={inputDataCy}
			/>
			<span
				aria-hidden="true"
				className={cn(
					'inline-grid size-4.5 shrink-0 place-items-center rounded-full border-[1.5px] border-border-strong text-on-accent',
					checked && 'border-accent bg-accent',
				)}>
				{checked && <TickIcon />}
			</span>
			{label}
			{/* With a countLabel, screen readers hear it ("Prague, 0 travellers") in place of the bare "· 0"; the space inside the hidden span keeps the text "Prague · 0" without adding to the name */}
			{count !== undefined && !countLabel && (
				<>
					{' '}
					<span className="text-text-muted">· {count}</span>
				</>
			)}
			{count !== undefined && countLabel && (
				<>
					<span
						className="text-text-muted"
						aria-hidden="true">
						{' '}
						· {count}
					</span>
					<span className="sr-only">, {countLabel}</span>
				</>
			)}
		</label>
	)
}

ChoiceChip.propTypes = {
	id: PropTypes.string.isRequired,
	type: PropTypes.oneOf(['checkbox', 'radio']),
	name: PropTypes.string,
	label: PropTypes.string.isRequired,
	checked: PropTypes.bool,
	onChange: PropTypes.func.isRequired,
	count: PropTypes.number,
	countLabel: PropTypes.string,
	disabled: PropTypes.bool,
	className: PropTypes.string,
	'data-cy': PropTypes.string,
	inputDataCy: PropTypes.string,
}

export default ChoiceChip
