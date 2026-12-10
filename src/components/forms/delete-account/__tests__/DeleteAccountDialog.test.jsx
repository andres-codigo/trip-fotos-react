import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useDispatch, useSelector } from 'react-redux'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { DELETE_ACCOUNT_CONFIG, DELETE_ACCOUNT_STEPS } from '@/constants/auth'
import { ERROR_MESSAGES } from '@/constants/errors'
import { DELETE_ACCOUNT_DIALOG, MOCK_KEYS, MOCK_PEOPLE } from '@/constants/test'

vi.mock('react-redux', async () => {
	const { createReactReduxMock } =
		await import('@/testUtils/vitest/mockReactRedux')
	return createReactReduxMock()
})

// Each thunk returns a plain action naming itself, so dispatch can answer per step
const { mockThunk } = vi.hoisted(() => ({
	mockThunk: (type) => {
		const thunk = vi.fn((arg) => ({ type, arg }))
		thunk.rejected = { match: (result) => result?.rejected === true }
		return thunk
	},
}))

vi.mock('@/store/slices/authenticationSlice', () => ({
	confirmPassword: mockThunk('confirmPassword'),
	deleteAccount: mockThunk('deleteAccount'),
	selectUserId: 'selectUserId',
	selectUserEmail: 'selectUserEmail',
}))

vi.mock('@/store/slices/messagesSlice', () => ({
	deleteTravellerMessages: mockThunk('deleteTravellerMessages'),
}))

vi.mock('@/store/slices/travellersSlice', () => ({
	deleteAccountTrip: mockThunk('deleteAccountTrip'),
}))

import DeleteAccountDialog from '@/components/forms/delete-account/DeleteAccountDialog'

const USER_ID = 'user-1'
const EMAIL = MOCK_PEOPLE.ANA.EMAIL
const PASSWORD = MOCK_KEYS.PASSWORD

const rejected = (payload) => ({ rejected: true, payload })

describe('<DeleteAccountDialog />', () => {
	let dispatch
	let answers
	let onClose
	let onDeleted

	// Every action resolves unless the test queues a result for its type
	const answer = (type, ...results) => {
		answers[type] = results
	}

	beforeEach(() => {
		vi.clearAllMocks()
		answers = {}
		dispatch = vi.fn(async (action) => answers[action.type]?.shift() ?? {})
		vi.mocked(useDispatch).mockReturnValue(dispatch)
		vi.mocked(useSelector).mockImplementation(
			(selector) =>
				({ selectUserId: USER_ID, selectUserEmail: EMAIL })[selector],
		)
		onClose = vi.fn()
		onDeleted = vi.fn()
	})

	const renderDialog = (props = {}) =>
		render(
			<DeleteAccountDialog
				show
				onClose={onClose}
				onDeleted={onDeleted}
				hasTrip
				tripPhotoCount={3}
				conversationCount={2}
				{...props}
			/>,
		)

	const passwordField = () =>
		screen.getByLabelText(DELETE_ACCOUNT_CONFIG.PASSWORD_LABEL, {
			exact: false,
		})

	const submit = (password = PASSWORD) => {
		if (password) {
			fireEvent.change(passwordField(), { target: { value: password } })
		}
		fireEvent.click(screen.getByTestId(DELETE_ACCOUNT_DIALOG.CONFIRM))
	}

	const dispatchedTypes = () =>
		dispatch.mock.calls.map(([action]) => action.type)

	describe('Confirm state', () => {
		it.each([
			[
				'a trip with photos and an inbox',
				{ hasTrip: true, tripPhotoCount: 3, conversationCount: 2 },
				[
					DELETE_ACCOUNT_CONFIG.TRIP_ITEM(3),
					DELETE_ACCOUNT_CONFIG.INBOX_ITEM(2),
					`${DELETE_ACCOUNT_CONFIG.ACCOUNT_ITEM}${EMAIL}`,
				],
				true,
			],
			[
				'a trip still being counted',
				{ hasTrip: true, tripPhotoCount: null, conversationCount: 0 },
				[
					DELETE_ACCOUNT_CONFIG.TRIP_ITEM_LOADING,
					`${DELETE_ACCOUNT_CONFIG.ACCOUNT_ITEM}${EMAIL}`,
				],
				true,
			],
			[
				'an inbox only',
				{ hasTrip: false, conversationCount: 1 },
				[
					DELETE_ACCOUNT_CONFIG.INBOX_ITEM(1),
					`${DELETE_ACCOUNT_CONFIG.ACCOUNT_ITEM}${EMAIL}`,
				],
				true,
			],
			[
				'no trip and no conversations',
				{ hasTrip: false, conversationCount: 0 },
				[`${DELETE_ACCOUNT_CONFIG.ACCOUNT_ITEM}${EMAIL}`],
				false,
			],
		])(
			'lists only what exists for %s',
			(_, props, items, showsMessagesStay) => {
				renderDialog(props)
				const listed = screen
					.getByTestId(DELETE_ACCOUNT_DIALOG.ITEMS)
					.querySelectorAll('li')
				expect([...listed].map((li) => li.textContent)).toEqual(items)
				expect(
					Boolean(
						screen.queryByText(DELETE_ACCOUNT_CONFIG.MESSAGES_STAY),
					),
				).toBe(showsMessagesStay)
			},
		)

		it('opens with the title and focus on Cancel', async () => {
			renderDialog()
			expect(screen.getByRole('dialog')).toHaveAccessibleName(
				DELETE_ACCOUNT_CONFIG.TITLE,
			)
			await waitFor(() =>
				expect(
					screen.getByTestId(DELETE_ACCOUNT_DIALOG.CANCEL),
				).toHaveFocus(),
			)
		})

		it.each([
			[
				'Cancel',
				() =>
					fireEvent.click(
						screen.getByTestId(DELETE_ACCOUNT_DIALOG.CANCEL),
					),
			],
			[
				'Escape',
				() =>
					fireEvent.keyDown(screen.getByRole('dialog'), {
						key: 'Escape',
					}),
			],
		])('%s calls onClose', (_, close) => {
			renderDialog()
			close()
			expect(onClose).toHaveBeenCalledTimes(1)
		})

		it('asks for the password without dispatching when the field is empty', async () => {
			renderDialog()
			submit('')
			expect(passwordField()).toHaveAccessibleDescription(
				expect.stringContaining(
					DELETE_ACCOUNT_CONFIG.PASSWORD_REQUIRED,
				),
			)
			await waitFor(() => expect(passwordField()).toHaveFocus())
			expect(dispatch).not.toHaveBeenCalled()
		})

		it('submits from the field with Enter', async () => {
			renderDialog()
			fireEvent.change(passwordField(), { target: { value: PASSWORD } })
			fireEvent.submit(passwordField().closest('form'))
			await waitFor(() => expect(onDeleted).toHaveBeenCalled())
		})

		it('shows a wrong password on the field, focuses it and clears it on typing', async () => {
			answer(
				'confirmPassword',
				rejected(ERROR_MESSAGES.WRONG_CURRENT_PASSWORD),
			)
			renderDialog()
			submit()
			await waitFor(() => expect(passwordField()).toHaveFocus())
			expect(passwordField()).toHaveAccessibleDescription(
				expect.stringContaining(ERROR_MESSAGES.WRONG_CURRENT_PASSWORD),
			)
			expect(
				screen.queryByTestId(DELETE_ACCOUNT_DIALOG.ALERT),
			).not.toBeInTheDocument()
			expect(dispatchedTypes()).toEqual(['confirmPassword'])

			fireEvent.change(passwordField(), { target: { value: 'x' } })
			expect(passwordField()).toHaveAttribute('aria-invalid', 'false')
		})

		it('shows any other refusal as an alert above the field', async () => {
			answer(
				'confirmPassword',
				rejected(ERROR_MESSAGES.TOO_MANY_ATTEMPTS),
			)
			renderDialog()
			submit()
			expect(
				await screen.findByTestId(DELETE_ACCOUNT_DIALOG.ALERT),
			).toHaveTextContent(ERROR_MESSAGES.TOO_MANY_ATTEMPTS)
			expect(passwordField()).toHaveAttribute('aria-invalid', 'false')
			expect(dispatchedTypes()).toEqual(['confirmPassword'])
			await waitFor(() =>
				expect(
					screen.getByTestId(DELETE_ACCOUNT_DIALOG.CONFIRM),
				).toHaveFocus(),
			)
		})
	})

	describe('Deleting', () => {
		it('checks the password, runs the three steps in order, then calls onDeleted', async () => {
			renderDialog()
			submit()
			await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1))
			expect(dispatch.mock.calls.map(([action]) => action)).toEqual([
				{ type: 'confirmPassword', arg: PASSWORD },
				{ type: 'deleteAccountTrip', arg: undefined },
				{ type: 'deleteTravellerMessages', arg: USER_ID },
				{ type: 'deleteAccount', arg: undefined },
			])
		})

		it('shows the steps while they run and ignores Cancel and Escape', async () => {
			let finishTrip
			renderDialog()
			dispatch.mockImplementation(async (action) =>
				action.type === 'deleteAccountTrip'
					? new Promise((resolve) => {
							finishTrip = resolve
						})
					: {},
			)
			submit()

			const steps = await screen.findByTestId(DELETE_ACCOUNT_DIALOG.STEPS)
			expect(steps).toHaveRole('status')
			const label = DELETE_ACCOUNT_CONFIG.STEP_LABELS
			expect(
				[...steps.querySelectorAll('li')].map((li) => li.textContent),
			).toEqual([
				DELETE_ACCOUNT_CONFIG.STEP_NOW(
					label[DELETE_ACCOUNT_STEPS.TRIP],
				),
				label[DELETE_ACCOUNT_STEPS.INBOX],
				label[DELETE_ACCOUNT_STEPS.ACCOUNT],
			])
			expect(
				screen.queryByTestId(DELETE_ACCOUNT_DIALOG.ITEMS),
			).not.toBeInTheDocument()
			expect(
				screen.getByTestId(DELETE_ACCOUNT_DIALOG.CONFIRM),
			).toHaveTextContent(DELETE_ACCOUNT_CONFIG.DELETING)
			expect(
				screen.getByTestId(DELETE_ACCOUNT_DIALOG.CANCEL),
			).toBeDisabled()

			fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
			expect(onClose).not.toHaveBeenCalled()

			finishTrip({})
			await waitFor(() => expect(onDeleted).toHaveBeenCalled())
		})
	})

	describe('Failed part-way', () => {
		it('says what was removed and tries again from the failed step', async () => {
			answer('deleteTravellerMessages', rejected('Inbox failed'))
			renderDialog()
			submit()

			expect(
				await screen.findByTestId(DELETE_ACCOUNT_DIALOG.ALERT),
			).toHaveTextContent(
				DELETE_ACCOUNT_CONFIG.FAILED_PART_WAY(
					[DELETE_ACCOUNT_STEPS.TRIP],
					DELETE_ACCOUNT_STEPS.INBOX,
				),
			)
			expect(screen.getByRole('dialog')).toHaveAccessibleName(
				DELETE_ACCOUNT_CONFIG.FAILED_TITLE,
			)
			const label = DELETE_ACCOUNT_CONFIG.STEP_LABELS
			expect(
				[
					...screen
						.getByTestId(DELETE_ACCOUNT_DIALOG.STEPS)
						.querySelectorAll('li'),
				].map((li) => li.textContent),
			).toEqual([
				DELETE_ACCOUNT_CONFIG.STEP_DONE(
					label[DELETE_ACCOUNT_STEPS.TRIP],
				),
				label[DELETE_ACCOUNT_STEPS.INBOX],
				label[DELETE_ACCOUNT_STEPS.ACCOUNT],
			])
			await waitFor(() =>
				expect(
					screen.getByTestId(DELETE_ACCOUNT_DIALOG.TRY_AGAIN),
				).toHaveFocus(),
			)
			expect(onDeleted).not.toHaveBeenCalled()

			dispatch.mockClear()
			fireEvent.click(screen.getByTestId(DELETE_ACCOUNT_DIALOG.TRY_AGAIN))
			await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1))
			expect(dispatchedTypes()).toEqual([
				'deleteTravellerMessages',
				'deleteAccount',
			])
		})

		it('offers only Close when the account step needs a fresh sign-in', async () => {
			answer(
				'deleteAccount',
				rejected(ERROR_MESSAGES.ACCOUNT_DELETE_SIGN_IN_AGAIN),
			)
			renderDialog()
			submit()

			expect(
				await screen.findByTestId(DELETE_ACCOUNT_DIALOG.ALERT),
			).toHaveTextContent(ERROR_MESSAGES.ACCOUNT_DELETE_SIGN_IN_AGAIN)
			expect(
				screen.queryByTestId(DELETE_ACCOUNT_DIALOG.TRY_AGAIN),
			).not.toBeInTheDocument()
			await waitFor(() =>
				expect(
					screen.getByTestId(DELETE_ACCOUNT_DIALOG.CLOSE),
				).toHaveFocus(),
			)
		})

		it('Close calls onClose, and reopening starts again with an empty field', async () => {
			answer('deleteAccountTrip', rejected('Trip failed'))
			const { rerender } = renderDialog()
			submit()
			fireEvent.click(
				await screen.findByTestId(DELETE_ACCOUNT_DIALOG.CLOSE),
			)
			expect(onClose).toHaveBeenCalledTimes(1)

			const props = {
				onClose,
				onDeleted,
				hasTrip: true,
				conversationCount: 0,
			}
			rerender(
				<DeleteAccountDialog
					show={false}
					{...props}
				/>,
			)
			rerender(
				<DeleteAccountDialog
					show
					{...props}
				/>,
			)
			expect(screen.getByRole('dialog')).toHaveAccessibleName(
				DELETE_ACCOUNT_CONFIG.TITLE,
			)
			expect(passwordField()).toHaveValue('')
			expect(
				screen.queryByTestId(DELETE_ACCOUNT_DIALOG.ALERT),
			).not.toBeInTheDocument()
		})
	})
})
