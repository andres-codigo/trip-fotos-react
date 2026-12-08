import { useCallback, useMemo, useState } from 'react'

import {
	TRAVEL_STYLE_FIELDS,
	TRAVEL_STYLE_OPTIONS,
} from '@/constants/travellers'

import { formatCity, getCityId } from '@/utils/formatCity'
import { getTravelStyle } from '@/utils/travelStyle'

const STYLE_FIELDS = Object.values(TRAVEL_STYLE_FIELDS)
const NO_STYLES = Object.fromEntries(STYLE_FIELDS.map((field) => [field, []]))

const idsOf = (style, field) => [style[field]].flat().filter(Boolean)

// Tick to narrow: nothing ticked shows every trip; a trip must match every group ticked in (cities count as one) and any tick within it
const useCityFilter = (travellers = []) => {
	const [tickedIds, setTickedIds] = useState([])
	const [tickedStyles, setTickedStyles] = useState(NO_STYLES)
	const list = useMemo(
		() => (Array.isArray(travellers) ? travellers : []),
		[travellers],
	)
	const styles = useMemo(
		() => list.map((traveller) => getTravelStyle(traveller)),
		[list],
	)

	// Only tags at least one trip uses, most used first, each with its trip count
	const styleOptions = useMemo(
		() =>
			Object.fromEntries(
				STYLE_FIELDS.map((field) => [
					field,
					TRAVEL_STYLE_OPTIONS[field]
						.map((option) => ({
							...option,
							count: styles.filter((style) =>
								idsOf(style, field).includes(option.id),
							).length,
						}))
						.filter(({ count }) => count > 0)
						.sort((a, b) => b.count - a.count),
				]),
			),
		[styles],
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

	const selectedStyles = useMemo(
		() =>
			Object.fromEntries(
				STYLE_FIELDS.map((field) => [
					field,
					tickedStyles[field].filter((id) =>
						styleOptions[field].some((option) => option.id === id),
					),
				]),
			),
		[tickedStyles, styleOptions],
	)
	const selectedStyleCount = STYLE_FIELDS.reduce(
		(count, field) => count + selectedStyles[field].length,
		0,
	)

	const toggle = (previous, id, isSelected) => {
		if (!isSelected) return previous.filter((item) => item !== id)
		return previous.includes(id) ? previous : [...previous, id]
	}

	const toggleCity = useCallback((id, isSelected) => {
		setTickedIds((previous) => toggle(previous, id, isSelected))
	}, [])

	const toggleStyle = useCallback((field, id, isSelected) => {
		setTickedStyles((previous) => ({
			...previous,
			[field]: toggle(previous[field], id, isSelected),
		}))
	}, [])

	const showAll = useCallback(() => {
		setTickedIds([])
		setTickedStyles(NO_STYLES)
	}, [])

	const filteredTravellers = useMemo(() => {
		if (selectedIds.length === 0 && selectedStyleCount === 0) return list

		return list.filter((traveller, index) => {
			const matchesCity =
				selectedIds.length === 0 ||
				(traveller?.cities ?? []).some((city) =>
					selectedIds.includes(getCityId(city)),
				)
			return (
				matchesCity &&
				STYLE_FIELDS.every(
					(field) =>
						selectedStyles[field].length === 0 ||
						idsOf(styles[index], field).some((id) =>
							selectedStyles[field].includes(id),
						),
				)
			)
		})
	}, [list, styles, selectedIds, selectedStyles, selectedStyleCount])

	return {
		options,
		selectedIds,
		styleOptions,
		selectedStyles,
		selectedStyleCount,
		isFiltered: selectedIds.length > 0 || selectedStyleCount > 0,
		toggleCity,
		toggleStyle,
		showAll,
		filteredTravellers,
	}
}

export default useCityFilter
