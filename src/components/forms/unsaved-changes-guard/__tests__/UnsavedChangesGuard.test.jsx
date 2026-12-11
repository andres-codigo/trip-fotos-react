import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Provider } from 'react-redux'
import { createMemoryRouter, Link, RouterProvider } from 'react-router-dom'
import configureTestStore from '@/testUtils/configureTestStore'

import { DISCARD_CHANGES_DIALOG, MOCK_USER } from '@/constants/test'
import { DISCARD_CHANGES_CONFIG } from '@/constants/travellers'
import { PATHS } from '@/constants/ui'

import authenticationReducer from '@/store/slices/authenticationSlice'

import UnsavedChangesGuard from '@/components/forms/unsaved-changes-guard/UnsavedChangesGuard'

const MESSAGE = DISCARD_CHANGES_CONFIG.EDIT_MESSAGE
const LEAVE_LABEL = 'Leave'
const HASH_LABEL = 'Jump'
const HASH = '#photos'

const createStore = (userId) => {
	const reducer = { authentication: authenticationReducer }
	const initial = configureTestStore({ reducer }).getState()
	return configureTestStore({
		reducer,
		preloadedState: {
			authentication: { ...initial.authentication, userId },
		},
	})
}

const renderGuard = ({ when = true, userId = MOCK_USER.USER_ID } = {}) => {
	const router = createMemoryRouter(
		[
			{
				path: PATHS.REGISTER,
				element: (
					<>
						<Link to={PATHS.TRAVELLERS}>{LEAVE_LABEL}</Link>
						<Link to={HASH}>{HASH_LABEL}</Link>
						<UnsavedChangesGuard
							when={when}
							message={MESSAGE}
						/>
					</>
				),
			},
			{ path: PATHS.TRAVELLERS, element: null },
		],
		{ initialEntries: [PATHS.REGISTER] },
	)
	const utils = render(
		<Provider store={createStore(userId)}>
			<RouterProvider router={router} />
		</Provider>,
	)
	return { ...utils, router }
}

const leave = () =>
	fireEvent.click(screen.getByRole('link', { name: LEAVE_LABEL }))

const dispatchBeforeUnload = () => {
	const event = new Event('beforeunload', { cancelable: true })
	window.dispatchEvent(event)
	return event
}

describe('<UnsavedChangesGuard />', () => {
	it.each([
		['there are no unsaved changes', { when: false }],
		['the user is signed out', { userId: null }],
	])('leaves at once when %s', (_, options) => {
		const { router } = renderGuard(options)

		leave()

		expect(router.state.location.pathname).toBe(PATHS.TRAVELLERS)
		expect(
			screen.queryByTestId(DISCARD_CHANGES_DIALOG.ROOT),
		).not.toBeInTheDocument()
	})

	it('asks before leaving with unsaved changes, with Keep editing focused', () => {
		const { router } = renderGuard()

		leave()

		const dialog = screen.getByTestId(DISCARD_CHANGES_DIALOG.ROOT)
		expect(dialog).toHaveTextContent(DISCARD_CHANGES_CONFIG.TITLE)
		expect(dialog).toHaveTextContent(MESSAGE)
		expect(screen.getByTestId(DISCARD_CHANGES_DIALOG.KEEP)).toHaveFocus()
		expect(
			screen.getByTestId(DISCARD_CHANGES_DIALOG.KEEP),
		).toHaveTextContent(DISCARD_CHANGES_CONFIG.KEEP_LABEL)
		expect(
			screen.getByTestId(DISCARD_CHANGES_DIALOG.DISCARD),
		).toHaveTextContent(DISCARD_CHANGES_CONFIG.DISCARD_LABEL)
		expect(router.state.location.pathname).toBe(PATHS.REGISTER)
	})

	it.each([
		[
			'Keep editing',
			() =>
				fireEvent.click(
					screen.getByTestId(DISCARD_CHANGES_DIALOG.KEEP),
				),
		],
		[
			'Escape',
			() =>
				fireEvent.keyDown(
					screen.getByTestId(DISCARD_CHANGES_DIALOG.ROOT),
					{ key: 'Escape' },
				),
		],
	])('%s closes the dialog and stays on the page', (_, close) => {
		const { router } = renderGuard()

		leave()
		close()

		expect(
			screen.queryByTestId(DISCARD_CHANGES_DIALOG.ROOT),
		).not.toBeInTheDocument()
		expect(router.state.location.pathname).toBe(PATHS.REGISTER)
	})

	it('Discard leaves the page', () => {
		const { router } = renderGuard()

		leave()
		fireEvent.click(screen.getByTestId(DISCARD_CHANGES_DIALOG.DISCARD))

		expect(router.state.location.pathname).toBe(PATHS.TRAVELLERS)
		expect(
			screen.queryByTestId(DISCARD_CHANGES_DIALOG.ROOT),
		).not.toBeInTheDocument()
	})

	it('does not ask on a hash change within the page', () => {
		const { router } = renderGuard()

		fireEvent.click(screen.getByRole('link', { name: HASH_LABEL }))

		expect(router.state.location.hash).toBe(HASH)
		expect(
			screen.queryByTestId(DISCARD_CHANGES_DIALOG.ROOT),
		).not.toBeInTheDocument()
	})

	it.each([
		[true, true],
		[false, false],
	])(
		'with unsaved changes %s, cancels beforeunload: %s',
		(when, prevented) => {
			renderGuard({ when })

			expect(dispatchBeforeUnload().defaultPrevented).toBe(prevented)
		},
	)

	it('stops cancelling beforeunload once unmounted', () => {
		const { unmount } = renderGuard()

		act(() => unmount())

		expect(dispatchBeforeUnload().defaultPrevented).toBe(false)
	})
})
