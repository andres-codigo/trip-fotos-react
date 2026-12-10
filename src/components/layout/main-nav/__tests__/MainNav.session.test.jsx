import { act, render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import configureTestStore from '@/testUtils/configureTestStore'

import { MOCK_PEOPLE, MOCK_USER } from '@/constants/test'
import { NAVIGATION, PATHS } from '@/constants/ui'

import authenticationReducer, {
	authActions,
} from '@/store/slices/authenticationSlice'
import travellersReducer, {
	checkIsTraveller,
	updateTraveller,
} from '@/store/slices/travellersSlice'
import messagesReducer from '@/store/slices/messagesSlice'

import MainNav from '@/components/layout/main-nav/MainNav'

const TRAVELLER = {
	id: MOCK_USER.USER_ID,
	firstName: MOCK_PEOPLE.ADA.FIRST_NAME,
	lastName: MOCK_PEOPLE.ADA.LAST_NAME,
}
const FULL_NAME = MOCK_PEOPLE.ADA.FULL_NAME
const NEW_FIRST_NAME = 'Augusta'
const SESSION = {
	userId: TRAVELLER.id,
	userEmail: MOCK_PEOPLE.ADA.EMAIL,
}

const createStore = () =>
	configureTestStore({
		reducer: {
			authentication: authenticationReducer,
			travellers: travellersReducer,
			messages: messagesReducer,
		},
	})

const json = (value) => ({ ok: true, json: async () => value })

// A page load without the travellers list: the session is restored and the traveller check reads the record, nothing else
const restoreSession = async (store, { isTraveller, displayName = '' }) => {
	global.fetch = vi.fn((url) =>
		Promise.resolve(
			json(
				url.includes('/firstName.json')
					? TRAVELLER.firstName
					: url.includes('/lastName.json')
						? TRAVELLER.lastName
						: isTraveller
							? { firstName: true }
							: null,
			),
		),
	)
	store.dispatch(
		authActions.setSession({
			...SESSION,
			userName: displayName,
			emailVerified: true,
		}),
	)
	await store.dispatch(checkIsTraveller(TRAVELLER.id))
}

// isTraveller is passed as false so the nav does not fetch messages; the name comes from the store either way
const renderNav = (store) =>
	render(
		<Provider store={store}>
			<MemoryRouter initialEntries={[PATHS.MESSAGES]}>
				<MainNav
					isLoggedIn
					isTraveller={false}
				/>
			</MemoryRouter>
		</Provider>,
	)

const accountButton = () =>
	screen.getByRole('button', {
		name: new RegExp(`^${NAVIGATION.ACCOUNT_FALLBACK}`),
	})

describe('<MainNav /> signed-in name', () => {
	it('shows the traveller name straight after a load, without the travellers list or an Auth display name', async () => {
		const store = createStore()
		await restoreSession(store, { isTraveller: true })

		renderNav(store)

		expect(accountButton()).toHaveAccessibleName(
			NAVIGATION.ACCOUNT_LABEL(FULL_NAME),
		)
	})

	it('shows no name for a signed-in user who is not a traveller, even with a stale display name', async () => {
		const store = createStore()
		await restoreSession(store, {
			isTraveller: false,
			displayName: FULL_NAME,
		})

		renderNav(store)

		expect(accountButton()).toHaveAccessibleName(
			NAVIGATION.ACCOUNT_FALLBACK,
		)
	})

	it('updates the name after the traveller edits it', async () => {
		const store = createStore()
		await restoreSession(store, { isTraveller: true })
		renderNav(store)

		act(() => {
			store.dispatch(
				updateTraveller.fulfilled(
					{ ...TRAVELLER, firstName: NEW_FIRST_NAME },
					'req',
				),
			)
		})

		expect(accountButton()).toHaveAccessibleName(
			NAVIGATION.ACCOUNT_LABEL(
				`${NEW_FIRST_NAME} ${MOCK_PEOPLE.ADA.LAST_NAME}`,
			),
		)
	})

	it('clears the name when the session ends', async () => {
		const store = createStore()
		await restoreSession(store, { isTraveller: true })
		renderNav(store)

		act(() => {
			store.dispatch(authActions.clearUser())
		})

		expect(accountButton()).toHaveAccessibleName(
			NAVIGATION.ACCOUNT_FALLBACK,
		)
	})
})
