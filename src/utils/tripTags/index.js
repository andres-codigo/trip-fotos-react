import {
	TRIP_TAGS_CONFIG,
	TRIP_TAG_FIELDS,
	TRIP_TAG_OPTIONS,
} from '@/constants/travellers'

const { WHO_WITH, TRIP_KINDS, BUDGET } = TRIP_TAG_FIELDS

const optionOf = (field, id) =>
	TRIP_TAG_OPTIONS[field].find((option) => option.id === id) ?? null

// The database returns a list as an object, and an id the app no longer offers is dropped rather than shown raw
export const getTripTagValues = (trip = {}) => ({
	[WHO_WITH]: optionOf(WHO_WITH, trip?.[WHO_WITH])?.id ?? null,
	[TRIP_KINDS]: Object.values(trip?.[TRIP_KINDS] ?? {}).filter((id) =>
		optionOf(TRIP_KINDS, id),
	),
	[BUDGET]: optionOf(BUDGET, trip?.[BUDGET])?.id ?? null,
})

export const getTripTags = (trip, { forCard = false } = {}) => {
	const values = getTripTagValues(trip)
	const kinds = values[TRIP_KINDS].map((id) => optionOf(TRIP_KINDS, id))
	const whoWith = values[WHO_WITH] && optionOf(WHO_WITH, values[WHO_WITH])
	const budget = values[BUDGET] && optionOf(BUDGET, values[BUDGET])

	if (forCard) {
		return [whoWith, kinds[0]]
			.filter(Boolean)
			.slice(0, TRIP_TAGS_CONFIG.CARD_MAX_TAGS)
	}
	return [whoWith, ...kinds, budget].filter(Boolean)
}

// Stored as null when unset, so an update removes a tag the traveller cleared
export const toStoredTripTags = (data) => {
	const values = getTripTagValues(data)
	return {
		[WHO_WITH]: values[WHO_WITH],
		[TRIP_KINDS]: values[TRIP_KINDS].length ? values[TRIP_KINDS] : null,
		[BUDGET]: values[BUDGET],
	}
}
