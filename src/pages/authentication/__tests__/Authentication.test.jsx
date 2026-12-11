import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'

import { ERROR_MESSAGES } from '@/constants/errors'
import { API_DATABASE } from '@/constants/api'
import {
	AUTH_FORM_CONFIG,
	PASSWORD_RESET_CONFIG,
	VERIFY_EMAIL_CONFIG,
} from '@/constants/auth'

import { ACCESSIBILITY, GLOBAL, PATHS } from '@/constants/ui'
import {
	DIALOG,
	MOCK_KEYS,
	MOCK_LOGIN_PAYLOAD,
	TEST_IDS,
	MOCK_PEOPLE,
} from '@/constants/test'

import { VALIDATION_MESSAGES } from '@/constants/validation'

import { validateEmail, validatePassword } from '@/utils/validation'

import {
	authActions,
	login,
	refreshVerification,
	sendPasswordReset,
} from '@/store/slices/authenticationSlice'

import Authentication from '@/pages/authentication/Authentication'

vi.mock('@/store/slices/authenticationSlice', () => {
	const rejected = {
		match: (result) => result?.meta?.rejectedWithValue === true,
	}
	const thunk = (type) =>
		Object.assign(
			vi.fn(() => ({ type })),
			{ rejected },
		)
	return {
		login: vi.fn(() => Promise.resolve({})),
		sendPasswordReset: Object.assign(
			vi.fn((email) => ({ type: 'reset', email })),
			{ rejected },
		),
		refreshVerification: thunk('refresh'),
		resendVerification: thunk('resend'),
		startAgain: thunk('startAgain'),
		authActions: {
			awaitVerification: vi.fn(() => ({ type: 'awaitVerification' })),
			clearAwaitingVerification: vi.fn(() => ({
				type: 'clearAwaitingVerification',
			})),
		},
		selectUserId: (state) => state.authentication?.userId ?? null,
		selectUserEmail: (state) => state.authentication?.userEmail ?? null,
		selectEmailVerified: (state) =>
			state.authentication?.emailVerified ?? false,
		selectSessionChecked: (state) =>
			state.authentication?.sessionChecked ?? true,
		selectAwaitingVerification: (state) =>
			state.authentication?.awaitingVerification ?? false,
	}
})

// The real slice pulls in auth selectors this file mocks away
vi.mock('@/store/slices/travellersSlice', () => {
	const none = []
	return {
		selectPublicTrips: (state) => state.travellers?.publicTrips ?? none,
	}
})

vi.mock('@/utils/validation', () => ({
	// No typo hint here: EmailInput covers it
	suggestEmail: vi.fn(() => null),
	validateEmail: vi.fn((v) => ({
		isValid: !!v,
		message: v ? '' : VALIDATION_MESSAGES.EMAIL_REQUIRED,
	})),
	validatePassword: vi.fn((v) => ({
		isValid: !!v,
		message: v ? '' : VALIDATION_MESSAGES.PASSWORD_REQUIRED,
	})),
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
	const actual = await vi.importActual('react-router-dom')
	return {
		...actual,
		useNavigate: () => mockNavigate,
	}
})

const mockDispatch = vi.fn(() => Promise.resolve({}))
let mockState = {}
const listeners = new Set()
const mockStore = {
	getState: () => mockState,
	subscribe: (listener) => {
		listeners.add(listener)
		return () => listeners.delete(listener)
	},
	dispatch: mockDispatch,
}
const setMockState = (state) => {
	mockState = state
	listeners.forEach((listener) => listener())
}

const renderWithProviders = (ui) =>
	render(
		<Provider store={mockStore}>
			<BrowserRouter>{ui}</BrowserRouter>
		</Provider>,
	)

const fillLoginForm = (
	email = MOCK_KEYS.EMAIL,
	password = MOCK_KEYS.PASSWORD,
) => {
	fireEvent.change(screen.getByTestId(TEST_IDS.USER_AUTH_FORM.EMAIL_INPUT), {
		target: { value: email },
	})
	fireEvent.change(
		screen.getByTestId(TEST_IDS.USER_AUTH_FORM.PASSWORD_INPUT),
		{
			target: { value: password },
		},
	)
}

const submitLoginForm = () => {
	fireEvent.click(
		screen.getByTestId(TEST_IDS.USER_AUTH_FORM.LOGIN_SUBMIT_BUTTON),
	)
}

const fillAndSubmitLoginForm = (email, password) => {
	fillLoginForm(email, password)
	submitLoginForm()
}

const expectErrorDialog = async (expectedMessage) => {
	await waitFor(() =>
		expect(screen.getByRole(DIALOG.ROLE_ALERTDIALOG)).toBeInTheDocument(),
	)
	expect(screen.getByText(expectedMessage)).toBeInTheDocument()
}

const expectNoErrorDialog = async () => {
	await waitFor(() =>
		expect(
			screen.queryByRole(DIALOG.ROLE_ALERTDIALOG),
		).not.toBeInTheDocument(),
	)
}

describe('<Authentication />', () => {
	beforeEach(() => {
		mockState = {}
		window.history.pushState({}, '', PATHS.AUTHENTICATION)
		mockDispatch.mockReset()
		mockDispatch.mockImplementation(() => Promise.resolve({}))
		mockNavigate.mockClear()
		vi.mocked(refreshVerification).mockClear()
		vi.mocked(authActions.awaitVerification).mockClear()
	})

	describe('Rendering tests', () => {
		it('renders the form inside <main>, the skip link target', () => {
			renderWithProviders(<Authentication />)

			const main = screen.getByRole('main')

			expect(main).toHaveAttribute('id', ACCESSIBILITY.MAIN_CONTENT_ID)
			expect(main).toHaveAttribute('tabindex', '-1')
			expect(
				screen.getByTestId(TEST_IDS.USER_AUTH_FORM.FORM),
			).toBeInTheDocument()
		})

		it('sets the document title', () => {
			renderWithProviders(<Authentication />)

			expect(document.title).toBe(
				`${AUTH_FORM_CONFIG.LOGIN_TITLE} · ${GLOBAL.SITE_NAME}`,
			)
		})
	})

	describe('Behaviour tests', () => {
		describe('Form validation handlers', () => {
			it.each([
				[
					'email',
					MOCK_KEYS.EMAIL_INVALID,
					MOCK_KEYS.PASSWORD,
					VALIDATION_MESSAGES.EMAIL_REQUIRED,
				],
				[
					'password',
					MOCK_KEYS.EMAIL,
					'',
					VALIDATION_MESSAGES.PASSWORD_REQUIRED,
				],
			])(
				'prevents form submission when %s validation fails',
				async (field, email, password, message) => {
					const result = (isValid) =>
						isValid
							? { isValid: true, message: '' }
							: { isValid: false, message }
					validateEmail.mockReturnValueOnce(result(field !== 'email'))
					validatePassword.mockReturnValueOnce(
						result(field !== 'password'),
					)

					renderWithProviders(<Authentication />)
					fillAndSubmitLoginForm(email, password)

					await waitFor(() => {
						expect(login).not.toHaveBeenCalled()
						expect(validateEmail).toHaveBeenCalledWith(email)
						expect(validatePassword).toHaveBeenCalledWith(password)
					})
				},
			)

			it('trims whitespace from inputs before validation', async () => {
				validateEmail.mockReturnValueOnce({
					isValid: true,
					message: '',
				})
				validatePassword.mockReturnValueOnce({
					isValid: true,
					message: '',
				})

				renderWithProviders(<Authentication />)
				fillAndSubmitLoginForm(
					`  ${MOCK_KEYS.EMAIL}  `,
					`  ${MOCK_KEYS.PASSWORD}  `,
				)

				await waitFor(() => {
					expect(validateEmail).toHaveBeenCalledWith(MOCK_KEYS.EMAIL)
					expect(validatePassword).toHaveBeenCalledWith(
						MOCK_KEYS.PASSWORD,
					)
				})
			})
		})

		describe('Authentication flow', () => {
			it('dispatches login with the form payload and goes to Travellers on success', async () => {
				mockDispatch.mockResolvedValueOnce({ meta: {} })

				renderWithProviders(<Authentication />)
				fillAndSubmitLoginForm()

				await waitFor(() => {
					expect(mockNavigate).toHaveBeenCalledWith(PATHS.TRAVELLERS)
				})
				expect(login).toHaveBeenCalledWith(MOCK_LOGIN_PAYLOAD)
			})

			it('toggles between login and signup modes when switch button is clicked', async () => {
				renderWithProviders(<Authentication />)

				const switchBtn = screen.getByTestId(
					TEST_IDS.USER_AUTH_FORM.LOGIN_SIGNUP_TOGGLE_LINK,
				)

				const title = () =>
					screen.getByTestId(TEST_IDS.USER_AUTH_FORM.FORM_TITLE)
				expect(title()).toHaveTextContent(AUTH_FORM_CONFIG.LOGIN_TITLE)

				fireEvent.click(switchBtn)
				expect(title()).toHaveTextContent(AUTH_FORM_CONFIG.SIGNUP_TITLE)
				expect(title()).toHaveFocus()
				expect(document.title).toBe(
					`${AUTH_FORM_CONFIG.SIGNUP_TITLE} · ${GLOBAL.SITE_NAME}`,
				)

				fireEvent.click(switchBtn)
				expect(title()).toHaveTextContent(AUTH_FORM_CONFIG.LOGIN_TITLE)
			})

			it('dispatches login thunk with signup mode when component is in signup mode', async () => {
				renderWithProviders(<Authentication />)

				const switchBtn = screen.getByTestId(
					TEST_IDS.USER_AUTH_FORM.LOGIN_SIGNUP_TOGGLE_LINK,
				)

				fireEvent.click(switchBtn)
				fillAndSubmitLoginForm()

				await waitFor(() => {
					expect(login).toHaveBeenCalledWith({
						mode: API_DATABASE.AUTH_SIGNUP_MODE,
						email: MOCK_KEYS.EMAIL,
						password: MOCK_KEYS.PASSWORD,
					})
				})
			})
		})

		describe('Loading state management', () => {
			it('shows the busy button, not a dialog, while logging in, and clears it when done', async () => {
				let resolveAuth
				mockDispatch.mockReturnValueOnce(
					new Promise((resolve) => {
						resolveAuth = resolve
					}),
				)

				renderWithProviders(<Authentication />)
				fillAndSubmitLoginForm()

				const submit = screen.getByTestId(
					TEST_IDS.USER_AUTH_FORM.LOGIN_SUBMIT_BUTTON,
				)
				await waitFor(() =>
					expect(submit).toHaveTextContent(
						AUTH_FORM_CONFIG.LOGIN_BUSY,
					),
				)
				expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

				resolveAuth({ meta: {} })
				await waitFor(() =>
					expect(submit).toHaveTextContent(
						AUTH_FORM_CONFIG.LOGIN_SUBMIT,
					),
				)
			})
		})

		describe('Validation timing and focus', () => {
			it('raises no error while typing, then flags the field when it is left', () => {
				validateEmail.mockReturnValueOnce({
					isValid: false,
					message: VALIDATION_MESSAGES.EMAIL_INVALID,
				})
				renderWithProviders(<Authentication />)
				const input = screen.getByTestId(
					TEST_IDS.USER_AUTH_FORM.EMAIL_INPUT,
				)

				fireEvent.change(input, { target: { value: 'amara@' } })
				expect(input).toHaveAttribute('aria-invalid', 'false')

				fireEvent.blur(input)
				expect(input).toHaveAttribute('aria-invalid', 'true')
			})

			// Shift+Tab from Password back to an email hint's Use it must not flag the empty Password
			it('raises no error when an empty field is left', () => {
				renderWithProviders(<Authentication />)
				const email = screen.getByTestId(
					TEST_IDS.USER_AUTH_FORM.EMAIL_INPUT,
				)
				const password = screen.getByTestId(
					TEST_IDS.USER_AUTH_FORM.PASSWORD_INPUT,
				)

				fireEvent.blur(email)
				fireEvent.blur(password)

				expect(email).toHaveAttribute('aria-invalid', 'false')
				expect(password).toHaveAttribute('aria-invalid', 'false')
				expect(validateEmail).not.toHaveBeenCalled()
				expect(validatePassword).not.toHaveBeenCalled()
			})

			it('moves focus to the first invalid field on a failed submit', () => {
				renderWithProviders(<Authentication />)
				fillAndSubmitLoginForm(MOCK_KEYS.EMAIL, '')

				expect(
					screen.getByTestId(TEST_IDS.USER_AUTH_FORM.PASSWORD_INPUT),
				).toHaveFocus()
				expect(login).not.toHaveBeenCalled()
			})
		})

		describe('Forgot password', () => {
			const openReset = () =>
				fireEvent.click(
					screen.getByRole('button', {
						name: AUTH_FORM_CONFIG.FORGOT_PASSWORD,
					}),
				)

			it('opens the reset view with the email carried over and its heading focused', () => {
				renderWithProviders(<Authentication />)
				fillLoginForm()
				openReset()

				const heading = screen.getByRole('heading', {
					name: PASSWORD_RESET_CONFIG.TITLE,
				})
				expect(heading).toHaveFocus()
				expect(document.title).toBe(
					`${PASSWORD_RESET_CONFIG.TITLE} · ${GLOBAL.SITE_NAME}`,
				)
				expect(
					screen.getByLabelText(/^Email/, { selector: 'input' }),
				).toHaveValue(MOCK_KEYS.EMAIL)
			})

			it('sends the reset and shows the same confirmation whatever the answer', async () => {
				mockDispatch.mockResolvedValueOnce({ meta: {} })
				renderWithProviders(<Authentication />)
				fillLoginForm()
				openReset()

				fireEvent.click(
					screen.getByRole('button', {
						name: PASSWORD_RESET_CONFIG.SUBMIT,
					}),
				)

				expect(sendPasswordReset).toHaveBeenCalledWith(MOCK_KEYS.EMAIL)
				expect(
					await screen.findByText(
						PASSWORD_RESET_CONFIG.SENT_MESSAGE(MOCK_KEYS.EMAIL),
					),
				).toBeInTheDocument()
			})

			it('keeps the form and says so when the link could not be sent', async () => {
				mockDispatch.mockResolvedValueOnce({
					meta: { rejectedWithValue: true },
					payload: ERROR_MESSAGES.PASSWORD_RESET_FAILED,
				})
				renderWithProviders(<Authentication />)
				fillLoginForm()
				openReset()

				fireEvent.click(
					screen.getByRole('button', {
						name: PASSWORD_RESET_CONFIG.SUBMIT,
					}),
				)

				expect(
					await screen.findByText(
						ERROR_MESSAGES.PASSWORD_RESET_FAILED,
					),
				).toBeInTheDocument()
				expect(
					screen.getByRole('button', {
						name: PASSWORD_RESET_CONFIG.SUBMIT,
					}),
				).toBeInTheDocument()
			})

			it('goes back to Log in with its heading focused', () => {
				renderWithProviders(<Authentication />)
				openReset()

				fireEvent.click(
					screen.getAllByRole('button', {
						name: PASSWORD_RESET_CONFIG.BACK,
					})[0],
				)

				expect(
					screen.getByRole('heading', {
						name: AUTH_FORM_CONFIG.LOGIN_TITLE,
					}),
				).toHaveFocus()
			})
		})

		describe('Error handling', () => {
			const rejectWith = (payload) => () =>
				mockDispatch.mockResolvedValueOnce({
					meta: { rejectedWithValue: true },
					payload,
				})
			const throwError = (message) => () =>
				mockDispatch.mockRejectedValueOnce(new Error(message))

			it.each([
				[
					'a rejected login',
					false,
					rejectWith(ERROR_MESSAGES.INVALID_LOGIN_CREDENTIALS),
					ERROR_MESSAGES.INVALID_LOGIN_CREDENTIALS,
				],
				[
					'a rejected sign-up',
					true,
					rejectWith(ERROR_MESSAGES.EMAIL_ALREADY_IN_USE),
					ERROR_MESSAGES.EMAIL_ALREADY_IN_USE,
				],
				[
					'an error thrown on submit',
					false,
					throwError('Test error message'),
					'Test error message',
				],
				[
					'an error with no message, as the sign-in fallback',
					false,
					throwError(''),
					ERROR_MESSAGES.LOGIN_FAILED,
				],
			])(
				'displays the error dialog for %s',
				async (_, isSignup, arrange, message) => {
					arrange()

					renderWithProviders(<Authentication />)
					if (isSignup) {
						fireEvent.click(
							screen.getByTestId(
								TEST_IDS.USER_AUTH_FORM
									.LOGIN_SIGNUP_TOGGLE_LINK,
							),
						)
					}
					fillAndSubmitLoginForm()

					await expectErrorDialog(message)
				},
			)

			it('closes error dialog when close button is clicked', async () => {
				renderWithProviders(<Authentication />)

				mockDispatch.mockResolvedValueOnce({
					meta: { rejectedWithValue: true },
					payload: ERROR_MESSAGES.INVALID_LOGIN_CREDENTIALS,
				})

				fillAndSubmitLoginForm()
				await screen.findByRole(DIALOG.ROLE_ALERTDIALOG)

				fireEvent.click(screen.getByTestId(DIALOG.BUTTON))
				await expectNoErrorDialog()
			})
		})
	})

	describe('arriving from the public list', () => {
		const notice = () =>
			screen.queryByTestId(TEST_IDS.USER_AUTH_FORM.NOTICE)
		const visit = (search) =>
			window.history.pushState({}, '', `${PATHS.AUTHENTICATION}${search}`)

		it('names the trip the visitor wanted when it is in the public list', () => {
			mockState = {
				travellers: {
					publicTrips: [
						{
							id: 'amara',
							firstName: MOCK_PEOPLE.AMARA.FIRST_NAME,
						},
					],
				},
			}
			visit(
				`?redirect=${encodeURIComponent(`${PATHS.TRAVELLERS}/amara`)}`,
			)

			renderWithProviders(<Authentication />)

			expect(notice()).toHaveTextContent(
				AUTH_FORM_CONFIG.TRIP_NOTICE(MOCK_PEOPLE.AMARA.FIRST_NAME),
			)
		})

		it('says "this trip" for a trip link opened directly', () => {
			visit(`?redirect=${encodeURIComponent(`${PATHS.TRAVELLERS}/kofi`)}`)

			renderWithProviders(<Authentication />)

			expect(notice()).toHaveTextContent(AUTH_FORM_CONFIG.TRIP_NOTICE())
		})

		it('shows no notice for any other redirect or none', () => {
			visit(`?redirect=${encodeURIComponent(PATHS.MESSAGES)}`)
			const { unmount } = renderWithProviders(<Authentication />)
			expect(notice()).not.toBeInTheDocument()
			unmount()

			visit('')
			renderWithProviders(<Authentication />)
			expect(notice()).not.toBeInTheDocument()
		})

		it('opens in sign-up mode from Create an account', () => {
			visit(
				`?${AUTH_FORM_CONFIG.MODE_PARAM}=${API_DATABASE.AUTH_SIGNUP_MODE}`,
			)

			renderWithProviders(<Authentication />)

			expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
				AUTH_FORM_CONFIG.SIGNUP_TITLE,
			)
		})
	})

	describe('Check your inbox', () => {
		const signUp = async () => {
			mockDispatch.mockResolvedValueOnce({
				meta: {},
				payload: { awaitingVerification: true },
			})
			renderWithProviders(<Authentication />)
			fireEvent.click(
				screen.getByTestId(
					TEST_IDS.USER_AUTH_FORM.LOGIN_SIGNUP_TOGGLE_LINK,
				),
			)
			fillAndSubmitLoginForm()
			const heading = await screen.findByRole('heading', {
				name: VERIFY_EMAIL_CONFIG.TITLE,
			})
			// The heading can show before the view's effects run; its focus marks that they have
			await waitFor(() => expect(heading).toHaveFocus())
			return heading
		}

		it('swaps the sign-up card to Check your inbox instead of moving on', async () => {
			await signUp()

			expect(document.title).toBe(
				`${VERIFY_EMAIL_CONFIG.TITLE} · ${GLOBAL.SITE_NAME}`,
			)
			expect(screen.getByRole('status')).toHaveTextContent(
				MOCK_KEYS.EMAIL,
			)
			expect(mockNavigate).not.toHaveBeenCalled()
		})

		it("continues to Register once I've verified finds the address verified", async () => {
			await signUp()
			mockDispatch.mockResolvedValueOnce({
				payload: { emailVerified: true },
			})

			fireEvent.click(
				screen.getByRole('button', { name: VERIFY_EMAIL_CONFIG.CHECK }),
			)

			await waitFor(() =>
				expect(mockNavigate).toHaveBeenCalledWith(PATHS.REGISTER, {
					replace: true,
				}),
			)
			// App clears it once the page has changed, so the login page's own redirect cannot win
			expect(authActions.clearAwaitingVerification).not.toHaveBeenCalled()
		})

		it('says so when the address is not verified yet', async () => {
			await signUp()
			mockDispatch.mockResolvedValueOnce({
				payload: { emailVerified: false },
			})

			fireEvent.click(
				screen.getByRole('button', { name: VERIFY_EMAIL_CONFIG.CHECK }),
			)

			expect(
				await screen.findByText(
					VERIFY_EMAIL_CONFIG.NOT_YET(MOCK_KEYS.EMAIL),
				),
			).toBeInTheDocument()
			expect(mockNavigate).not.toHaveBeenCalled()
		})

		it('checks again on its own when the tab comes back into view', async () => {
			await signUp()
			mockDispatch.mockResolvedValueOnce({
				payload: { emailVerified: true },
			})

			document.dispatchEvent(new Event('visibilitychange'))

			await waitFor(() =>
				expect(mockNavigate).toHaveBeenCalledWith(PATHS.REGISTER, {
					replace: true,
				}),
			)
		})

		it('sends another link and says to use the newest email', async () => {
			await signUp()
			mockDispatch.mockResolvedValueOnce({ payload: MOCK_KEYS.EMAIL })

			fireEvent.click(
				screen.getByRole('button', {
					name: VERIFY_EMAIL_CONFIG.SEND_AGAIN,
				}),
			)

			expect(
				await screen.findByText(VERIFY_EMAIL_CONFIG.RESENT_PREFIX, {
					exact: false,
				}),
			).toBeInTheDocument()
		})

		it('shows why a resend was refused', async () => {
			await signUp()
			mockDispatch.mockResolvedValueOnce({
				meta: { rejectedWithValue: true },
				payload: ERROR_MESSAGES.TOO_MANY_EMAILS,
			})

			fireEvent.click(
				screen.getByRole('button', {
					name: VERIFY_EMAIL_CONFIG.SEND_AGAIN,
				}),
			)

			expect(
				await screen.findByText(ERROR_MESSAGES.TOO_MANY_EMAILS),
			).toBeInTheDocument()
		})

		it('starts again on Create an account with the email kept to correct', async () => {
			await signUp()
			mockDispatch.mockResolvedValueOnce({ payload: MOCK_KEYS.EMAIL })

			fireEvent.click(
				screen.getByRole('button', {
					name: VERIFY_EMAIL_CONFIG.START_AGAIN,
				}),
			)

			const heading = await screen.findByRole('heading', {
				name: AUTH_FORM_CONFIG.SIGNUP_TITLE,
			})
			// Focus moves in an effect after the heading renders, so a busy test worker can look between the two
			await waitFor(() => expect(heading).toHaveFocus())
			expect(
				screen.getByTestId(TEST_IDS.USER_AUTH_FORM.EMAIL_INPUT),
			).toHaveValue(MOCK_KEYS.EMAIL)
		})
	})

	describe('Check your inbox after a reload', () => {
		const unverifiedSession = (overrides) => ({
			authentication: {
				userId: 'u1',
				userEmail: MOCK_KEYS.EMAIL,
				emailVerified: false,
				sessionChecked: false,
				...overrides,
			},
		})

		const expectInbox = () => {
			expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
				VERIFY_EMAIL_CONFIG.TITLE,
			)
			expect(screen.getByRole('status')).toHaveTextContent(
				MOCK_KEYS.EMAIL,
			)
		}

		it('shows Check your inbox for a signed-in, unverified account, with the signed-out chrome', () => {
			mockState = unverifiedSession()

			renderWithProviders(<Authentication />)

			expectInbox()
			expect(authActions.awaitVerification).toHaveBeenCalled()
			// The SDK has not confirmed the saved user yet, so nothing is asked of it
			expect(refreshVerification).not.toHaveBeenCalled()
		})

		it('asks once the SDK confirms the user, and continues to Register if it is verified', async () => {
			mockState = unverifiedSession({ sessionChecked: true })
			mockDispatch.mockImplementation((action) =>
				Promise.resolve(
					action?.type === 'refresh'
						? { payload: { emailVerified: true } }
						: {},
				),
			)

			renderWithProviders(<Authentication />)

			await waitFor(() =>
				expect(mockNavigate).toHaveBeenCalledWith(PATHS.REGISTER, {
					replace: true,
				}),
			)
			expect(refreshVerification).toHaveBeenCalledTimes(1)
		})

		it('swaps to Check your inbox when an unverified session arrives on the page', async () => {
			renderWithProviders(<Authentication />)
			expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
				AUTH_FORM_CONFIG.LOGIN_TITLE,
			)

			act(() => setMockState(unverifiedSession()))

			await waitFor(() =>
				expect(
					screen.getByRole('heading', {
						name: VERIFY_EMAIL_CONFIG.TITLE,
					}),
				).toHaveFocus(),
			)
			expectInbox()
		})

		it('starts again on Create an account with the restored address to correct', async () => {
			mockState = unverifiedSession()
			renderWithProviders(<Authentication />)
			mockDispatch.mockResolvedValueOnce({ payload: MOCK_KEYS.EMAIL })
			mockState = {}

			fireEvent.click(
				screen.getByRole('button', {
					name: VERIFY_EMAIL_CONFIG.START_AGAIN,
				}),
			)

			const heading = await screen.findByRole('heading', {
				name: AUTH_FORM_CONFIG.SIGNUP_TITLE,
			})
			// Focus moves in an effect after the heading renders
			await waitFor(() => expect(heading).toHaveFocus())
			expect(
				screen.getByTestId(TEST_IDS.USER_AUTH_FORM.EMAIL_INPUT),
			).toHaveValue(MOCK_KEYS.EMAIL)
		})

		it('leaves a verified, signed-in account on the login form', () => {
			mockState = unverifiedSession({ emailVerified: true })

			renderWithProviders(<Authentication />)

			expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
				AUTH_FORM_CONFIG.LOGIN_TITLE,
			)
			expect(authActions.awaitVerification).not.toHaveBeenCalled()
		})
	})

	it('opens the reset view from the email page', () => {
		window.history.pushState(
			{},
			'',
			`${PATHS.AUTHENTICATION}?${AUTH_FORM_CONFIG.MODE_PARAM}=reset`,
		)

		renderWithProviders(<Authentication />)

		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
			PASSWORD_RESET_CONFIG.TITLE,
		)
	})
})
