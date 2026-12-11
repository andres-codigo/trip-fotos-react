export const NAVIGATION = Object.freeze({
	MAIN_LABEL: 'Main',
	TRAVELLERS: 'Travellers',
	MESSAGES: 'Messages',
	MY_TRIP: 'My trip',
	// Route state the My trip links set, so the trip page can drop its back link
	MY_TRIP_STATE: Object.freeze({ fromNav: true }),
	REGISTER: 'Register',
	ACCOUNT_LABEL: (name) => (name ? `Account, ${name}` : 'Account'),
	ACCOUNT_FALLBACK: 'Account',
	SIGNED_IN_AS: 'Signed in as',
	ACCOUNT_SETTINGS: 'Account settings',
	LOG_OUT: 'Log out',
})

export const PAGE_NOT_FOUND_CONFIG = Object.freeze({
	DOCUMENT_TITLE: 'Page not found',
	TITLE: 'This page is not available.',
	TEXT: 'The link may be old, or the trip may have been removed.',
	TRAVELLERS_LABEL: 'Go to Travellers',
})

export const PRIVACY_CONFIG = Object.freeze({
	TITLE: 'Privacy policy',
})

export const APP_ERROR_CONFIG = Object.freeze({
	DOCUMENT_TITLE: 'Something went wrong',
	TITLE: 'Something went wrong.',
	TEXT: 'Reload to get the latest version of Trip Fotos.',
	RELOAD_LABEL: 'Reload',
	TRAVELLERS_LABEL: 'Go to Travellers',
})
