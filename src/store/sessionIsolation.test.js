import { describe, it, expect } from 'vitest'
import { MOCK_PEOPLE, MOCK_ACCOUNT_EMAILS, MOCK_USER } from '@/constants/test'
import configureTestStore from '@/testUtils/configureTestStore'

import authenticationReducer, {
	authActions,
	login,
} from '@/store/slices/authenticationSlice'
import travellersReducer, {
	checkIsTraveller,
	loadTraveller,
	selectIsTraveller,
	selectSelectedTraveller,
} from '@/store/slices/travellersSlice'

const TRAVELLER_SESSION = {
	userId: MOCK_USER.USER_ID,
	userName: 'Traveller',
	userEmail: MOCK_ACCOUNT_EMAILS.TRAVELLER,
}
const STANDARD_SESSION = {
	userId: 'standard-uid',
	userName: 'Standard',
	userEmail: MOCK_ACCOUNT_EMAILS.STANDARD,
}
const VIEWED_TRAVELLER = {
	id: 'viewed-uid',
	firstName: MOCK_PEOPLE.ADA.FIRST_NAME,
}

const createStore = () =>
	configureTestStore({
		reducer: {
			authentication: authenticationReducer,
			travellers: travellersReducer,
		},
	})

const signInAs = (store, session) =>
	store.dispatch(login.fulfilled(session, 'req', {}))

describe('signing out and in as another user', () => {
	it('does not carry over traveller or selected traveller state', () => {
		const store = createStore()
		signInAs(store, TRAVELLER_SESSION)
		store.dispatch(
			checkIsTraveller.fulfilled(true, 'req', TRAVELLER_SESSION.userId),
		)
		store.dispatch(
			loadTraveller.fulfilled(
				VIEWED_TRAVELLER,
				'req',
				VIEWED_TRAVELLER.id,
			),
		)
		expect(selectIsTraveller(store.getState())).toBe(true)

		store.dispatch(authActions.clearUser())
		signInAs(store, STANDARD_SESSION)

		const state = store.getState()
		expect(state.authentication.userId).toBe(STANDARD_SESSION.userId)
		expect(selectIsTraveller(state)).toBe(false)
		expect(selectSelectedTraveller(state)).toBeNull()
	})
})
