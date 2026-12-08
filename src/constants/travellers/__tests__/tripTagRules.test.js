import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { TRIP_TAG_FIELDS, TRIP_TAG_OPTIONS } from '@/constants/travellers'

// The rules are plain JSON and cannot import the options, so this keeps the two in step
const rules = JSON.parse(
	readFileSync(
		new URL('../../../../firebase/database.rules.json', import.meta.url),
	),
)
const trip = rules.rules.travellers.$uid
const { WHO_WITH, TRIP_KINDS, BUDGET } = TRIP_TAG_FIELDS

const allowedIds = (validate) =>
	validate
		.match(/newData\.val\(\)\.matches\(\/\^\((.+?)\)\$\/\)/)[1]
		.split('|')
const idsOf = (field) => TRIP_TAG_OPTIONS[field].map(({ id }) => id)

describe('the database rules for trip tags', () => {
	it.each([WHO_WITH, BUDGET])(
		'accept exactly the %s ids the app offers',
		(field) => {
			expect(allowedIds(trip[field]['.validate'])).toEqual(idsOf(field))
		},
	)

	it('accept exactly the Trip kind ids, one per index up to the number offered', () => {
		const { '.validate': validate } = trip[TRIP_KINDS].$index

		expect(allowedIds(validate)).toEqual(idsOf(TRIP_KINDS))
		expect(validate).toContain(
			`$index.matches(/^[0-${idsOf(TRIP_KINDS).length - 1}]$/)`,
		)
	})
})
