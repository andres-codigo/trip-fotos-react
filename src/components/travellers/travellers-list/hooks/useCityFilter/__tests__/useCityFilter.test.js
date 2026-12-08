import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'

import { MOCK_CITIES } from '@/constants/test'

import useCityFilter from '@/components/travellers/travellers-list/hooks/useCityFilter'

const { TOKYO, PRAGUE } = MOCK_CITIES

const TRAVELLERS = [
	{ id: 'a', cities: [TOKYO, PRAGUE] },
	{ id: 'b', cities: [PRAGUE] },
	{ id: 'c', cities: ['tokyo'] },
	{ id: 'd', cities: [] },
]

const ids = (travellers) => travellers.map(({ id }) => id)

describe('useCityFilter', () => {
	it('de-duplicates options and sorts them by label', () => {
		const { result } = renderHook(() =>
			useCityFilter([{ cities: [TOKYO, PRAGUE] }, { cities: [PRAGUE] }]),
		)

		expect(result.current.options).toEqual([
			{ id: PRAGUE.id, label: 'Prague, Czechia' },
			{ id: TOKYO.id, label: 'Tokyo, Japan' },
		])
	})

	it('labels legacy string ids via formatCity', () => {
		const { result } = renderHook(() =>
			useCityFilter([{ cities: ['tokyo', 'krakow'] }]),
		)

		expect(result.current.options).toEqual([
			{ id: 'krakow', label: 'Krakow' },
			{ id: 'tokyo', label: 'Tokyo, Japan' },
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

		act(() => result.current.toggleCity('tokyo', true))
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

		act(() => result.current.toggleCity('tokyo', true))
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
			result.current.toggleCity('tokyo', true)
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

		act(() => result.current.toggleCity('tokyo', true))
		expect(ids(result.current.filteredTravellers)).toEqual(['c'])

		const withoutC = TRAVELLERS.filter(({ id }) => id !== 'c')
		rerender({ travellers: withoutC })

		expect(result.current.selectedIds).toEqual([])
		expect(result.current.isFiltered).toBe(false)
		expect(result.current.filteredTravellers).toEqual(withoutC)
	})

	describe('trip tags', () => {
		const STYLED = [
			{
				id: 'a',
				cities: [PRAGUE],
				whoWith: 'couple',
				tripKinds: ['road-trip', 'nature'],
				budget: 'mid-range',
			},
			{
				id: 'b',
				cities: [TOKYO],
				whoWith: 'couple',
				tripKinds: { 0: 'nature' },
			},
			{
				id: 'c',
				cities: [PRAGUE],
				whoWith: 'solo',
				tripKinds: ['hiking'],
				budget: 'retired-key',
			},
			{ id: 'd', cities: [TOKYO] },
		]

		it('lists only tags a trip uses, most used first, each with its trip count', () => {
			const { result } = renderHook(() => useCityFilter(STYLED))

			expect(result.current.styleOptions).toEqual({
				whoWith: [
					{ id: 'couple', label: 'Couple', count: 2 },
					{ id: 'solo', label: 'Solo', count: 1 },
				],
				tripKinds: [
					{ id: 'nature', label: 'Nature', count: 2 },
					{ id: 'road-trip', label: 'Road trip', count: 1 },
					{ id: 'hiking', label: 'Hiking', count: 1 },
				],
				budget: [{ id: 'mid-range', label: 'Mid-range', count: 1 }],
			})
		})

		it('offers no tags when no trip has any', () => {
			const { result } = renderHook(() => useCityFilter(TRAVELLERS))

			expect(result.current.styleOptions).toEqual({
				whoWith: [],
				tripKinds: [],
				budget: [],
			})
		})

		it.each([
			[
				'any tick within a group',
				[
					['tripKinds', 'road-trip'],
					['tripKinds', 'hiking'],
				],
				[],
				['a', 'c'],
			],
			[
				'every group ticked in',
				[
					['whoWith', 'couple'],
					['tripKinds', 'nature'],
				],
				[],
				['a', 'b'],
			],
			[
				'the cities as one more group',
				[['whoWith', 'couple']],
				[PRAGUE.id],
				['a'],
			],
			['a budget', [['budget', 'mid-range']], [], ['a']],
		])('narrows to trips matching %s', (_, styles, cities, expected) => {
			const { result } = renderHook(() => useCityFilter(STYLED))

			act(() => {
				styles.forEach(([field, id]) =>
					result.current.toggleStyle(field, id, true),
				)
				cities.forEach((id) => result.current.toggleCity(id, true))
			})

			expect(ids(result.current.filteredTravellers)).toEqual(expected)
			expect(result.current.isFiltered).toBe(true)
			expect(result.current.selectedStyleCount).toBe(styles.length)
		})

		it('widens again on untick, and Show all trips clears cities and styles', () => {
			const { result } = renderHook(() => useCityFilter(STYLED))

			act(() => {
				result.current.toggleStyle('whoWith', 'solo', true)
				result.current.toggleCity(PRAGUE.id, true)
			})
			expect(ids(result.current.filteredTravellers)).toEqual(['c'])

			act(() => result.current.toggleStyle('whoWith', 'solo', false))
			expect(ids(result.current.filteredTravellers)).toEqual(['a', 'c'])

			act(() => {
				result.current.toggleStyle('budget', 'mid-range', true)
				result.current.showAll()
			})
			expect(result.current.selectedIds).toEqual([])
			expect(result.current.selectedStyles).toEqual({
				whoWith: [],
				tripKinds: [],
				budget: [],
			})
			expect(result.current.filteredTravellers).toEqual(STYLED)
		})

		it('drops the tick of a tag whose last trip has gone', () => {
			const { result, rerender } = renderHook(
				({ travellers }) => useCityFilter(travellers),
				{ initialProps: { travellers: STYLED } },
			)

			act(() => result.current.toggleStyle('whoWith', 'solo', true))
			rerender({ travellers: STYLED.filter(({ id }) => id !== 'c') })

			expect(result.current.selectedStyleCount).toBe(0)
			expect(result.current.isFiltered).toBe(false)
		})
	})

	it.each([undefined, null])('handles %s travellers', (value) => {
		const { result } = renderHook(() => useCityFilter(value))

		expect(result.current.options).toEqual([])
		expect(result.current.filteredTravellers).toEqual([])
	})
})
