import { useCallback, useMemo, useState } from 'react'

import { TRIP_TAG_FIELDS, TRIP_TAG_OPTIONS } from '@/constants/travellers'

import { formatCity, getCityId } from '@/utils/formatCity'
import { getTripTagValues } from '@/utils/tripTags'

const TAG_FIELDS = Object.values(TRIP_TAG_FIELDS)
const NO_TAGS = Object.fromEntries(TAG_FIELDS.map((field) => [field, []]))

const idsOf = (values, field) => [values[field]].flat().filter(Boolean)

// Tick to narrow: nothing ticked shows every trip; a trip must match every group ticked in (cities count as one) and any tick within it
const useCityFilter = (travellers = []) => {
	const [tickedIds, setTickedIds] = useState([])
	const [tickedTags, setTickedTags] = useState(NO_TAGS)
	const list = useMemo(
		() => (Array.isArray(travellers) ? travellers : []),
		[travellers],
	)
	const tagsByTrip = useMemo(
		() => list.map((traveller) => getTripTagValues(traveller)),
		[list],
	)

	// Only tags at least one trip uses, most used first, each with its trip count
	const tagOptions = useMemo(
		() =>
			Object.fromEntries(
				TAG_FIELDS.map((field) => [
					field,
					TRIP_TAG_OPTIONS[field]
						.map((option) => ({
							...option,
							count: tagsByTrip.filter((values) =>
								idsOf(values, field).includes(option.id),
							).length,
						}))
						.filter(({ count }) => count > 0)
						.sort((a, b) => b.count - a.count),
				]),
			),
		[tagsByTrip],
	)

	const options = useMemo(() => {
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
		() =>
			tickedIds.filter((id) =>
				options.some((option) => option.id === id),
			),
		[tickedIds, options],
	)

	const selectedTags = useMemo(
		() =>
			Object.fromEntries(
				TAG_FIELDS.map((field) => [
					field,
					tickedTags[field].filter((id) =>
						tagOptions[field].some((option) => option.id === id),
					),
				]),
			),
		[tickedTags, tagOptions],
	)
	const selectedTagCount = TAG_FIELDS.reduce(
		(count, field) => count + selectedTags[field].length,
		0,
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

	const filteredTravellers = useMemo(() => {
		if (selectedIds.length === 0 && selectedTagCount === 0) return list

		return list.filter((traveller, index) => {
			const matchesCity =
				selectedIds.length === 0 ||
				(traveller?.cities ?? []).some((city) =>
					selectedIds.includes(getCityId(city)),
				)
			return (
				matchesCity &&
				TAG_FIELDS.every(
					(field) =>
						selectedTags[field].length === 0 ||
						idsOf(tagsByTrip[index], field).some((id) =>
							selectedTags[field].includes(id),
						),
				)
			)
		})
	}, [list, tagsByTrip, selectedIds, selectedTags, selectedTagCount])

	return {
		options,
		selectedIds,
		tagOptions,
		selectedTags,
		selectedTagCount,
		isFiltered: selectedIds.length > 0 || selectedTagCount > 0,
		toggleCity,
		toggleTag,
		showAll,
		filteredTravellers,
	}
}

export default useCityFilter
