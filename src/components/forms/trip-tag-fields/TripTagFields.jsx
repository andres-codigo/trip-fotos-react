import { useState } from 'react'

import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { TRIP_TAGS_GROUP } from '@/constants/test'
import {
	TRIP_TAGS_CONFIG,
	TRIP_TAG_FIELDS,
	TRIP_TAG_OPTIONS,
} from '@/constants/travellers'

import BaseButton from '@/components/ui/button/BaseButton'
import ChoiceChip from '@/components/ui/choice-chip/ChoiceChip'
import { helpTextClasses } from '@/components/ui/form/fieldClasses'

const { WHO_WITH, TRIP_KINDS, BUDGET } = TRIP_TAG_FIELDS

const ChoiceGroup = ({ field, idPrefix, selectedIds, onPick, disabled }) => {
	const isMulti = field === TRIP_KINDS

	return (
		<fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
			<legend className="p-0 font-medium">
				{TRIP_TAGS_CONFIG.LEGENDS[field]}{' '}
				<small className="text-sm font-normal text-text-muted">
					{isMulti
						? TRIP_TAGS_CONFIG.PICK_ANY
						: TRIP_TAGS_CONFIG.PICK_ONE}
				</small>
			</legend>
			<div className="flex flex-wrap gap-2">
				{TRIP_TAG_OPTIONS[field].map(({ id, label }) => (
					<ChoiceChip
						key={id}
						id={`${idPrefix}-${field}-${id}`}
						type={isMulti ? 'checkbox' : 'radio'}
						name={isMulti ? undefined : `${idPrefix}-${field}`}
						label={label}
						checked={selectedIds.includes(id)}
						onChange={(checked) => onPick(id, checked)}
						disabled={disabled}
					/>
				))}
			</div>
		</fieldset>
	)
}

ChoiceGroup.propTypes = {
	field: PropTypes.oneOf(Object.values(TRIP_TAG_FIELDS)).isRequired,
	idPrefix: PropTypes.string.isRequired,
	selectedIds: PropTypes.arrayOf(PropTypes.string).isRequired,
	onPick: PropTypes.func.isRequired,
	disabled: PropTypes.bool,
}

const TripTagFields = ({
	value,
	onChange,
	disabled = false,
	idPrefix = 'trip-tags',
	moreFields = null,
	hasMoreValues = false,
	className,
}) => {
	// Open at first render for a trip saved with anything in the fold, so it is in view
	const [isMoreOpen, setIsMoreOpen] = useState(
		Boolean(value[BUDGET]) || hasMoreValues,
	)

	const helpId = `${idPrefix}-help`
	const moreId = `${idPrefix}-more`
	const toggleLabel = isMoreOpen
		? TRIP_TAGS_CONFIG.FEWER_DETAILS
		: TRIP_TAGS_CONFIG.MORE_DETAILS

	const pickOne = (field) => (id, checked) =>
		onChange(field, checked ? id : null)

	const toggleKind = (id, checked) =>
		onChange(
			TRIP_KINDS,
			TRIP_TAG_OPTIONS[TRIP_KINDS].map((option) => option.id).filter(
				(kind) =>
					kind === id ? checked : value[TRIP_KINDS].includes(kind),
			),
		)

	const groupProps = { idPrefix, disabled }

	return (
		<fieldset
			className={cn(
				'm-0 flex min-w-0 flex-col gap-4 rounded-lg border border-border-strong p-3.5',
				className,
			)}
			aria-describedby={helpId}
			data-cy={TRIP_TAGS_GROUP.ROOT}>
			<legend className="-ml-1.5 px-1.5 text-[1.0625rem] font-bold">
				{TRIP_TAGS_CONFIG.GROUP_LEGEND}
			</legend>
			<p
				id={helpId}
				className={cn(helpTextClasses, 'mb-0')}>
				{TRIP_TAGS_CONFIG.GROUP_HELP}
			</p>
			<ChoiceGroup
				field={WHO_WITH}
				selectedIds={value[WHO_WITH] ? [value[WHO_WITH]] : []}
				onPick={pickOne(WHO_WITH)}
				{...groupProps}
			/>
			<ChoiceGroup
				field={TRIP_KINDS}
				selectedIds={value[TRIP_KINDS]}
				onPick={toggleKind}
				{...groupProps}
			/>
			{/* A text disclosure under a divider, so it reads as opening a section rather than one more chip */}
			<div className="border-t border-border pt-1">
				<BaseButton
					type="button"
					modeType="text"
					className="min-h-11 gap-1.5 font-medium text-accent-text underline-offset-4 hover:underline"
					ariaLabel={toggleLabel}
					aria-expanded={isMoreOpen}
					aria-controls={moreId}
					isDisabled={disabled}
					onClick={() => setIsMoreOpen((open) => !open)}>
					{toggleLabel}
					<svg
						aria-hidden="true"
						width="16"
						height="16"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round">
						<path
							d={isMoreOpen ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'}
						/>
					</svg>
				</BaseButton>
			</div>
			<div
				id={moreId}
				hidden={!isMoreOpen}
				className={cn(isMoreOpen && 'flex flex-col gap-4')}>
				<ChoiceGroup
					field={BUDGET}
					selectedIds={value[BUDGET] ? [value[BUDGET]] : []}
					onPick={pickOne(BUDGET)}
					{...groupProps}
				/>
				{moreFields}
			</div>
		</fieldset>
	)
}

TripTagFields.propTypes = {
	value: PropTypes.shape({
		[WHO_WITH]: PropTypes.string,
		[TRIP_KINDS]: PropTypes.arrayOf(PropTypes.string).isRequired,
		[BUDGET]: PropTypes.string,
	}).isRequired,
	onChange: PropTypes.func.isRequired,
	disabled: PropTypes.bool,
	idPrefix: PropTypes.string,
	moreFields: PropTypes.node,
	hasMoreValues: PropTypes.bool,
	className: PropTypes.string,
}

export default TripTagFields
