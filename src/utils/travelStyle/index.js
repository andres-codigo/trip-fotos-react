import {
	TRAVEL_STYLE_CONFIG,
	TRAVEL_STYLE_FIELDS,
	TRAVEL_STYLE_OPTIONS,
} from '@/constants/travellers'

const { WHO_WITH, TRIP_KINDS, BUDGET } = TRAVEL_STYLE_FIELDS

const optionOf = (field, id) =>
	TRAVEL_STYLE_OPTIONS[field].find((option) => option.id === id) ?? null

// The database returns a list as an object, and an id the app no longer offers is dropped rather than shown raw
export const getTravelStyle = (trip = {}) => ({
	[WHO_WITH]: optionOf(WHO_WITH, trip?.[WHO_WITH])?.id ?? null,
	[TRIP_KINDS]: Object.values(trip?.[TRIP_KINDS] ?? {}).filter((id) =>
		optionOf(TRIP_KINDS, id),
	),
	[BUDGET]: optionOf(BUDGET, trip?.[BUDGET])?.id ?? null,
})

export const getTravelStyleTags = (trip, { forCard = false } = {}) => {
	const style = getTravelStyle(trip)
	const kinds = style[TRIP_KINDS].map((id) => optionOf(TRIP_KINDS, id))
	const whoWith = style[WHO_WITH] && optionOf(WHO_WITH, style[WHO_WITH])
	const budget = style[BUDGET] && optionOf(BUDGET, style[BUDGET])

	if (forCard) {
		return [whoWith, kinds[0]]
			.filter(Boolean)
			.slice(0, TRAVEL_STYLE_CONFIG.CARD_MAX_TAGS)
	}
	return [whoWith, ...kinds, budget].filter(Boolean)
}

// Stored as null when unset, so an update removes a tag the traveller cleared
export const toStoredTravelStyle = (data) => {
	const style = getTravelStyle(data)
	return {
		[WHO_WITH]: style[WHO_WITH],
		[TRIP_KINDS]: style[TRIP_KINDS].length ? style[TRIP_KINDS] : null,
		[BUDGET]: style[BUDGET],
	}
}
