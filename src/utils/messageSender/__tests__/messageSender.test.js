import { describe, it, expect } from 'vitest'

import { MOCK_LEGACY_SENDER_EMAIL, MOCK_OTHER_USER } from '@/constants/test'
import { MESSAGES_CONFIG, SENDER_STATUS } from '@/constants/travellers'
import { senderLabel } from '@/utils/messageSender'

describe('senderLabel', () => {
	it('names a traveller by their card name', () => {
		expect(
			senderLabel({
				senderStatus: SENDER_STATUS.TRAVELLER,
				senderName: MOCK_OTHER_USER.FULL_NAME,
			}),
		).toBe(MOCK_OTHER_USER.FULL_NAME)
	})

	it('falls back to "A traveller" when the name is missing', () => {
		expect(senderLabel({ senderStatus: SENDER_STATUS.UNKNOWN })).toBe(
			MESSAGES_CONFIG.UNKNOWN_TRAVELLER,
		)
	})

	it('names a former traveller without their old name', () => {
		expect(
			senderLabel({
				senderStatus: SENDER_STATUS.FORMER,
				senderName: MOCK_OTHER_USER.FULL_NAME,
			}),
		).toBe(MESSAGES_CONFIG.FORMER_TRAVELLER)
	})

	it('shows the email of an older email-only message', () => {
		expect(
			senderLabel({
				senderStatus: SENDER_STATUS.LEGACY,
				userEmail: MOCK_LEGACY_SENDER_EMAIL,
			}),
		).toBe(MOCK_LEGACY_SENDER_EMAIL)
	})
})
