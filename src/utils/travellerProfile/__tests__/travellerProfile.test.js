import { describe, expect, it } from 'vitest'

import { MOCK_TRAVELLER_PROFILE } from '@/constants/test'
import {
	COUNTRY_OPTIONS,
	LANGUAGE_OPTIONS,
	formatProfileLine,
	getProfileValues,
	searchOptions,
	toStoredProfile,
} from '@/utils/travellerProfile'

const { homeCountry, languages } = MOCK_TRAVELLER_PROFILE

describe('getProfileValues', () => {
	it('reads a list the database returned as an object and drops codes the app no longer offers', () => {
		expect(
			getProfileValues({
				homeCountry: 'QQ',
				languages: { 0: languages[0], 1: 'xx', 2: languages[1] },
			}),
		).toEqual({ homeCountry: null, languages })
	})

	it('gives empty values for a traveller with neither', () => {
		expect(getProfileValues()).toEqual({ homeCountry: null, languages: [] })
	})
})

describe('toStoredProfile', () => {
	it.each([
		['both set', MOCK_TRAVELLER_PROFILE, MOCK_TRAVELLER_PROFILE],
		[
			'neither set',
			{ homeCountry: null, languages: [] },
			{ homeCountry: null, languages: null },
		],
	])('stores %s, null removing a cleared value', (_, data, stored) => {
		expect(toStoredProfile(data)).toEqual(stored)
	})
})

describe('formatProfileLine', () => {
	it.each([
		[
			'both',
			{ homeCountry, languages },
			'From Spain · Speaks Spanish, English',
		],
		['a country only', { homeCountry }, 'From Spain'],
		['languages only', { languages }, 'Speaks Spanish, English'],
		['neither', {}, ''],
	])('reads %s', (_, traveller, line) => {
		expect(formatProfileLine(traveller)).toBe(line)
	})
})

describe('searchOptions', () => {
	const labels = (options) => options.map(({ label }) => label)

	it('lists names starting with the query first, then names with a word starting with it', () => {
		expect(labels(searchOptions(COUNTRY_OPTIONS, 'sw'))).toEqual([
			'Sweden',
			'Switzerland',
		])
		expect(labels(searchOptions(COUNTRY_OPTIONS, 'guinea'))).toEqual([
			'Guinea',
			'Guinea-Bissau',
			'Equatorial Guinea',
			'Papua New Guinea',
		])
	})

	it('ignores accents and case', () => {
		expect(labels(searchOptions(COUNTRY_OPTIONS, 'ALAND'))).toEqual([
			'Åland Islands',
		])
	})

	it('leaves out what is already picked, and lists nothing for an empty query', () => {
		expect(
			labels(searchOptions(LANGUAGE_OPTIONS, 'sp', [languages[0]])),
		).toEqual([])
		expect(searchOptions(LANGUAGE_OPTIONS, '  ')).toEqual([])
	})
})
