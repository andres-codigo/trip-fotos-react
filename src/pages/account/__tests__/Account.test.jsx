import { describe, it, expect, beforeEach, vi } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import configureTestStore from '@/testUtils/configureTestStore'
import { okJson } from '@/testUtils/fetchResponses'

import { MOCK_PEOPLE } from '@/constants/test'
import {
	ACCOUNT_SETTINGS_CONFIG,
	CHANGE_EMAIL_CONFIG,
	CHANGE_PASSWORD_CONFIG,
	VERIFIED_CHIP_CONFIG,
	VERIFY_EMAIL_CONFIG,
	VERIFY_EMAIL_PROMPT_CONFIG,
} from '@/constants/auth'
import { ERROR_MESSAGES } from '@/constants/errors'
import { DATABASE_PATHS } from '@/constants/api'
import { ACCESSIBILITY, GLOBAL, PATHS } from '@/constants/ui'

import authenticationReducer from '@/store/slices/authenticationSlice'
import travellersReducer, {
	setIsTraveller,
} from '@/store/slices/travellersSlice'
import messagesReducer from '@/store/slices/messagesSlice'

import Account from '@/pages/account/Account'

// The dialog's own steps are tested with it; here only what the page hands it and does after
vi.mock('@/components/forms/delete-account/DeleteAccountDialog', () => ({
	default: ({
		show,
		onDeleted,
		hasTrip,
		tripPhotoCount,
		conversationCount,
	}) =>
		show ? (
			<div role="dialog">
				<span>{`trip:${hasTrip} conversations:${conversationCount}`}</span>
				<span>{`photos:${tripPhotoCount}`}</span>
				<button
					type="button"
					onClick={onDeleted}>
					Finish deleting
				</button>
			</div>
		) : null,
}))

const thunks = vi.hoisted(() => ({
	changePassword: vi.fn(),
	changeEmail: vi.fn(),
	resendChange: vi.fn(),
	resend: vi.fn(),
}))

// The real thunks call Firebase; these keep the real action shapes so the page's fulfilled/rejected checks run as in the app
vi.mock('@/store/slices/authenticationSlice', async (importOriginal) => {
	const actual = await importOriginal()
	const { createAsyncThunk } = await import('@reduxjs/toolkit')
	const settle =
		(fn) =>
		async (arg, { rejectWithValue }) => {
			const outcome = await fn(arg)
			return outcome?.rejected ? rejectWithValue(outcome.reason) : outcome
		}
	return {
		...actual,
		changePassword: createAsyncThunk(
			'test/changePassword',
			settle(thunks.changePassword),
		),
		changeEmail: createAsyncThunk(
			'test/changeEmail',
			settle(thunks.changeEmail),
		),
		resendEmailChange: createAsyncThunk(
			'test/resendEmailChange',
			settle(thunks.resendChange),
		),
		resendVerification: createAsyncThunk(
			'test/resendVerification',
			settle(thunks.resend),
		),
	}
})

const EMAIL = MOCK_PEOPLE.ADA.EMAIL
const CURRENT = 'old-secret'
const NEW = 'new-secret'
const NEW_EMAIL = 'ada.new@example.org'

const renderPage = ({ emailVerified = true } = {}) => {
	const reducer = {
		authentication: authenticationReducer,
		travellers: travellersReducer,
		messages: messagesReducer,
	}
	const initial = configureTestStore({ reducer }).getState()
	const store = configureTestStore({
		reducer,
		preloadedState: {
			authentication: {
				...initial.authentication,
				userId: 'ada-uid',
				userEmail: EMAIL,
				emailVerified,
			},
		},
	})
	return render(
		<Provider store={store}>
			<MemoryRouter initialEntries={[PATHS.ACCOUNT]}>
				<Account />
			</MemoryRouter>
		</Provider>,
	)
}

const changePasswordButton = () =>
	screen.getByRole('button', {
		name: ACCOUNT_SETTINGS_CONFIG.CHANGE_PASSWORD,
	})

const field = (label) => screen.getByLabelText(new RegExp(`^${label}`))

const fillAndSave = () => {
	fireEvent.change(field(CHANGE_PASSWORD_CONFIG.CURRENT_PASSWORD_LABEL), {
		target: { value: CURRENT },
	})
	fireEvent.change(field(CHANGE_PASSWORD_CONFIG.NEW_PASSWORD_LABEL), {
		target: { value: NEW },
	})
	fireEvent.click(
		screen.getByRole('button', {
			name: CHANGE_PASSWORD_CONFIG.SAVE_PASSWORD,
		}),
	)
}

const changeEmailButton = () =>
	screen.getByRole('button', { name: ACCOUNT_SETTINGS_CONFIG.CHANGE_EMAIL })

const fillAndSend = () => {
	fireEvent.change(field(CHANGE_EMAIL_CONFIG.NEW_EMAIL_LABEL), {
		target: { value: NEW_EMAIL },
	})
	fireEvent.change(field(CHANGE_EMAIL_CONFIG.CURRENT_PASSWORD_LABEL), {
		target: { value: CURRENT },
	})
	fireEvent.click(
		screen.getByRole('button', { name: CHANGE_EMAIL_CONFIG.SEND_LINK }),
	)
}

describe('Account', () => {
	beforeEach(() => {
		Object.values(thunks).forEach((fn) => fn.mockReset())
	})

	describe('Rendering tests', () => {
		it('renders the Account settings heading inside the skip link target', () => {
			renderPage()

			const main = screen.getByRole('main')
			expect(main).toHaveAttribute('id', ACCESSIBILITY.MAIN_CONTENT_ID)
			expect(
				screen.getByRole('heading', {
					level: 1,
					name: ACCOUNT_SETTINGS_CONFIG.TITLE,
				}),
			).toBeInTheDocument()
			expect(document.title).toBe(
				`${ACCOUNT_SETTINGS_CONFIG.PAGE_TITLE} · ${GLOBAL.SITE_NAME}`,
			)
		})

		it('shows a verified email without the send link', () => {
			renderPage()

			expect(screen.getByText(EMAIL)).toBeInTheDocument()
			expect(
				screen.getByText(VERIFIED_CHIP_CONFIG.VERIFIED),
			).toBeInTheDocument()
			expect(
				screen.queryByRole('button', {
					name: VERIFY_EMAIL_PROMPT_CONFIG.SEND_AGAIN,
				}),
			).not.toBeInTheDocument()
		})

		it('shows an unverified email with Send the link again', () => {
			renderPage({ emailVerified: false })

			expect(
				screen.getByText(VERIFIED_CHIP_CONFIG.NOT_VERIFIED),
			).toBeInTheDocument()
			expect(
				screen.getByText(ACCOUNT_SETTINGS_CONFIG.VERIFY_TEXT),
			).toBeInTheDocument()
		})
	})

	describe('Behaviour tests', () => {
		it('sends the link again and says where it went', async () => {
			thunks.resend.mockResolvedValueOnce(EMAIL)
			renderPage({ emailVerified: false })

			fireEvent.click(
				screen.getByRole('button', {
					name: VERIFY_EMAIL_PROMPT_CONFIG.SEND_AGAIN,
				}),
			)

			expect(await screen.findByRole('status')).toHaveTextContent(
				VERIFY_EMAIL_PROMPT_CONFIG.SENT_TO(EMAIL),
			)
		})

		it('says when the link could not be sent', async () => {
			thunks.resend.mockResolvedValueOnce({
				rejected: true,
				reason: ERROR_MESSAGES.VERIFICATION_EMAIL_FAILED,
			})
			renderPage({ emailVerified: false })

			fireEvent.click(
				screen.getByRole('button', {
					name: VERIFY_EMAIL_PROMPT_CONFIG.SEND_AGAIN,
				}),
			)

			expect(
				await screen.findByText(VERIFY_EMAIL_PROMPT_CONFIG.NOT_SENT),
			).toBeInTheDocument()
		})

		it('opens the form in place with focus on its heading, and Cancel returns focus', async () => {
			renderPage()

			fireEvent.click(changePasswordButton())
			await waitFor(() =>
				expect(
					screen.getByRole('heading', {
						name: CHANGE_PASSWORD_CONFIG.TITLE,
					}),
				).toHaveFocus(),
			)

			fireEvent.click(
				screen.getByRole('button', {
					name: CHANGE_PASSWORD_CONFIG.CANCEL,
				}),
			)
			await waitFor(() => expect(changePasswordButton()).toHaveFocus())
			expect(screen.queryByRole('form')).not.toBeInTheDocument()
		})

		it('changes the password, closes the form and announces it', async () => {
			thunks.changePassword.mockResolvedValueOnce(undefined)
			renderPage()

			fireEvent.click(changePasswordButton())
			fillAndSave()

			expect(await screen.findByRole('status')).toHaveTextContent(
				ACCOUNT_SETTINGS_CONFIG.PASSWORD_CHANGED,
			)
			expect(thunks.changePassword).toHaveBeenCalledWith({
				currentPassword: CURRENT,
				newPassword: NEW,
			})
			await waitFor(() => expect(changePasswordButton()).toHaveFocus())
		})

		it('keeps the form open on a wrong current password', async () => {
			thunks.changePassword.mockResolvedValueOnce({
				rejected: true,
				reason: ERROR_MESSAGES.WRONG_CURRENT_PASSWORD,
			})
			renderPage()

			fireEvent.click(changePasswordButton())
			fillAndSave()

			expect(
				await screen.findByText(ERROR_MESSAGES.WRONG_CURRENT_PASSWORD),
			).toBeInTheDocument()
			expect(screen.queryByRole('status')).not.toBeInTheDocument()
		})
	})

	describe('Change email', () => {
		it('opens the form in place with focus on its heading, and Cancel returns focus', async () => {
			renderPage()

			fireEvent.click(changeEmailButton())
			await waitFor(() =>
				expect(
					screen.getByRole('heading', {
						name: CHANGE_EMAIL_CONFIG.TITLE,
					}),
				).toHaveFocus(),
			)

			fireEvent.click(
				screen.getByRole('button', {
					name: CHANGE_EMAIL_CONFIG.CANCEL,
				}),
			)
			await waitFor(() => expect(changeEmailButton()).toHaveFocus())
		})

		it('keeps one form open at a time', () => {
			renderPage()

			fireEvent.click(changeEmailButton())
			fireEvent.click(changePasswordButton())

			expect(
				screen.queryByLabelText(
					new RegExp(`^${CHANGE_EMAIL_CONFIG.NEW_EMAIL_LABEL}`),
				),
			).not.toBeInTheDocument()
			expect(changeEmailButton()).toBeInTheDocument()

			fireEvent.click(changeEmailButton())
			expect(
				screen.queryByLabelText(
					new RegExp(`^${CHANGE_PASSWORD_CONFIG.NEW_PASSWORD_LABEL}`),
				),
			).not.toBeInTheDocument()
		})

		it('sends the link, closes the form and names both addresses', async () => {
			thunks.changeEmail.mockResolvedValueOnce(NEW_EMAIL)
			renderPage()

			fireEvent.click(changeEmailButton())
			fillAndSend()

			const status = await screen.findByRole('status')
			expect(status).toHaveTextContent(
				`${ACCOUNT_SETTINGS_CONFIG.EMAIL_SENT_PREFIX} ${NEW_EMAIL}${ACCOUNT_SETTINGS_CONFIG.EMAIL_SENT_SUFFIX(EMAIL)}`,
			)
			await waitFor(() => expect(status).toHaveFocus())
			expect(thunks.changeEmail).toHaveBeenCalledWith({
				newEmail: NEW_EMAIL,
				currentPassword: CURRENT,
			})
			expect(screen.getByText(EMAIL)).toBeInTheDocument()
		})

		it('keeps the form open on a wrong current password', async () => {
			thunks.changeEmail.mockResolvedValueOnce({
				rejected: true,
				reason: ERROR_MESSAGES.WRONG_CURRENT_PASSWORD,
			})
			renderPage()

			fireEvent.click(changeEmailButton())
			fillAndSend()

			expect(
				await screen.findByText(ERROR_MESSAGES.WRONG_CURRENT_PASSWORD),
			).toBeInTheDocument()
			expect(screen.queryByRole('status')).not.toBeInTheDocument()
		})

		it('sends the link again to the new address, then waits before offering it again', async () => {
			thunks.changeEmail.mockResolvedValueOnce(NEW_EMAIL)
			thunks.resendChange.mockResolvedValueOnce(NEW_EMAIL)
			renderPage()
			fireEvent.click(changeEmailButton())
			fillAndSend()

			fireEvent.click(
				await screen.findByRole('button', {
					name: VERIFY_EMAIL_CONFIG.SEND_AGAIN,
				}),
			)

			await waitFor(() =>
				expect(
					screen.queryByRole('button', {
						name: VERIFY_EMAIL_CONFIG.SEND_AGAIN,
					}),
				).not.toBeInTheDocument(),
			)
			expect(thunks.resendChange).toHaveBeenCalledWith(NEW_EMAIL)
		})

		it('shows why the link could not be sent again', async () => {
			thunks.changeEmail.mockResolvedValueOnce(NEW_EMAIL)
			thunks.resendChange.mockResolvedValueOnce({
				rejected: true,
				reason: ERROR_MESSAGES.TOO_MANY_EMAILS,
			})
			renderPage()
			fireEvent.click(changeEmailButton())
			fillAndSend()

			fireEvent.click(
				await screen.findByRole('button', {
					name: VERIFY_EMAIL_CONFIG.SEND_AGAIN,
				}),
			)

			expect(
				await screen.findByText(ERROR_MESSAGES.TOO_MANY_EMAILS),
			).toBeInTheDocument()
		})

		it('reopens the form with the new address when Firebase asks for the password again', async () => {
			thunks.changeEmail.mockResolvedValueOnce(NEW_EMAIL)
			thunks.resendChange.mockResolvedValueOnce({
				rejected: true,
				reason: ERROR_MESSAGES.EMAIL_CHANGE_SIGN_IN_AGAIN,
			})
			renderPage()
			fireEvent.click(changeEmailButton())
			fillAndSend()

			fireEvent.click(
				await screen.findByRole('button', {
					name: VERIFY_EMAIL_CONFIG.SEND_AGAIN,
				}),
			)

			expect(
				await screen.findByText(
					ERROR_MESSAGES.EMAIL_CHANGE_SIGN_IN_AGAIN,
				),
			).toBeInTheDocument()
			expect(field(CHANGE_EMAIL_CONFIG.NEW_EMAIL_LABEL)).toHaveValue(
				NEW_EMAIL,
			)
			await waitFor(() =>
				expect(
					field(CHANGE_EMAIL_CONFIG.CURRENT_PASSWORD_LABEL),
				).toHaveFocus(),
			)
		})
	})
	describe('Delete account', () => {
		const TravellersStub = () => {
			const { state } = useLocation()
			return <p>{`Travellers: ${state?.alertMessage}`}</p>
		}

		// Only the trip read carries photos: an inbox read answered with them would list a conversation with no other member
		const answerTripWith = (files) =>
			vi.fn(async (url) =>
				okJson(
					String(url).includes(`/${DATABASE_PATHS.TRAVELLER('')}`)
						? { files }
						: null,
				),
			)

		const renderWithRoutes = ({ isTraveller = false } = {}) => {
			const reducer = {
				authentication: authenticationReducer,
				travellers: travellersReducer,
				messages: messagesReducer,
			}
			const initial = configureTestStore({ reducer }).getState()
			const store = configureTestStore({
				reducer,
				preloadedState: {
					authentication: {
						...initial.authentication,
						userId: 'ada-uid',
						userEmail: EMAIL,
						emailVerified: true,
						deletingAccount: true,
					},
					travellers: { ...initial.travellers, isTraveller },
					messages: {
						...initial.messages,
						conversations: [{ id: 'c1' }, { id: 'c2' }],
					},
				},
			})
			render(
				<Provider store={store}>
					<MemoryRouter initialEntries={[PATHS.ACCOUNT]}>
						<Routes>
							<Route
								path={PATHS.ACCOUNT}
								element={<Account />}
							/>
							<Route
								path={PATHS.TRAVELLERS}
								element={<TravellersStub />}
							/>
						</Routes>
					</MemoryRouter>
				</Provider>,
			)
			return store
		}

		it('shows the section with its help and button', () => {
			renderPage()

			expect(
				screen.getByRole('heading', {
					level: 2,
					name: ACCOUNT_SETTINGS_CONFIG.DELETE_HEADING,
				}),
			).toBeInTheDocument()
			expect(
				screen.getByText(ACCOUNT_SETTINGS_CONFIG.DELETE_HELP),
			).toBeInTheDocument()
		})

		it.each([
			[false, 'trip:false conversations:0'],
			[true, 'trip:true conversations:2'],
		])(
			'opens the dialog with only what a traveller %s holds',
			(isTraveller, listed) => {
				globalThis.fetch = answerTripWith(['a', 'b'])
				renderWithRoutes({ isTraveller })

				fireEvent.click(
					screen.getByRole('button', {
						name: ACCOUNT_SETTINGS_CONFIG.DELETE_ACCOUNT,
					}),
				)

				expect(screen.getByText(listed)).toBeInTheDocument()
			},
		)

		it('counts the photos when the trip check lands after the dialog opens', async () => {
			globalThis.fetch = answerTripWith(['a', 'b'])
			const store = renderWithRoutes()

			fireEvent.click(
				screen.getByRole('button', {
					name: ACCOUNT_SETTINGS_CONFIG.DELETE_ACCOUNT,
				}),
			)
			expect(screen.getByText('photos:null')).toBeInTheDocument()
			act(() => store.dispatch(setIsTraveller(true)))

			expect(await screen.findByText('photos:2')).toBeInTheDocument()
		})

		it('loads the inbox afresh when the dialog opens', async () => {
			globalThis.fetch = vi.fn(async (url) => ({
				ok: true,
				json: async () =>
					String(url).includes(
						`/${DATABASE_PATHS.USER_CONVERSATIONS('')}`,
					)
						? {
								c1: { otherId: 'x' },
								c2: { otherId: 'x' },
								c3: { otherId: 'x' },
							}
						: String(url).includes(
									`/${DATABASE_PATHS.LEGACY_MESSAGES('')}`,
							  )
							? null
							: { files: ['a'] },
			}))
			renderWithRoutes({ isTraveller: true })

			fireEvent.click(
				screen.getByRole('button', {
					name: ACCOUNT_SETTINGS_CONFIG.DELETE_ACCOUNT,
				}),
			)

			expect(
				await screen.findByText('trip:true conversations:3'),
			).toBeInTheDocument()
		})

		it('lands on Travellers with the notice once the account is gone', async () => {
			renderWithRoutes()

			fireEvent.click(
				screen.getByRole('button', {
					name: ACCOUNT_SETTINGS_CONFIG.DELETE_ACCOUNT,
				}),
			)
			fireEvent.click(
				screen.getByRole('button', { name: 'Finish deleting' }),
			)

			expect(
				await screen.findByText(
					`Travellers: ${ACCOUNT_SETTINGS_CONFIG.ACCOUNT_DELETED}`,
				),
			).toBeInTheDocument()
		})
	})
})
