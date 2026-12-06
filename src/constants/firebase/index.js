// Where the Auth SDK saves its signed-in user (browserLocalPersistence, default app), so the app can start from it before the SDK has confirmed it
export const savedUserStorageKey = (apiKey) =>
	`firebase:authUser:${apiKey}:[DEFAULT]`

export const FIREBASE = Object.freeze({
	// FIREBASE
	API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
	AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
	DATABASE_URL: import.meta.env.VITE_DATABASE_URL,
	PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
	STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
	MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
	APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
	APP_CHECK_SITE_KEY: import.meta.env.VITE_APP_CHECK_SITE_KEY,
	// Development only: a debug token registered in the Firebase console stands in for reCAPTCHA on localhost and in the live smoke test
	APP_CHECK_DEBUG_TOKEN: import.meta.env.DEV
		? import.meta.env.VITE_APP_CHECK_DEBUG_TOKEN
		: undefined,
})

// The dev server, or a build made with `--mode emulators` (the E2E runner's); a Vercel build (production mode) ignores the flag, so it can never point at local emulators
export const emulatorsEnabled = ({ DEV, MODE, VITE_USE_FIREBASE_EMULATORS }) =>
	(DEV || MODE === 'emulators') && VITE_USE_FIREBASE_EMULATORS === 'true'

export const FIREBASE_EMULATORS = Object.freeze({
	ENABLED: emulatorsEnabled(import.meta.env),
	AUTH_URL: 'http://127.0.0.1:9099',
	STORAGE_HOST: '127.0.0.1',
	STORAGE_PORT: 9199,
})

export * from './storage.js'
