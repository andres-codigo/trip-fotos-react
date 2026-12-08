import { useCallback, useMemo, useState } from 'react'

import { TRIP_TAG_FIELDS, TRIP_TAG_OPTIONS } from '@/constants/travellers'

import { formatCity, getCityId } from '@/utils/formatCity'
import { getTripTagValues } from '@/utils/tripTags'

const TAG_FIELDS = Object.values(TRIP_TAG_FIELDS)
const NO_TAGS = Object.fromEntries(TAG_FIELDS.map((field) => [field, []]))
// The cities count as one more group beside the tag fields
const CITY_GROUP = 'cities'
const GROUPS = [CITY_GROUP, ...TAG_FIELDS]

const idsOf = (values, field) => [values[field]].flat().filter(Boolean)

const matchesGroup = (values, picks, group) =>
	picks[group].length === 0 ||
	values[group].some((id) => picks[group].includes(id))

// Tick to narrow: nothing ticked shows every trip; a trip must match every group ticked in (cities count as one) and any tick within it
const useCityFilter = (travellers = []) => {
	const [tickedIds, setTickedIds] = useState([])
	const [tickedTags, setTickedTags] = useState(NO_TAGS)
	const list = useMemo(
		() => (Array.isArray(travellers) ? travellers : []),
		[travellers],
	)
	// Each trip's ids per group, so the counts and the filter read one shape
	const valuesByTrip = useMemo(
		() =>
			list.map((traveller) => {
				const tags = getTripTagValues(traveller)
				return {
					[CITY_GROUP]: [
						...new Set(
							(traveller?.cities ?? [])
								.map(getCityId)
								.filter(Boolean),
						),
					],
					...Object.fromEntries(
						TAG_FIELDS.map((field) => [field, idsOf(tags, field)]),
					),
				}
			}),
		[list],
	)

	// Only tags at least one trip uses, most used overall first, so a chip never moves as the picks change
	const usedTags = useMemo(
		() =>
			Object.fromEntries(
				TAG_FIELDS.map((field) => [
					field,
					TRIP_TAG_OPTIONS[field]
						.map((option) => ({
							option,
							total: valuesByTrip.filter((values) =>
								values[field].includes(option.id),
							).length,
						}))
						.filter(({ total }) => total > 0)
						.sort((a, b) => b.total - a.total)
						.map(({ option }) => option),
				]),
			),
		[valuesByTrip],
	)

	const cities = useMemo(() => {
		const byId = new Map()

		list.forEach((traveller) => {
			;(traveller?.cities ?? []).forEach((city) => {
				const id = getCityId(city)
				if (id && !byId.has(id)) {
					byId.set(id, { id, label: formatCity(city) })
				}
			})
		})

		return [...byId.values()].sort((a, b) =>
			a.label.localeCompare(b.label, 'en-GB'),
		)
	}, [list])

	// A Refresh can drop a city's last traveller; its tick goes with it, so a filter never hides everyone
	const selectedIds = useMemo(
		() => tickedIds.filter((id) => cities.some((city) => city.id === id)),
		[tickedIds, cities],
	)

	const selectedTags = useMemo(
		() =>
			Object.fromEntries(
				TAG_FIELDS.map((field) => [
					field,
					tickedTags[field].filter((id) =>
						usedTags[field].some((option) => option.id === id),
					),
				]),
			),
		[tickedTags, usedTags],
	)
	const selectedTagCount = TAG_FIELDS.reduce(
		(count, field) => count + selectedTags[field].length,
		0,
	)

	const picks = useMemo(
		() => ({ [CITY_GROUP]: selectedIds, ...selectedTags }),
		[selectedIds, selectedTags],
	)

	// Each option counts the trips it would give with the other groups' picks only, as a pick within a group widens it
	const countsByGroup = useMemo(
		() =>
			Object.fromEntries(
				GROUPS.map((group) => {
					const counts = new Map()
					valuesByTrip.forEach((values) => {
						const others = GROUPS.every(
							(other) =>
								other === group ||
								matchesGroup(values, picks, other),
						)
						if (!others) return
						values[group].forEach((id) =>
							counts.set(id, (counts.get(id) ?? 0) + 1),
						)
					})
					return [group, counts]
				}),
			),
		[valuesByTrip, picks],
	)

	const options = useMemo(
		() =>
			cities.map((city) => ({
				...city,
				count: countsByGroup[CITY_GROUP].get(city.id) ?? 0,
			})),
		[cities, countsByGroup],
	)

	const tagOptions = useMemo(
		() =>
			Object.fromEntries(
				TAG_FIELDS.map((field) => [
					field,
					usedTags[field].map((option) => ({
						...option,
						count: countsByGroup[field].get(option.id) ?? 0,
					})),
				]),
			),
		[usedTags, countsByGroup],
	)

	const toggle = (previous, id, isSelected) => {
		if (!isSelected) return previous.filter((item) => item !== id)
		return previous.includes(id) ? previous : [...previous, id]
	}

	const toggleCity = useCallback((id, isSelected) => {
		setTickedIds((previous) => toggle(previous, id, isSelected))
	}, [])

	const toggleTag = useCallback((field, id, isSelected) => {
		setTickedTags((previous) => ({
			...previous,
			[field]: toggle(previous[field], id, isSelected),
		}))
	}, [])

	const showAll = useCallback(() => {
		setTickedIds([])
		setTickedTags(NO_TAGS)
	}, [])

	const isFiltered = selectedIds.length > 0 || selectedTagCount > 0

	const filteredTravellers = useMemo(() => {
		if (!isFiltered) return list

		return list.filter((_, index) =>
			GROUPS.every((group) =>
				matchesGroup(valuesByTrip[index], picks, group),
			),
		)
	}, [list, valuesByTrip, picks, isFiltered])

	return {
		options,
		selectedIds,
		tagOptions,
		selectedTags,
		selectedTagCount,
		isFiltered,
		toggleCity,
		toggleTag,
		showAll,
		filteredTravellers,
	}
}

export default useCityFilter
