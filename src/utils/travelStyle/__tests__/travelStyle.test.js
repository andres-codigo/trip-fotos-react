import { describe, it, expect } from 'vitest'

import {
	getTravelStyle,
	getTravelStyleTags,
	toStoredTravelStyle,
} from '@/utils/travelStyle'

const FULL = {
	whoWith: 'couple',
	tripKinds: ['road-trip', 'hiking'],
	budget: 'mid-range',
}

describe('travelStyle', () => {
	it.each([
		['a full style', FULL, FULL],
		[
			'a list the database returned as an object',
			{ tripKinds: { 0: 'hiking', 2: 'culture' } },
			{ whoWith: null, tripKinds: ['hiking', 'culture'], budget: null },
		],
		[
			'ids the app does not offer',
			{ whoWith: 'pets', tripKinds: ['hiking', 'skiing'], budget: '£££' },
			{ whoWith: null, tripKinds: ['hiking'], budget: null },
		],
		['no style', undefined, { whoWith: null, tripKinds: [], budget: null }],
	])('reads %s', (_, trip, expected) => {
		expect(getTravelStyle(trip)).toEqual(expected)
	})

	it('lists every tag, Who with first and Budget last', () => {
		expect(getTravelStyleTags(FULL).map(({ label }) => label)).toEqual([
			'Couple',
			'Road trip',
			'Hiking',
			'Mid-range',
		])
	})

	it.each([
		['Who with and the first Trip kind', FULL, ['Couple', 'Road trip']],
		['a Trip kind alone', { tripKinds: ['hiking'] }, ['Hiking']],
		['never Budget', { budget: 'comfort' }, []],
	])('gives a card %s', (_, trip, expected) => {
		expect(
			getTravelStyleTags(trip, { forCard: true }).map(
				({ label }) => label,
			),
		).toEqual(expected)
	})

	it('stores an unset tag as null, so an update removes it', () => {
		expect(toStoredTravelStyle({ tripKinds: [] })).toEqual({
			whoWith: null,
			tripKinds: null,
			budget: null,
		})
		expect(toStoredTravelStyle(FULL)).toEqual(FULL)
	})
})
