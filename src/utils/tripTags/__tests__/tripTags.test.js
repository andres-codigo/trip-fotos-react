import { describe, it, expect } from 'vitest'

import {
	getTripTagValues,
	getTripTags,
	toStoredTripTags,
} from '@/utils/tripTags'
import { TRIP_TAGS } from '@/constants/travellers'

const FULL = {
	whoWith: TRIP_TAGS.COUPLE.id,
	tripKinds: [TRIP_TAGS.ROAD_TRIP.id, TRIP_TAGS.HIKING.id],
	budget: TRIP_TAGS.MID_RANGE.id,
}

describe('tripTags', () => {
	it.each([
		['every tag', FULL, FULL],
		[
			'a list the database returned as an object',
			{ tripKinds: { 0: TRIP_TAGS.HIKING.id, 2: TRIP_TAGS.CULTURE.id } },
			{
				whoWith: null,
				tripKinds: [TRIP_TAGS.HIKING.id, TRIP_TAGS.CULTURE.id],
				budget: null,
			},
		],
		[
			'ids the app does not offer',
			{
				whoWith: 'pets',
				tripKinds: [TRIP_TAGS.HIKING.id, 'skiing'],
				budget: '£££',
			},
			{ whoWith: null, tripKinds: [TRIP_TAGS.HIKING.id], budget: null },
		],
		['no tags', undefined, { whoWith: null, tripKinds: [], budget: null }],
	])('reads %s', (_, trip, expected) => {
		expect(getTripTagValues(trip)).toEqual(expected)
	})

	it('lists every tag, Who with first and Budget last', () => {
		expect(getTripTags(FULL).map(({ label }) => label)).toEqual([
			TRIP_TAGS.COUPLE.label,
			TRIP_TAGS.ROAD_TRIP.label,
			TRIP_TAGS.HIKING.label,
			TRIP_TAGS.MID_RANGE.label,
		])
	})

	it.each([
		[
			'Who with and the first Trip kind',
			FULL,
			[TRIP_TAGS.COUPLE.label, TRIP_TAGS.ROAD_TRIP.label],
		],
		[
			'a Trip kind alone',
			{ tripKinds: [TRIP_TAGS.HIKING.id] },
			[TRIP_TAGS.HIKING.label],
		],
		['never Budget', { budget: TRIP_TAGS.COMFORT.id }, []],
	])('gives a card %s', (_, trip, expected) => {
		expect(
			getTripTags(trip, { forCard: true }).map(({ label }) => label),
		).toEqual(expected)
	})

	it('stores an unset tag as null, so an update removes it', () => {
		expect(toStoredTripTags({ tripKinds: [] })).toEqual({
			whoWith: null,
			tripKinds: null,
			budget: null,
		})
		expect(toStoredTripTags(FULL)).toEqual(FULL)
	})
})
