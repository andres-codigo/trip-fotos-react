import {
	HOME_COUNTRY_CODES,
	LANGUAGE_CODES,
	TRAVELLER_PROFILE_CONFIG,
	TRAVELLER_PROFILE_FIELDS,
} from '@/constants/travellers'

const { HOME_COUNTRY, LANGUAGES } = TRAVELLER_PROFILE_FIELDS

const countryNames = new Intl.DisplayNames(['en-GB'], { type: 'region' })
const languageNames = new Intl.DisplayNames(['en-GB'], { type: 'language' })

export const countryName = (code) => countryNames.of(code)
export const languageName = (code) => languageNames.of(code)

const byLabel = (a, b) => a.label.localeCompare(b.label, 'en-GB')

export const COUNTRY_OPTIONS = HOME_COUNTRY_CODES.map((code) => ({
	id: code,
	label: countryName(code),
})).sort(byLabel)

export const LANGUAGE_OPTIONS = LANGUAGE_CODES.map((code) => ({
	id: code,
	label: languageName(code),
})).sort(byLabel)

// Accents and case are ignored, so "aland" finds Åland Islands
const fold = (text) =>
	text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('en-GB')

// Names starting with the query come first, then names with a word starting with it
export const searchOptions = (options, query, excludedIds = []) => {
	const needle = fold(query.trim())
	if (!needle) return []
	const open = options.filter(({ id }) => !excludedIds.includes(id))
	const starts = open.filter(({ label }) => fold(label).startsWith(needle))
	const words = open.filter(
		({ label }) =>
			!fold(label).startsWith(needle) &&
			fold(label)
				.split(/[\s\-(&]+/)
				.some((word) => word.startsWith(needle)),
	)
	return [...starts, ...words]
}

// The database returns a list as an object, and a code the app no longer offers is dropped rather than shown raw
export const getProfileValues = (traveller = {}) => ({
	[HOME_COUNTRY]: HOME_COUNTRY_CODES.includes(traveller?.[HOME_COUNTRY])
		? traveller[HOME_COUNTRY]
		: null,
	[LANGUAGES]: Object.values(traveller?.[LANGUAGES] ?? {}).filter((code) =>
		LANGUAGE_CODES.includes(code),
	),
})

// Stored as null when unset, so an update removes what the traveller cleared
export const toStoredProfile = (data) => {
	const values = getProfileValues(data)
	return {
		[HOME_COUNTRY]: values[HOME_COUNTRY],
		[LANGUAGES]: values[LANGUAGES].length ? values[LANGUAGES] : null,
	}
}

// "From Spain · Speaks Spanish, English", either half alone, or empty
export const formatProfileLine = (traveller) => {
	const values = getProfileValues(traveller)
	return [
		values[HOME_COUNTRY] &&
			TRAVELLER_PROFILE_CONFIG.FROM(countryName(values[HOME_COUNTRY])),
		values[LANGUAGES].length > 0 &&
			TRAVELLER_PROFILE_CONFIG.SPEAKS(
				values[LANGUAGES].map(languageName),
			),
	]
		.filter(Boolean)
		.join(TRAVELLER_PROFILE_CONFIG.SEPARATOR)
}
