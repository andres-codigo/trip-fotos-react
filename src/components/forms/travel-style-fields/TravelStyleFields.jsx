import { useState } from 'react'

import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { TRAVEL_STYLE_GROUP } from '@/constants/test'
import {
	TRAVEL_STYLE_CONFIG,
	TRAVEL_STYLE_FIELDS,
	TRAVEL_STYLE_OPTIONS,
} from '@/constants/travellers'

import BaseButton from '@/components/ui/button/BaseButton'
import ChoiceChip from '@/components/ui/choice-chip/ChoiceChip'
import { helpTextClasses } from '@/components/ui/form/fieldClasses'

const { WHO_WITH, TRIP_KINDS, BUDGET } = TRAVEL_STYLE_FIELDS

const ChoiceGroup = ({ field, idPrefix, selectedIds, onPick, disabled }) => {
	const isMulti = field === TRIP_KINDS

	return (
		<fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
			<legend className="p-0 font-medium">
				{TRAVEL_STYLE_CONFIG.LEGENDS[field]}{' '}
				<small className="text-sm font-normal text-text-muted">
					{isMulti
						? TRAVEL_STYLE_CONFIG.PICK_ANY
						: TRAVEL_STYLE_CONFIG.PICK_ONE}
				</small>
			</legend>
			<div className="flex flex-wrap gap-2">
				{TRAVEL_STYLE_OPTIONS[field].map(({ id, label }) => (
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
	field: PropTypes.oneOf(Object.values(TRAVEL_STYLE_FIELDS)).isRequired,
	idPrefix: PropTypes.string.isRequired,
	selectedIds: PropTypes.arrayOf(PropTypes.string).isRequired,
	onPick: PropTypes.func.isRequired,
	disabled: PropTypes.bool,
}

const TravelStyleFields = ({
	value,
	onChange,
	disabled = false,
	idPrefix = 'travel-style',
	className,
}) => {
	// Open at first render for a trip saved with a budget, so its pick is in view
	const [isMoreOpen, setIsMoreOpen] = useState(Boolean(value[BUDGET]))

	const helpId = `${idPrefix}-help`
	const moreId = `${idPrefix}-more`

	const pickOne = (field) => (id, checked) =>
		onChange(field, checked ? id : null)

	const toggleKind = (id, checked) =>
		onChange(
			TRIP_KINDS,
			TRAVEL_STYLE_OPTIONS[TRIP_KINDS].map((option) => option.id).filter(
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
			data-cy={TRAVEL_STYLE_GROUP.ROOT}>
			{/* "(optional)" leads the help, as beside the legend it wraps at phone widths and the border runs through it */}
			<legend className="-ml-1.5 px-1.5 text-[1.0625rem] font-bold">
				{TRAVEL_STYLE_CONFIG.GROUP_LEGEND}
			</legend>
			<p
				id={helpId}
				className={cn(helpTextClasses, 'mb-0')}>
				<span className="block">{TRAVEL_STYLE_CONFIG.OPTIONAL}</span>{' '}
				{TRAVEL_STYLE_CONFIG.GROUP_HELP}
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
			<BaseButton
				type="button"
				modeType="outline"
				className="self-start"
				aria-expanded={isMoreOpen}
				aria-controls={moreId}
				isDisabled={disabled}
				onClick={() => setIsMoreOpen((open) => !open)}>
				{isMoreOpen
					? TRAVEL_STYLE_CONFIG.FEWER_DETAILS
					: TRAVEL_STYLE_CONFIG.MORE_DETAILS}
			</BaseButton>
			<div
				id={moreId}
				hidden={!isMoreOpen}>
				<ChoiceGroup
					field={BUDGET}
					selectedIds={value[BUDGET] ? [value[BUDGET]] : []}
					onPick={pickOne(BUDGET)}
					{...groupProps}
				/>
			</div>
		</fieldset>
	)
}

TravelStyleFields.propTypes = {
	value: PropTypes.shape({
		[WHO_WITH]: PropTypes.string,
		[TRIP_KINDS]: PropTypes.arrayOf(PropTypes.string).isRequired,
		[BUDGET]: PropTypes.string,
	}).isRequired,
	onChange: PropTypes.func.isRequired,
	disabled: PropTypes.bool,
	idPrefix: PropTypes.string,
	className: PropTypes.string,
}

export default TravelStyleFields
