import { initializeApp } from 'firebase/app'
import {
	getToken,
	initializeAppCheck,
	ReCaptchaEnterpriseProvider,
} from 'firebase/app-check'
import {
	browserLocalPersistence,
	connectAuthEmulator,
	initializeAuth,
} from 'firebase/auth'

import { FIREBASE, FIREBASE_EMULATORS } from '@/constants/firebase'

const firebaseConfig = {
	apiKey: FIREBASE.API_KEY,
	authDomain: FIREBASE.AUTH_DOMAIN,
	databaseURL: FIREBASE.DATABASE_URL,
	projectId: FIREBASE.PROJECT_ID,
	storageBucket: FIREBASE.STORAGE_BUCKET,
	messagingSenderId: FIREBASE.MESSAGING_SENDER_ID,
	appId: FIREBASE.APP_ID,
}

export const firebaseApp = initializeApp(firebaseConfig)

let appCheck

// Off on the emulators, which do not check it, and wherever no site key is set (tests, CI builds); Storage attaches its token itself, the database requests through getAppCheckToken
export const startAppCheck = () => {
	if (appCheck !== undefined) return appCheck
	appCheck = null
	if (FIREBASE_EMULATORS.ENABLED || !FIREBASE.APP_CHECK_SITE_KEY) return null

	if (FIREBASE.APP_CHECK_DEBUG_TOKEN) {
		globalThis.FIREBASE_APPCHECK_DEBUG_TOKEN =
			FIREBASE.APP_CHECK_DEBUG_TOKEN
	}
	appCheck = initializeAppCheck(firebaseApp, {
		provider: new ReCaptchaEnterpriseProvider(FIREBASE.APP_CHECK_SITE_KEY),
		isTokenAutoRefreshEnabled: true,
	})
	return appCheck
}

// No token is not an error here: until enforcement is on the request still passes, and once it is on the database refuses it
export const getAppCheckToken = async () => {
	const instance = startAppCheck()
	if (!instance) return null
	try {
		const { token } = await getToken(instance)
		return token
	} catch {
		return null
	}
}

let firebaseAuth

// Lazy so importing the store doesn't throw auth/invalid-api-key where no Firebase config is set (e.g. CI).
// localStorage rather than the default IndexedDB: the SDK user is the app's only session, and the E2E specs' cy.session restores localStorage but not IndexedDB
export const getFirebaseAuth = () => {
	if (!firebaseAuth) {
		firebaseAuth = initializeAuth(firebaseApp, {
			persistence: browserLocalPersistence,
		})
		if (FIREBASE_EMULATORS.ENABLED) {
			connectAuthEmulator(firebaseAuth, FIREBASE_EMULATORS.AUTH_URL, {
				disableWarnings: true,
			})
		}
	}
	return firebaseAuth
}

let firebaseStorage

// Storage only attaches the user's token once Auth is initialised for the app and has restored the saved session.
// Loaded on first use, as only uploads and deletes need it, so the travellers list loads without it
export const getFirebaseStorage = () => {
	startAppCheck()
	getFirebaseAuth()
	firebaseStorage ??= import('firebase/storage').then(
		({ connectStorageEmulator, getStorage }) => {
			const storage = getStorage(firebaseApp)
			if (FIREBASE_EMULATORS.ENABLED) {
				connectStorageEmulator(
					storage,
					FIREBASE_EMULATORS.STORAGE_HOST,
					FIREBASE_EMULATORS.STORAGE_PORT,
				)
			}
			return storage
		},
	)
	return firebaseStorage
}
