import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'

import {
	MOCK_CITIES,
	MOCK_CITY_LABELS,
	MOCK_LEGACY_CITIES,
} from '@/constants/test'

import useCityFilter from '@/components/travellers/travellers-list/hooks/useCityFilter'
import { TRIP_TAGS } from '@/constants/travellers'

const { TOKYO, PRAGUE } = MOCK_CITIES

const TRAVELLERS = [
	{ id: 'a', cities: [TOKYO, PRAGUE] },
	{ id: 'b', cities: [PRAGUE] },
	{ id: 'c', cities: [MOCK_LEGACY_CITIES.TOKYO.id] },
	{ id: 'd', cities: [] },
]

const ids = (travellers) => travellers.map(({ id }) => id)

describe('useCityFilter', () => {
	it('de-duplicates options and sorts them by label, each with its traveller count', () => {
		const { result } = renderHook(() =>
			useCityFilter([
				{ cities: [TOKYO, PRAGUE] },
				{ cities: [PRAGUE, PRAGUE] },
			]),
		)

		expect(result.current.options).toEqual([
			{ id: PRAGUE.id, label: MOCK_CITY_LABELS.PRAGUE, count: 2 },
			{ id: TOKYO.id, label: MOCK_CITY_LABELS.TOKYO, count: 1 },
		])
	})

	it('labels legacy string ids via formatCity', () => {
		const { result } = renderHook(() =>
			useCityFilter([
				{ cities: [MOCK_LEGACY_CITIES.TOKYO.id, 'krakow'] },
			]),
		)

		expect(result.current.options).toEqual([
			{ id: 'krakow', label: 'Krakow', count: 1 },
			{ ...MOCK_LEGACY_CITIES.TOKYO, count: 1 },
		])
	})

	it('ignores falsy city ids', () => {
		const { result } = renderHook(() =>
			useCityFilter([{ cities: [{ city: 'Nowhere' }, null, ''] }]),
		)

		expect(result.current.options).toEqual([])
	})

	it('shows every traveller with nothing ticked', () => {
		const { result } = renderHook(() => useCityFilter(TRAVELLERS))

		expect(result.current.selectedIds).toEqual([])
		expect(result.current.isFiltered).toBe(false)
		expect(result.current.filteredTravellers).toEqual(TRAVELLERS)
	})

	it('narrows to travellers who visited a ticked city, and widens again on untick', () => {
		const { result } = renderHook(() => useCityFilter(TRAVELLERS))

		act(() => result.current.toggleCity(PRAGUE.id, true))
		expect(result.current.selectedIds).toEqual([PRAGUE.id])
		expect(result.current.isFiltered).toBe(true)
		expect(ids(result.current.filteredTravellers)).toEqual(['a', 'b'])

		act(() => result.current.toggleCity(MOCK_LEGACY_CITIES.TOKYO.id, true))
		expect(ids(result.current.filteredTravellers)).toEqual(['a', 'b', 'c'])

		act(() => result.current.toggleCity(PRAGUE.id, false))
		expect(ids(result.current.filteredTravellers)).toEqual(['c'])
	})

	it('does not add a ticked city twice', () => {
		const { result } = renderHook(() => useCityFilter(TRAVELLERS))

		act(() => result.current.toggleCity(PRAGUE.id, true))
		act(() => result.current.toggleCity(PRAGUE.id, true))

		expect(result.current.selectedIds).toEqual([PRAGUE.id])
	})

	it('hides travellers without cities only while narrowed', () => {
		const { result } = renderHook(() => useCityFilter(TRAVELLERS))

		act(() => result.current.toggleCity(MOCK_LEGACY_CITIES.TOKYO.id, true))
		expect(result.current.filteredTravellers).not.toContainEqual(
			TRAVELLERS[3],
		)

		act(() => result.current.showAll())
		expect(result.current.filteredTravellers).toContainEqual(TRAVELLERS[3])
	})

	it('shows all cities again after Show all trips', () => {
		const { result } = renderHook(() => useCityFilter(TRAVELLERS))

		act(() => {
			result.current.toggleCity(PRAGUE.id, true)
			result.current.toggleCity(MOCK_LEGACY_CITIES.TOKYO.id, true)
		})
		act(() => result.current.showAll())

		expect(result.current.selectedIds).toEqual([])
		expect(result.current.filteredTravellers).toEqual(TRAVELLERS)
	})

	it('drops the tick of a city whose last traveller has gone, so the list never empties', () => {
		const { result, rerender } = renderHook(
			({ travellers }) => useCityFilter(travellers),
			{ initialProps: { travellers: TRAVELLERS } },
		)

		act(() => result.current.toggleCity(MOCK_LEGACY_CITIES.TOKYO.id, true))
		expect(ids(result.current.filteredTravellers)).toEqual(['c'])

		const withoutC = TRAVELLERS.filter(({ id }) => id !== 'c')
		rerender({ travellers: withoutC })

		expect(result.current.selectedIds).toEqual([])
		expect(result.current.isFiltered).toBe(false)
		expect(result.current.filteredTravellers).toEqual(withoutC)
	})

	describe('trip tags', () => {
		const TAGGED = [
			{
				id: 'a',
				cities: [PRAGUE],
				whoWith: TRIP_TAGS.COUPLE.id,
				tripKinds: [TRIP_TAGS.ROAD_TRIP.id, TRIP_TAGS.NATURE.id],
				budget: TRIP_TAGS.MID_RANGE.id,
			},
			{
				id: 'b',
				cities: [TOKYO],
				whoWith: TRIP_TAGS.COUPLE.id,
				tripKinds: { 0: TRIP_TAGS.NATURE.id },
			},
			{
				id: 'c',
				cities: [PRAGUE],
				whoWith: TRIP_TAGS.SOLO.id,
				tripKinds: [TRIP_TAGS.HIKING.id],
				budget: 'retired-key',
			},
			{ id: 'd', cities: [TOKYO] },
		]

		it('lists only tags a trip uses, most used first, each with its trip count', () => {
			const { result } = renderHook(() => useCityFilter(TAGGED))

			expect(result.current.tagOptions).toEqual({
				whoWith: [
					{ ...TRIP_TAGS.COUPLE, count: 2 },
					{ ...TRIP_TAGS.SOLO, count: 1 },
				],
				tripKinds: [
					{ ...TRIP_TAGS.NATURE, count: 2 },
					{ ...TRIP_TAGS.ROAD_TRIP, count: 1 },
					{ ...TRIP_TAGS.HIKING, count: 1 },
				],
				budget: [{ ...TRIP_TAGS.MID_RANGE, count: 1 }],
			})
		})

		const countsOf = (options) =>
			Object.fromEntries(options.map(({ id, count }) => [id, count]))

		it('counts each option over the picks in the other groups only, keeping every chip in place', () => {
			const { result } = renderHook(() => useCityFilter(TAGGED))

			act(() =>
				result.current.toggleTag('whoWith', TRIP_TAGS.SOLO.id, true),
			)

			// Cities follow Solo; Couple keeps its count, as a pick within a group widens it
			expect(countsOf(result.current.options)).toEqual({
				[PRAGUE.id]: 1,
				[TOKYO.id]: 0,
			})
			expect(countsOf(result.current.tagOptions.whoWith)).toEqual({
				[TRIP_TAGS.COUPLE.id]: 2,
				[TRIP_TAGS.SOLO.id]: 1,
			})
			expect(
				result.current.tagOptions.tripKinds.map(({ id }) => id),
			).toEqual([
				TRIP_TAGS.NATURE.id,
				TRIP_TAGS.ROAD_TRIP.id,
				TRIP_TAGS.HIKING.id,
			])
			expect(countsOf(result.current.tagOptions.tripKinds)).toEqual({
				[TRIP_TAGS.NATURE.id]: 0,
				[TRIP_TAGS.ROAD_TRIP.id]: 0,
				[TRIP_TAGS.HIKING.id]: 1,
			})

			act(() => result.current.toggleCity(TOKYO.id, true))

			expect(countsOf(result.current.tagOptions.whoWith)).toEqual({
				[TRIP_TAGS.COUPLE.id]: 1,
				[TRIP_TAGS.SOLO.id]: 0,
			})
		})

		it('keeps a ticked option at 0 ticked, so it can be unticked', () => {
			const { result } = renderHook(() => useCityFilter(TAGGED))

			act(() => {
				result.current.toggleCity(TOKYO.id, true)
				result.current.toggleTag('whoWith', TRIP_TAGS.SOLO.id, true)
			})

			expect(result.current.selectedIds).toEqual([TOKYO.id])
			expect(countsOf(result.current.options)[TOKYO.id]).toBe(0)
			expect(result.current.selectedTags.whoWith).toEqual([
				TRIP_TAGS.SOLO.id,
			])
			expect(countsOf(result.current.tagOptions.whoWith)).toEqual({
				[TRIP_TAGS.COUPLE.id]: 1,
				[TRIP_TAGS.SOLO.id]: 0,
			})
			expect(result.current.filteredTravellers).toEqual([])
		})

		it('drops a city from the counts when a refresh takes its last traveller', () => {
			const { result, rerender } = renderHook(
				({ travellers }) => useCityFilter(travellers),
				{ initialProps: { travellers: TAGGED } },
			)

			act(() =>
				result.current.toggleTag('whoWith', TRIP_TAGS.COUPLE.id, true),
			)
			rerender({
				travellers: TAGGED.filter(({ id }) => !['b', 'd'].includes(id)),
			})

			expect(countsOf(result.current.options)).toEqual({ [PRAGUE.id]: 1 })
		})

		it('offers no tags when no trip has any', () => {
			const { result } = renderHook(() => useCityFilter(TRAVELLERS))

			expect(result.current.tagOptions).toEqual({
				whoWith: [],
				tripKinds: [],
				budget: [],
			})
		})

		it.each([
			[
				'any tick within a group',
				[
					['tripKinds', TRIP_TAGS.ROAD_TRIP.id],
					['tripKinds', TRIP_TAGS.HIKING.id],
				],
				[],
				['a', 'c'],
			],
			[
				'every group ticked in',
				[
					['whoWith', TRIP_TAGS.COUPLE.id],
					['tripKinds', TRIP_TAGS.NATURE.id],
				],
				[],
				['a', 'b'],
			],
			[
				'the cities as one more group',
				[['whoWith', TRIP_TAGS.COUPLE.id]],
				[PRAGUE.id],
				['a'],
			],
			['a budget', [['budget', TRIP_TAGS.MID_RANGE.id]], [], ['a']],
		])('narrows to trips matching %s', (_, tags, cities, expected) => {
			const { result } = renderHook(() => useCityFilter(TAGGED))

			act(() => {
				tags.forEach(([field, id]) =>
					result.current.toggleTag(field, id, true),
				)
				cities.forEach((id) => result.current.toggleCity(id, true))
			})

			expect(ids(result.current.filteredTravellers)).toEqual(expected)
			expect(result.current.isFiltered).toBe(true)
			expect(result.current.selectedTagCount).toBe(tags.length)
		})

		it('widens again on untick, and Show all trips clears cities and tags', () => {
			const { result } = renderHook(() => useCityFilter(TAGGED))

			act(() => {
				result.current.toggleTag('whoWith', TRIP_TAGS.SOLO.id, true)
				result.current.toggleCity(PRAGUE.id, true)
			})
			expect(ids(result.current.filteredTravellers)).toEqual(['c'])

			act(() =>
				result.current.toggleTag('whoWith', TRIP_TAGS.SOLO.id, false),
			)
			expect(ids(result.current.filteredTravellers)).toEqual(['a', 'c'])

			act(() => {
				result.current.toggleTag('budget', TRIP_TAGS.MID_RANGE.id, true)
				result.current.showAll()
			})
			expect(result.current.selectedIds).toEqual([])
			expect(result.current.selectedTags).toEqual({
				whoWith: [],
				tripKinds: [],
				budget: [],
			})
			expect(result.current.filteredTravellers).toEqual(TAGGED)
		})

		it('drops the tick of a tag whose last trip has gone', () => {
			const { result, rerender } = renderHook(
				({ travellers }) => useCityFilter(travellers),
				{ initialProps: { travellers: TAGGED } },
			)

			act(() =>
				result.current.toggleTag('whoWith', TRIP_TAGS.SOLO.id, true),
			)
			rerender({ travellers: TAGGED.filter(({ id }) => id !== 'c') })

			expect(result.current.selectedTagCount).toBe(0)
			expect(result.current.isFiltered).toBe(false)
		})
	})

	it.each([undefined, null])('handles %s travellers', (value) => {
		const { result } = renderHook(() => useCityFilter(value))

		expect(result.current.options).toEqual([])
		expect(result.current.filteredTravellers).toEqual([])
	})
})
