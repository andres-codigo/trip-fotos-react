import {
	act,
	render,
	screen,
	fireEvent,
	waitFor,
	within,
} from '@testing-library/react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { Provider } from 'react-redux'
import configureTestStore from '@/testUtils/configureTestStore'
import {
	createMemoryRouter,
	RouterProvider,
	useNavigate,
} from 'react-router-dom'

import { registerTraveller } from '@/store/slices/travellersSlice'
import { REQUEST_STATUS } from '@/constants/api'
import {
	DISCARD_CHANGES_DIALOG,
	TEST_IDS,
	VERIFY_EMAIL_NOTE,
} from '@/constants/test'
import { VERIFY_EMAIL_PROMPT_CONFIG } from '@/constants/auth'
import { GLOBAL, PATHS } from '@/constants/ui'
import {
	DISCARD_CHANGES_CONFIG,
	TRAVELLER_REGISTRATION_SUCCESS_MESSAGE,
	TRAVELLER_REGISTRATION_TEXT,
} from '@/constants/travellers'

import Register from '@/pages/register/Register'

// Mock react-router-dom's useNavigate
vi.mock('react-router-dom', async (importOriginal) => {
	const actual = await importOriginal()
	return {
		...actual,
		useNavigate: vi.fn(),
	}
})

// Mock travellersSlice
vi.mock('@/store/slices/travellersSlice', async (importOriginal) => {
	const actual = await importOriginal()
	return {
		...actual,
		registerTraveller: vi.fn(),
	}
})

vi.mock(
	'@/components/forms/traveller-registration/TravellerRegistrationForm',
	() => ({
		default: ({ isLoading, onSubmit, onDirtyChange }) => (
			<div
				data-cy={TEST_IDS.REGISTER.FORM}
				data-loading={isLoading ? 'true' : 'false'}>
				<button onClick={() => onDirtyChange(true)}>Mock Change</button>
				<button onClick={() => onSubmit({ firstName: 'Test' })}>
					Mock Submit
				</button>
				<button
					onClick={() =>
						onSubmit({
							firstName: 'Test',
							files: [{ name: 'a.jpg' }],
						})
					}>
					Mock Submit With Photos
				</button>
			</div>
		),
	}),
)

const createMockStore = (initialState, emailVerified = true) => {
	return configureTestStore({
		reducer: {
			authentication: (
				state = {
					emailVerified,
					userEmail: 'me@example.com',
					userId: 'me',
				},
			) => state,
			travellers: (
				state = {
					status: REQUEST_STATUS.IDLE,
					error: null,
					uploadProgress: null,
				},
			) => state,
		},
		preloadedState: initialState,
	})
}

describe('Register', () => {
	let store
	const mockNavigate = vi.fn()

	beforeEach(() => {
		store = createMockStore({
			travellers: {
				status: REQUEST_STATUS.IDLE,
				error: null,
			},
		})
		store.dispatch = vi.fn()
		useNavigate.mockReturnValue(mockNavigate)
		// Default registerTraveller implementation to allow unwrap
		registerTraveller.mockReturnValue({ type: 'test' })

		vi.clearAllMocks()
	})

	const submit = () =>
		fireEvent.click(screen.getByRole('button', { name: 'Mock Submit' }))
	const getForm = () => screen.getByTestId(TEST_IDS.REGISTER.FORM)

	const renderRegister = () => {
		render(
			<Provider store={store}>
				<RouterProvider
					router={createMemoryRouter([
						{ path: PATHS.HOME, element: <Register /> },
					])}
				/>
			</Provider>,
		)
	}

	it('renders the idle form inside <main>', () => {
		renderRegister()

		const main = screen.getByRole('main')
		expect(main).toHaveAttribute('data-cy', TEST_IDS.MAIN_CONTAINER)
		expect(main).toHaveAttribute('data-cy-alt', TEST_IDS.REGISTER.CONTAINER)
		expect(getForm()).toHaveAttribute('data-loading', 'false')
	})

	it('shows the verify note instead of the form for an unverified account', () => {
		store = createMockStore(
			{ travellers: { status: REQUEST_STATUS.IDLE, error: null } },
			false,
		)
		renderRegister()

		expect(screen.getByTestId(VERIFY_EMAIL_NOTE.ROOT)).toHaveTextContent(
			VERIFY_EMAIL_PROMPT_CONFIG.REGISTER_NOTE,
		)
		expect(
			screen.queryByTestId(TEST_IDS.REGISTER.FORM),
		).not.toBeInTheDocument()
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: TRAVELLER_REGISTRATION_TEXT.FORM_TITLE,
			}),
		).toBeInTheDocument()
	})

	describe('Upload progress', () => {
		const submitWhilePending = async (
			uploadProgress,
			buttonName = 'Mock Submit',
		) => {
			store = createMockStore({
				travellers: {
					status: REQUEST_STATUS.LOADING,
					error: null,
					uploadProgress,
				},
			})
			store.dispatch = vi
				.fn()
				.mockReturnValue({ unwrap: () => new Promise(() => {}) })
			renderRegister()
			fireEvent.click(screen.getByRole('button', { name: buttonName }))
			await screen.findByTestId(TEST_IDS.REGISTER.REGISTERING_DIALOG)
		}

		it('says what is happening once, beside the spinner, with no photos to upload', async () => {
			await submitWhilePending(null)

			expect(
				screen.getByTestId(TEST_IDS.REGISTER.REGISTERING_DIALOG),
			).toHaveTextContent(
				`${GLOBAL.SAVING_DIALOG.MESSAGE}${GLOBAL.SAVING_DIALOG.SAVING}`,
			)
			expect(
				screen.getByTestId(TEST_IDS.SPINNER.CONTAINER),
			).toBeInTheDocument()
			expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
		})

		it('says the photos are being prepared before the upload starts', async () => {
			await submitWhilePending(null, 'Mock Submit With Photos')

			expect(
				screen.getByTestId(TEST_IDS.SPINNER.CONTAINER),
			).toHaveTextContent(GLOBAL.SAVING_DIALOG.PREPARING_PHOTOS)
		})

		it('goes back to the spinner while the record saves after the uploads finish', async () => {
			await submitWhilePending(
				{ uploadedFiles: 1, totalFiles: 1, percent: 100 },
				'Mock Submit With Photos',
			)

			expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
			expect(
				screen.getByTestId(TEST_IDS.SPINNER.CONTAINER),
			).toHaveTextContent(GLOBAL.SAVING_DIALOG.SAVING)
		})

		it('shows the progress bar and file count once uploading', async () => {
			await submitWhilePending({
				uploadedFiles: 2,
				totalFiles: 5,
				percent: 45,
			})

			expect(screen.getByRole('progressbar')).toHaveAttribute(
				'value',
				'45',
			)
			expect(
				screen.getByText('Uploading photos: 2 of 5 done (45%)'),
			).toBeInTheDocument()
			expect(
				screen.queryByTestId(TEST_IDS.SPINNER.CONTAINER),
			).not.toBeInTheDocument()
		})
	})

	describe('Behaviour tests', () => {
		it('registers, keeps the form busy while the upload is pending, and navigates with the saved alert once it resolves', async () => {
			let resolveUpload
			store.dispatch.mockReturnValue({
				unwrap: () =>
					new Promise((resolve) => {
						resolveUpload = resolve
					}),
			})

			renderRegister()
			submit()

			await screen.findByTestId(TEST_IDS.REGISTER.REGISTERING_DIALOG)
			expect(registerTraveller).toHaveBeenCalledWith({
				firstName: 'Test',
			})
			expect(getForm()).toHaveAttribute('data-loading', 'true')
			expect(mockNavigate).not.toHaveBeenCalled()

			resolveUpload({})

			await waitFor(() =>
				expect(mockNavigate).toHaveBeenCalledExactlyOnceWith(
					PATHS.TRAVELLERS,
					{
						state: {
							alertMessage:
								TRAVELLER_REGISTRATION_SUCCESS_MESSAGE,
						},
					},
				),
			)
			expect(
				screen.queryByTestId(TEST_IDS.REGISTER.REGISTERING_DIALOG),
			).not.toBeInTheDocument()
			expect(getForm()).toHaveAttribute('data-loading', 'false')
		})

		it('shows the error, frees the form and closes the error when the upload fails part-way', async () => {
			const errorMsg = 'Upload interrupted'
			let rejectUpload
			store = createMockStore({
				travellers: {
					status: REQUEST_STATUS.LOADING,
					error: null,
					uploadProgress: {
						uploadedFiles: 1,
						totalFiles: 3,
						percent: 33,
					},
				},
			})
			store.dispatch = vi.fn().mockReturnValue({
				unwrap: () =>
					new Promise((_, reject) => {
						rejectUpload = reject
					}),
			})

			renderRegister()
			submit()
			await screen.findByTestId(TEST_IDS.REGISTER.REGISTERING_DIALOG)
			expect(screen.getByRole('progressbar')).toBeInTheDocument()

			rejectUpload(errorMsg)

			expect(
				await screen.findByTestId(TEST_IDS.REGISTER.ERROR_DIALOG),
			).toHaveTextContent(errorMsg)
			expect(
				screen.queryByTestId(TEST_IDS.REGISTER.REGISTERING_DIALOG),
			).not.toBeInTheDocument()
			expect(getForm()).toHaveAttribute('data-loading', 'false')
			expect(mockNavigate).not.toHaveBeenCalled()

			fireEvent.click(screen.getByRole('button', { name: /close/i }))
			await waitFor(() =>
				expect(
					screen.queryByTestId(TEST_IDS.REGISTER.ERROR_DIALOG),
				).not.toBeInTheDocument(),
			)
		})
	})

	describe('Unsaved changes', () => {
		const TRAVELLERS_PAGE = 'Travellers page'

		const renderWithRouter = () => {
			const router = createMemoryRouter([
				{ path: PATHS.HOME, element: <Register /> },
				{ path: PATHS.TRAVELLERS, element: <p>{TRAVELLERS_PAGE}</p> },
			])
			render(
				<Provider store={store}>
					<RouterProvider router={router} />
				</Provider>,
			)
			return router
		}
		const change = () =>
			fireEvent.click(screen.getByRole('button', { name: 'Mock Change' }))

		it('leaves at once with nothing entered', async () => {
			const router = renderWithRouter()
			act(() => {
				router.navigate(PATHS.TRAVELLERS)
			})

			expect(await screen.findByText(TRAVELLERS_PAGE)).toBeInTheDocument()
		})

		it('asks before leaving what was entered, and Discard leaves', async () => {
			const router = renderWithRouter()
			change()
			act(() => {
				router.navigate(PATHS.TRAVELLERS)
			})

			const dialog = await screen.findByTestId(
				DISCARD_CHANGES_DIALOG.ROOT,
			)
			expect(dialog).toHaveTextContent(
				DISCARD_CHANGES_CONFIG.REGISTER_MESSAGE,
			)
			fireEvent.click(
				within(dialog).getByTestId(DISCARD_CHANGES_DIALOG.DISCARD),
			)
			expect(await screen.findByText(TRAVELLERS_PAGE)).toBeInTheDocument()
		})

		it('lets the move to Travellers through while registering', async () => {
			store.dispatch.mockReturnValue({
				unwrap: () => new Promise(() => {}),
			})
			const router = renderWithRouter()
			change()
			submit()
			await screen.findByTestId(TEST_IDS.REGISTER.REGISTERING_DIALOG)
			act(() => {
				router.navigate(PATHS.TRAVELLERS)
			})

			expect(await screen.findByText(TRAVELLERS_PAGE)).toBeInTheDocument()
			expect(
				screen.queryByTestId(DISCARD_CHANGES_DIALOG.ROOT),
			).not.toBeInTheDocument()
		})
	})
})
