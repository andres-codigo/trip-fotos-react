import PropTypes from 'prop-types'

import ErrorMessage from '@/components/ui/error-message/ErrorMessage'

import { cn } from '@/utils/cn'

import {
	describedBy,
	fieldClasses,
	fieldErrorClasses,
	helpTextClasses,
	labelClasses,
	requiredMarkClasses,
} from '@/components/ui/form/fieldClasses'

const Select = ({
	id,
	label,
	value,
	onChange,
	onBlur,
	options,
	placeholder = '',
	isValid = true,
	message = '',
	disabled = false,
	required = false,
	showRequiredMark = false,
	helpText = '',
	className = '',
	'data-cy': dataCy,
	'data-cy-error': dataCyError,
	...rest
}) => (
	<div>
		{label && (
			<label
				htmlFor={id}
				className={labelClasses}>
				{label}{' '}
				{(showRequiredMark || required) && (
					<span
						aria-hidden="true"
						className={requiredMarkClasses}>
						*
					</span>
				)}
			</label>
		)}
		{helpText && (
			<p
				id={`${id}-help`}
				className={helpTextClasses}>
				{helpText}
			</p>
		)}
		{!isValid && message && (
			<ErrorMessage
				id={`${id}-error`}
				className={fieldErrorClasses}
				hasIcon
				data-cy-error={dataCyError}>
				{message}
			</ErrorMessage>
		)}
		{/* The native arrow is hidden so every browser shows the same chevron, which lets clicks through to the select */}
		<div className="relative">
			<select
				id={id}
				value={value}
				onChange={onChange}
				onBlur={onBlur}
				data-cy={dataCy}
				disabled={disabled}
				required={required}
				className={cn(
					fieldClasses,
					'min-h-11 cursor-pointer appearance-none pr-8 disabled:cursor-not-allowed disabled:opacity-60',
					className,
				)}
				aria-required={required}
				aria-invalid={!isValid}
				aria-describedby={describedBy(
					id,
					helpText,
					!isValid && message,
				)}
				{...rest}>
				{placeholder && <option value="">{placeholder}</option>}
				{options.map((option) => (
					<option
						key={option.value}
						value={option.value}>
						{option.label}
					</option>
				))}
			</select>
			<svg
				aria-hidden="true"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				className="pointer-events-none absolute top-1/2 right-2 size-[1.125rem] -translate-y-1/2 text-text-muted">
				<path d="m6 9 6 6 6-6" />
			</svg>
		</div>
	</div>
)

Select.propTypes = {
	id: PropTypes.string.isRequired,
	label: PropTypes.node,
	value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
	onChange: PropTypes.func.isRequired,
	onBlur: PropTypes.func,
	options: PropTypes.arrayOf(
		PropTypes.shape({
			value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
				.isRequired,
			label: PropTypes.string.isRequired,
		}),
	).isRequired,
	placeholder: PropTypes.string,
	isValid: PropTypes.bool,
	message: PropTypes.string,
	disabled: PropTypes.bool,
	required: PropTypes.bool,
	showRequiredMark: PropTypes.bool,
	helpText: PropTypes.string,
	className: PropTypes.string,
	'data-cy': PropTypes.string,
	'data-cy-error': PropTypes.string,
}

export default Select
