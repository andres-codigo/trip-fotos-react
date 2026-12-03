import { describe, expect, it } from 'vitest'

import {
	applyOrder,
	moveItem,
	photoNameOf,
	thumbnailUrlsOf,
	toTripPhotos,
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
				fileAlts: [null, 'Prague at dusk'],
			}),
		).toEqual([
			{
				url: 'a',
				dimensions: { width: 4, height: 3 },
				thumbnails,
				alt: '',
			},
			{
				url: 'b',
				dimensions: null,
				thumbnails: null,
				alt: 'Prague at dusk',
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
			{ url: 'a', dimensions: null, thumbnails: null, alt: '' },
			{
				url: 'b',
				dimensions: { width: 1, height: 1 },
				thumbnails: null,
				alt: '',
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

describe('moveItem', () => {
	it.each([
		['earlier', 2, -1, ['a', 'c', 'b']],
		['later', 0, 1, ['b', 'a', 'c']],
		['past the start, not at all', 0, -1, ['a', 'b', 'c']],
		['past the end, not at all', 2, 1, ['a', 'b', 'c']],
	])('moves an item %s', (_, index, step, expected) => {
		expect(moveItem(['a', 'b', 'c'], index, step)).toEqual(expected)
	})
})

describe('photoNameOf', () => {
	it.each([
		[
			'a storage URL, without its upload id and extension',
			'https://firebasestorage.googleapis.com/v0/b/app/o/images%2Fuser-1%2F0f8fad5b-d9cb-469f-a165-70867728950e-Charles%20Bridge.jpg?alt=media&token=t',
			'Charles Bridge',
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
