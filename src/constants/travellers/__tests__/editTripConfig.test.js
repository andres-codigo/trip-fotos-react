import { describe, expect, it } from 'vitest'

import { EDIT_TRIP_CONFIG } from '@/constants/travellers'

describe('EDIT_TRIP_CONFIG photo wording', () => {
	it.each([
		[
			0,
			'Removes your trip and your inbox for good. Messages you sent stay',
		],
		[
			1,
			'Removes your trip, your photo and your inbox for good. Messages you sent stay',
		],
		[
			4,
			'Removes your trip, all 4 photos and your inbox for good. Messages you sent stay',
		],
	])('summarises a delete with %i photos', (count, start) => {
		expect(EDIT_TRIP_CONFIG.DELETE_SUMMARY(count)).toMatch(
			new RegExp(`^${start}`),
		)
	})

	it.each([
		[
			0,
			'This permanently removes your trip and your inbox. Messages you sent stay',
		],
		[
			1,
			'This permanently removes your trip, your photo and your inbox. Messages you sent stay',
		],
		[
			4,
			'This permanently removes your trip, all 4 photos and your inbox. Messages you sent stay',
		],
	])('confirms a delete with %i photos', (count, start) => {
		expect(EDIT_TRIP_CONFIG.DELETE_DIALOG_MESSAGE(count)).toMatch(
			new RegExp(`^${start}`),
		)
	})
})
