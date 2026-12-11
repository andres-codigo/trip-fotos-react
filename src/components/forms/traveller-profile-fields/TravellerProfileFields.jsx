import { useEffect, useRef, useState } from 'react'

import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import {
	COUNTRY_OPTIONS,
	LANGUAGE_OPTIONS,
	countryName,
	languageName,
	searchOptions,
} from '@/utils/travellerProfile'
import { TRAVELLER_PROFILE_GROUP } from '@/constants/test'
import {
	TRAVELLER_PROFILE_CONFIG,
	TRAVELLER_PROFILE_FIELDS,
} from '@/constants/travellers'

import Combobox from '@/components/ui/form/combobox/Combobox'
import RemovablePill from '@/components/ui/removable-pill/RemovablePill'
import { labelClasses } from '@/components/ui/form/fieldClasses'

const { HOME_COUNTRY, LANGUAGES } = TRAVELLER_PROFILE_FIELDS

const statusFor = (query, count, noneMessage, foundMessage) => {
	if (!query.trim()) return ''
	return count ? foundMessage(count) : noneMessage
}

const pillListClasses = 'm-0 flex list-none flex-wrap gap-2 p-0'

const TravellerProfileFields = ({
	value,
	onChange,
	disabled = false,
	idPrefix = 'traveller-profile',
	className,
}) => {
	const [countryQuery, setCountryQuery] = useState('')
	const [languageQuery, setLanguageQuery] = useState('')
	// Picking or removing the country swaps the input and the pill, so focus follows to whichever replaced the other
	const countryFocusRef = useRef(false)

	const countryId = `${idPrefix}-home-country`
	const countryLabelId = `${countryId}-label`
	const countryRemoveId = `${countryId}-remove`
	const languagesId = `${idPrefix}-languages`

	const homeCountry = value[HOME_COUNTRY]
	const languages = value[LANGUAGES]

	const countryOptions = searchOptions(COUNTRY_OPTIONS, countryQuery)
	const languageOptions = searchOptions(
		LANGUAGE_OPTIONS,
		languageQuery,
		languages,
	)

	useEffect(() => {
		if (!countryFocusRef.current) return
		countryFocusRef.current = false
		document
			.getElementById(homeCountry ? countryRemoveId : countryId)
			?.focus()
	}, [homeCountry, countryId, countryRemoveId])

	const changeCountry = (code) => {
		countryFocusRef.current = true
		onChange(HOME_COUNTRY, code)
	}

	const removeLanguage = (code) => {
		onChange(
			LANGUAGES,
			languages.filter((language) => language !== code),
		)
		document.getElementById(languagesId)?.focus()
	}

	return (
		<div className={cn('flex flex-col gap-4', className)}>
			{homeCountry ? (
				<div>
					<p
						id={countryLabelId}
						className={labelClasses}>
						{TRAVELLER_PROFILE_CONFIG.HOME_COUNTRY_LABEL}
					</p>
					<ul
						className={pillListClasses}
						aria-labelledby={countryLabelId}>
						<RemovablePill
							id={countryRemoveId}
							name={countryName(homeCountry)}
							removeLabel={TRAVELLER_PROFILE_CONFIG.REMOVE_LABEL(
								countryName(homeCountry),
							)}
							onRemove={() => changeCountry(null)}
							disabled={disabled}
							data-cy={TRAVELLER_PROFILE_GROUP.COUNTRY_PILL}
							removeDataCy={TRAVELLER_PROFILE_GROUP.PILL_REMOVE}
						/>
					</ul>
				</div>
			) : (
				<Combobox
					id={countryId}
					label={TRAVELLER_PROFILE_CONFIG.HOME_COUNTRY_LABEL}
					placeholder={
						TRAVELLER_PROFILE_CONFIG.HOME_COUNTRY_PLACEHOLDER
					}
					value={countryQuery}
					onChange={setCountryQuery}
					options={countryOptions}
					onSelect={(option) => changeCountry(option.id)}
					statusMessage={statusFor(
						countryQuery,
						countryOptions.length,
						TRAVELLER_PROFILE_CONFIG.NO_COUNTRIES,
						TRAVELLER_PROFILE_CONFIG.COUNTRIES_FOUND,
					)}
					disabled={disabled}
				/>
			)}
			<div>
				<Combobox
					id={languagesId}
					label={TRAVELLER_PROFILE_CONFIG.LANGUAGES_LABEL}
					placeholder={TRAVELLER_PROFILE_CONFIG.LANGUAGES_PLACEHOLDER}
					value={languageQuery}
					onChange={setLanguageQuery}
					options={languageOptions}
					onSelect={(option) =>
						onChange(LANGUAGES, [...languages, option.id])
					}
					statusMessage={statusFor(
						languageQuery,
						languageOptions.length,
						TRAVELLER_PROFILE_CONFIG.NO_LANGUAGES,
						TRAVELLER_PROFILE_CONFIG.LANGUAGES_FOUND,
					)}
					disabled={disabled}
				/>
				{languages.length > 0 && (
					<ul
						className={cn(pillListClasses, 'mt-3')}
						aria-label={
							TRAVELLER_PROFILE_CONFIG.SELECTED_LANGUAGES_LABEL
						}>
						{languages.map((code) => (
							<RemovablePill
								key={code}
								name={languageName(code)}
								removeLabel={TRAVELLER_PROFILE_CONFIG.REMOVE_LABEL(
									languageName(code),
								)}
								onRemove={() => removeLanguage(code)}
								disabled={disabled}
								data-cy={TRAVELLER_PROFILE_GROUP.LANGUAGE_PILL}
								removeDataCy={
									TRAVELLER_PROFILE_GROUP.PILL_REMOVE
								}
							/>
						))}
					</ul>
				)}
			</div>
		</div>
	)
}

TravellerProfileFields.propTypes = {
	value: PropTypes.shape({
		[HOME_COUNTRY]: PropTypes.string,
		[LANGUAGES]: PropTypes.arrayOf(PropTypes.string).isRequired,
	}).isRequired,
	onChange: PropTypes.func.isRequired,
	disabled: PropTypes.bool,
	idPrefix: PropTypes.string,
	className: PropTypes.string,
}

export default TravellerProfileFields
