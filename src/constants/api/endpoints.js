const isCypress = typeof Cypress !== 'undefined'

export const API_DATABASE = Object.freeze({
	// API
	URL:
		isCypress && Cypress.expose('API_URL')
			? Cypress.expose('API_URL')
			: import.meta.env.VITE_API_URL,
	KEY:
		isCypress && Cypress.expose('API_KEY')
			? Cypress.expose('API_KEY')
			: import.meta.env.VITE_API_KEY,
	AUTH_LOGIN_MODE: 'login',
	AUTH_SIGNUP_MODE: 'signup',
	AUTH_RESET_MODE: 'reset',

	// DATABASE
	BASE_URL:
		isCypress && Cypress.expose('VITE_DATABASE_URL')
			? Cypress.expose('VITE_DATABASE_URL')
			: import.meta.env.VITE_BACKEND_BASE_URL,
	// Set only for the Firebase emulators, which serve requests without it from a namespace with no rules
	// Not the ternary used above: an unexposed value would fall through to import.meta.env, which Cypress's bundler leaves undefined
	NAMESPACE: isCypress
		? Cypress.expose('VITE_DATABASE_NAMESPACE')
		: import.meta.env.VITE_DATABASE_NAMESPACE,
	GET: 'GET',
	POST: 'POST',
	PUT: 'PUT',
	PATCH: 'PATCH',
	DELETE: 'DELETE',
	SERVER_TIMESTAMP: Object.freeze({ '.sv': 'timestamp' }),
	// The database answers 401 both for a rule that refuses the request and for a token it cannot accept; only this text means the token was fine
	PERMISSION_DENIED: 'Permission denied',
})

export const SDK_METHOD_TYPE_URLS = {
	SIGN_IN_WITH_PASSWORD: `${API_DATABASE.URL}signInWithPassword?key=${API_DATABASE.KEY}`,
}

export const CITY_SEARCH = Object.freeze({
	URL: 'https://photon.komoot.io/api/',
	LAYER: 'city',
	LANGUAGE: 'en',
	LIMIT: 8,
	MIN_CHARACTERS: 2,
	DEBOUNCE_MS: 300,
	PROVIDER_URL: 'https://photon.komoot.io',
	ATTRIBUTION_URL: 'https://www.openstreetmap.org/copyright',
})

// Google requires these links wherever the reCAPTCHA badge is hidden
export const RECAPTCHA = Object.freeze({
	PRIVACY_URL: 'https://policies.google.com/privacy',
	TERMS_URL: 'https://policies.google.com/terms',
})

// Realtime Database paths, with no leading slash so a root update can use them as keys; `databaseRequest` adds it
export const DATABASE_PATHS = Object.freeze({
	ROOT: '',
	TRAVELLERS: 'travellers',
	TRAVELLER: (uid) => `travellers/${uid}`,
	TRAVELLER_FIELD: (uid, field) => `travellers/${uid}/${field}`,
	PUBLIC_TRIP: (uid) => `publicTrips/${uid}`,
	PUBLIC_TRIPS: 'publicTrips',
	USER_CONVERSATIONS: (uid) => `userConversations/${uid}`,
	USER_CONVERSATION: (uid, cid) => `userConversations/${uid}/${cid}`,
	USER_CONVERSATION_FIELD: (uid, cid, field) =>
		`userConversations/${uid}/${cid}/${field}`,
	CONVERSATION_MESSAGES: (cid) => `conversations/${cid}/messages`,
	CONVERSATION_MESSAGE: (cid, id) => `conversations/${cid}/messages/${id}`,
	LEGACY_MESSAGES: (uid) => `legacyMessages/${uid}`,
	LEGACY_MESSAGE: (uid, id) => `legacyMessages/${uid}/${id}`,
	MESSAGE_SENT_AT: (uid) => `messageSentAt/${uid}`,
})
