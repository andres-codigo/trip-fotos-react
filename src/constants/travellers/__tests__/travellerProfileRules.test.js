import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import {
	HOME_COUNTRY_CODES,
	LANGUAGE_CODES,
	TRAVELLER_PROFILE_FIELDS,
} from '@/constants/travellers'

// The rules are plain JSON and cannot import the codes, so this keeps the two in step
const rules = JSON.parse(
	readFileSync(
		new URL('../../../../firebase/database.rules.json', import.meta.url),
	),
)
const traveller = rules.rules.travellers.$uid
const publicTrip = rules.rules.publicTrips.$uid
const { HOME_COUNTRY, LANGUAGES } = TRAVELLER_PROFILE_FIELDS

const allowedCodes = (validate) =>
	validate
		.match(/newData\.val\(\)\.matches\(\/\^\((.+?)\)\$\/\)/)[1]
		.split('|')

describe('the database rules for home country and languages', () => {
	it('accept exactly the home country codes the app offers', () => {
		expect(allowedCodes(traveller[HOME_COUNTRY]['.validate'])).toEqual(
			HOME_COUNTRY_CODES,
		)
	})

	it('accept exactly the language codes, one per index up to the number offered', () => {
		const { '.validate': validate } = traveller[LANGUAGES].$index

		expect(allowedCodes(validate)).toEqual(LANGUAGE_CODES)
		expect(LANGUAGE_CODES.length).toBeLessThanOrEqual(30)
		expect(validate).toContain('$index.matches(/^[12]?[0-9]$/)')
	})

	it.each([HOME_COUNTRY, LANGUAGES])(
		'keep %s off the public summary',
		(field) => {
			expect(publicTrip[field]).toBeUndefined()
		},
	)
})
