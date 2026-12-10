export const MOCK_USER = Object.freeze({
	TOKEN: 'mock-token',
	USER_ID: 'mock-user-id',
	USER_NAME: 'mock-user-name',
	USER_EMAIL: 'mock-user-email',
	FIRST_NAME: 'John',
	LAST_NAME: 'Doe',
	FULL_NAME: 'John Doe',
})

export const MOCK_KEYS = Object.freeze({
	EMAIL: 'test@example.com',
	EMAIL_INVALID: 'test@example',
	PASSWORD: 'password123',
	LOCAL_ID: 'mock-local-id',
})

// Sample travellers the component, page and slice tests share
export const MOCK_PEOPLE = Object.freeze({
	ADA: Object.freeze({
		FIRST_NAME: 'Ada',
		LAST_NAME: 'Lovelace',
		FULL_NAME: 'Ada Lovelace',
	}),
	AMARA: Object.freeze({
		FIRST_NAME: 'Amara',
		LAST_NAME: 'Okafor',
		FULL_NAME: 'Amara Okafor',
	}),
	GRACE: Object.freeze({ FIRST_NAME: 'Grace' }),
	KOFI: Object.freeze({ FIRST_NAME: 'Kofi' }),
})
