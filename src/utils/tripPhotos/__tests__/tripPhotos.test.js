import { describe, expect, it } from 'vitest'

import {
	MOCK_CITIES,
	MOCK_LEGACY_CITIES,
	MOCK_PHOTO_ALTS,
} from '@/constants/test'
import {
	applyOrder,
	dropIndexOf,
	moveItemTo,
	photoNameOf,
	thumbnailUrlsOf,
	toTripPhotos,
	resolveCityId,
	toPhotoCityNames,
	withoutExtension,
} from '@/utils/tripPhotos'

describe('toTripPhotos', () => {
	it('pairs each photo with its dimensions and thumbnails by position', () => {
		const thumbnails = [{ width: 320, url: 'a-320' }]

		expect(
			toTripPhotos({
				files: ['a', 'b'],
				fileDimensions: [{ width: 4, height: 3 }],
				fileThumbnails: [thumbnails],
				fileAlts: [null, MOCK_PHOTO_ALTS.PRAGUE_AT_DUSK],
				fileCities: [null, MOCK_LEGACY_CITIES.PRAGUE.id],
			}),
		).toEqual([
			{
				url: 'a',
				dimensions: { width: 4, height: 3 },
				thumbnails,
				alt: '',
				cityId: null,
			},
			{
				url: 'b',
				dimensions: null,
				thumbnails: null,
				alt: MOCK_PHOTO_ALTS.PRAGUE_AT_DUSK,
				cityId: MOCK_LEGACY_CITIES.PRAGUE.id,
			},
		])
	})

	it('reads lists the database stored as index-keyed objects', () => {
		expect(
			toTripPhotos({
				files: { 0: 'a', 1: 'b' },
				fileDimensions: { 1: { width: 1, height: 1 } },
			}),
		).toEqual([
			{
				url: 'a',
				dimensions: null,
				thumbnails: null,
				alt: '',
				cityId: null,
			},
			{
				url: 'b',
				dimensions: { width: 1, height: 1 },
				thumbnails: null,
				alt: '',
				cityId: null,
			},
		])
	})

	it('gives an empty list for a traveller with no photos', () => {
		expect(toTripPhotos({})).toEqual([])
		expect(toTripPhotos()).toEqual([])
	})
})

describe('thumbnailUrlsOf', () => {
	it('lists the URLs of an array or an index-keyed object', () => {
		expect(thumbnailUrlsOf([{ url: 'x' }, { url: 'y' }])).toEqual([
			'x',
			'y',
		])
		expect(thumbnailUrlsOf({ 0: { url: 'x' } })).toEqual(['x'])
		expect(thumbnailUrlsOf(null)).toEqual([])
	})
})

describe('applyOrder', () => {
	const key = (item) => item

	it.each([
		[
			'puts the named items first, in that order',
			['c', 'a'],
			['c', 'a', 'b'],
		],
		['keeps the given order with no order', [], ['a', 'b', 'c']],
		['skips names no item has', ['x', 'b'], ['b', 'a', 'c']],
	])('%s', (_, order, expected) => {
		expect(applyOrder(['a', 'b', 'c'], order, key)).toEqual(expected)
	})
})

describe('moveItemTo', () => {
	it.each([
		['one place earlier', 2, 1, ['a', 'c', 'b', 'd']],
		['one place later', 0, 1, ['b', 'a', 'c', 'd']],
		['to the start', 3, 0, ['d', 'a', 'b', 'c']],
		['to the end', 0, 3, ['b', 'c', 'd', 'a']],
		['onto itself, not at all', 1, 1, ['a', 'b', 'c', 'd']],
		['past the start, not at all', 0, -1, ['a', 'b', 'c', 'd']],
		['past the end, not at all', 3, 4, ['a', 'b', 'c', 'd']],
	])('moves an item %s', (_, from, to, expected) => {
		expect(moveItemTo(['a', 'b', 'c', 'd'], from, to)).toEqual(expected)
	})
})

describe('dropIndexOf', () => {
	const middles = [25, 75, 125, 175]

	it.each([
		['stays put before it crosses a neighbour', 1, 90, 1],
		['lands one place later past the next middle', 1, 130, 2],
		['lands at the start above the first middle', 2, 10, 0],
		['lands at the end below the last middle', 0, 200, 3],
	])('%s', (_, from, middle, expected) => {
		expect(dropIndexOf(middles, from, middle)).toEqual(expected)
	})
})

describe('photoNameOf', () => {
	it.each([
		[
			'a storage URL, without its upload id and extension',
			'https://firebasestorage.googleapis.com/v0/b/app/o/images%2Fuser-1%2F0f8fad5b-d9cb-469f-a165-70867728950e-Charles%20Bridge.jpg?alt=media&token=t',
			MOCK_PHOTO_ALTS.CHARLES_BRIDGE,
		],
		[
			'an older upload with no id',
			'http://127.0.0.1:9199/v0/b/app/o/images%2Fuser-1%2Fvysehrad.png?alt=media',
			'vysehrad',
		],
		['nothing for a value that is not a URL', 'not a url', ''],
	])('names %s', (_, url, expected) => {
		expect(photoNameOf(url)).toBe(expected)
	})
})

describe('withoutExtension', () => {
	it.each([
		['tram.22.jpeg', 'tram.22'],
		['no-extension', 'no-extension'],
	])('turns %s into %s', (name, expected) => {
		expect(withoutExtension(name)).toBe(expected)
	})
})

describe('resolveCityId', () => {
	it.each([
		[
			'fills in the only city',
			null,
			[MOCK_LEGACY_CITIES.PRAGUE.id],
			MOCK_LEGACY_CITIES.PRAGUE.id,
		],
		[
			'overrides a stale pick when there is one city',
			'rome',
			[MOCK_LEGACY_CITIES.PRAGUE.id],
			MOCK_LEGACY_CITIES.PRAGUE.id,
		],
		[
			'keeps a pick the trip still lists',
			'rome',
			[MOCK_LEGACY_CITIES.PRAGUE.id, 'rome'],
			'rome',
		],
		[
			'clears a pick the trip dropped',
			'rome',
			[MOCK_LEGACY_CITIES.PRAGUE.id, 'vienna'],
			null,
		],
		[
			'leaves no pick empty',
			undefined,
			[MOCK_LEGACY_CITIES.PRAGUE.id, 'rome'],
			null,
		],
		['gives none for a trip with no cities', 'rome', [], null],
	])('%s', (_, cityId, tripCityIds, expected) => {
		expect(resolveCityId(cityId, tripCityIds)).toBe(expected)
	})
})

describe('toPhotoCityNames', () => {
	const cities = [MOCK_LEGACY_CITIES.TOKYO.id, MOCK_CITIES.PARIS]

	it('names each photo by its position, empty when it has no city or its city left the trip', () => {
		expect(
			toPhotoCityNames(
				['/a.jpg', '/b.jpg', '/c.jpg'],
				{ 0: 'p1', 2: 'rome' },
				cities,
			),
		).toEqual(['Paris, France', '', ''])
	})

	it('gives an empty name for every photo of a trip with no stored cities', () => {
		expect(toPhotoCityNames(['/a.jpg'], undefined, cities)).toEqual([''])
		expect(toPhotoCityNames(undefined, undefined)).toEqual([])
	})

	it('names no photo of a one-city trip', () => {
		expect(
			toPhotoCityNames(['/a.jpg', '/b.jpg'], ['p1', 'p1'], [cities[1]]),
		).toEqual(['', ''])
	})
})
