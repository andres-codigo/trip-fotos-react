import { useEffect, useRef, Suspense } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
	Routes,
	Route,
	Navigate,
	matchPath,
	useNavigate,
	useLocation,
	createBrowserRouter,
	RouterProvider,
	useInRouterContext,
	useParams,
} from 'react-router-dom'

import { PATHS } from '@/constants/ui'

import {
	authActions,
	selectAwaitingVerification,
	selectDeletingAccount,
	selectEmailVerified,
	selectIsAuthenticated,
	selectLoggingOut,
	selectSessionChecked,
	selectUserId,
	watchSession,
} from '@/store/slices/authenticationSlice'
import { checkIsTraveller } from '@/store/slices/travellersSlice'

import { conversationId } from '@/utils/conversationId'
import useScrollToTopOnNavigate from '@/utils/useScrollToTopOnNavigate'
import lazyPage from '@/utils/lazyPage'

import LoadingFallback from '@/components/common/loading-fallback/LoadingFallback'
import AppErrorScreen from '@/components/common/app-error-screen/AppErrorScreen'

import SkipLink from '@/components/layout/skip-link/SkipLink'
import Header from '@/components/layout/header/Header'
import VerifyEmailStrip from '@/components/layout/verify-email-strip/VerifyEmailStrip'
import Footer from '@/components/layout/footer/Footer'
import TabBar from '@/components/layout/tab-bar/TabBar'
import MessagesPageSkeleton from '@/components/messages/messages-page-skeleton/MessagesPageSkeleton'
import TravellersPageSkeleton from '@/components/travellers/travellers-page-skeleton/TravellersPageSkeleton'

const loadAuthentication = () => import('@/pages/authentication/Authentication')
const loadRegister = () => import('@/pages/register/Register')
const loadTravellers = () => import('@/pages/travellers/Travellers')
const loadTravellerDetail = () =>
	import('@/pages/traveller-detail/TravellerDetail')
const loadMessages = () => import('@/pages/messages/Messages')

const Authentication = lazyPage(loadAuthentication)
const Register = lazyPage(loadRegister)
const Travellers = lazyPage(loadTravellers)
const TravellerDetail = lazyPage(loadTravellerDetail)
const EditTrip = lazyPage(() => import('@/pages/edit-trip/EditTrip'))
const Messages = lazyPage(loadMessages)
const Privacy = lazyPage(() => import('@/pages/privacy/Privacy'))
const AuthAction = lazyPage(() => import('@/pages/auth-action/AuthAction'))
const Account = lazyPage(() => import('@/pages/account/Account'))
import PageNotFound from '@/pages/page-not-found/PageNotFound'

// The pages the header and tab bar link to (My trip is the detail page), so a tap on one does not wait for its code
const NAV_PAGES = [
	loadTravellers,
	loadMessages,
	loadTravellerDetail,
	loadRegister,
	loadAuthentication,
]

// Fetched once the browser is idle after the first paint, so the prefetch never competes with the page being opened; a failed fetch is retried by the route itself
const prefetchNavPages = () => {
	const prefetch = () => NAV_PAGES.forEach((load) => load().catch(() => {}))

	if ('requestIdleCallback' in window) {
		const id = window.requestIdleCallback(prefetch)
		return () => window.cancelIdleCallback(id)
	}
	const id = window.setTimeout(prefetch, 0)
	return () => window.clearTimeout(id)
}

const PUBLIC_PATHS = [
	PATHS.HOME,
	PATHS.AUTHENTICATION,
	PATHS.TRAVELLERS,
	PATHS.PRIVACY,
	PATHS.PAGE_NOT_FOUND,
]

const PROTECTED_PATHS = [
	PATHS.REGISTER,
	PATHS.MESSAGES,
	PATHS.MESSAGE_THREAD,
	PATHS.TRAVELLER_DETAIL,
	PATHS.CONTACT_TRAVELLER,
	PATHS.EDIT_TRAVELLER,
	PATHS.ACCOUNT,
]

// Login shows Check your inbox, the action page its own card and Account its own Send the link again; the rest carry a note in place of the action, which says the same
const NO_STRIP_PATHS = [
	PATHS.AUTHENTICATION,
	PATHS.AUTH_ACTION,
	PATHS.REGISTER,
	PATHS.EDIT_TRAVELLER,
	PATHS.MESSAGE_THREAD,
	PATHS.ACCOUNT,
]

const isProtectedPath = (pathname) =>
	!PUBLIC_PATHS.includes(pathname) &&
	PROTECTED_PATHS.some((path) => matchPath(path, pathname))

// The Contact page went when Message started opening the thread; old links land on the conversation
function ContactTravellerRedirect() {
	const { id } = useParams()
	const userId = useSelector(selectUserId)

	if (!userId) return null

	return (
		<Navigate
			to={
				id === userId
					? `${PATHS.TRAVELLERS}/${id}`
					: `${PATHS.MESSAGES}/${conversationId(userId, id)}`
			}
			replace
		/>
	)
}

function AppRoutes() {
	const dispatch = useDispatch()
	const navigate = useNavigate()
	const location = useLocation()

	const isLoggedIn = useSelector(selectIsAuthenticated)
	const sessionChecked = useSelector(selectSessionChecked)
	const userId = useSelector(selectUserId)
	const awaitingVerification = useSelector(selectAwaitingVerification)
	const emailVerified = useSelector(selectEmailVerified)
	const deletingAccount = useSelector(selectDeletingAccount)
	const loggingOut = useSelector(selectLoggingOut)

	// Below 1024px the thread screen docks its reply box at the bottom edge, where the tab bar and footer would sit
	const isThreadScreen = Boolean(
		matchPath(PATHS.MESSAGE_THREAD, location.pathname),
	)

	const showVerifyStrip =
		isLoggedIn &&
		!emailVerified &&
		!awaitingVerification &&
		!NO_STRIP_PATHS.some((path) => matchPath(path, location.pathname))

	useScrollToTopOnNavigate()

	// Returns the unsubscribe, so the listener stops with the app
	useEffect(() => dispatch(watchSession()), [dispatch])

	const hadSession = useRef(false)

	// Registration lives in the database, not the session, so a new device or cleared storage would otherwise count as a non-traveller
	useEffect(() => {
		if (userId) {
			dispatch(checkIsTraveller(userId))
		}
	}, [userId, dispatch])

	useEffect(prefetchNavPages, [])

	// A session that ends without the Log out button (revoked, refused by the database, or logged out in another tab) still lands on the login page; a protected page is handled below, with its redirect back. The action page signs out itself after an email change and offers its own Log in
	useEffect(() => {
		if (userId) {
			hadSession.current = true
			return
		}
		if (!hadSession.current) return
		hadSession.current = false

		// A deleted account's page lands on Travellers itself, and the Log out button on the login page
		if (deletingAccount || loggingOut) return

		if (
			location.pathname !== PATHS.AUTHENTICATION &&
			location.pathname !== PATHS.AUTH_ACTION &&
			!isProtectedPath(location.pathname)
		) {
			navigate(PATHS.AUTHENTICATION)
		}
	}, [userId, deletingAccount, loggingOut, location.pathname, navigate])

	// A signed-in user has no use for the login form, unless it shows Check your inbox: after sign-up, or for an unverified account that reloads (the login page swaps to it after this runs); the login page honours the same redirect target
	useEffect(() => {
		if (
			isLoggedIn &&
			emailVerified &&
			!awaitingVerification &&
			location.pathname === PATHS.AUTHENTICATION
		) {
			const redirectUrl =
				new URLSearchParams(location.search).get('redirect') ||
				PATHS.TRAVELLERS
			navigate(redirectUrl, { replace: true })
		}
	}, [
		isLoggedIn,
		emailVerified,
		awaitingVerification,
		location.pathname,
		location.search,
		navigate,
	])

	// Check your inbox only lives on the login page; leaving the flag set elsewhere (moving on once verified) would show a signed-in traveller the signed-out header
	useEffect(() => {
		if (
			awaitingVerification &&
			location.pathname !== PATHS.AUTHENTICATION
		) {
			dispatch(authActions.clearAwaitingVerification())
		}
	}, [awaitingVerification, location.pathname, dispatch])

	// The navigation can render after the session ends, so the flag stays until the deleted account's page has left the protected path
	useEffect(() => {
		if (
			deletingAccount &&
			!isLoggedIn &&
			!isProtectedPath(location.pathname)
		) {
			dispatch(authActions.accountDeletionEnded())
		}
	}, [deletingAccount, isLoggedIn, location.pathname, dispatch])

	// The session clears before the router applies the Log out button's move, so the protected page renders signed out first
	useEffect(() => {
		if (loggingOut && !isProtectedPath(location.pathname)) {
			dispatch(authActions.logoutEnded())
		}
	}, [loggingOut, location.pathname, dispatch])

	// Waits for the SDK to confirm or rule out a saved session, so a reload of a protected page does not send a signed-in traveller to log in
	useEffect(() => {
		if (
			sessionChecked &&
			!isLoggedIn &&
			!deletingAccount &&
			!loggingOut &&
			isProtectedPath(location.pathname)
		) {
			// Logging in returns the visitor to the page they asked for, such as a trip from the public list
			navigate(
				`${PATHS.AUTHENTICATION}?redirect=${encodeURIComponent(location.pathname)}`,
				{ replace: true },
			)
		}
	}, [
		sessionChecked,
		isLoggedIn,
		deletingAccount,
		loggingOut,
		location.pathname,
		navigate,
	])

	return (
		<>
			{location.pathname !== PATHS.PAGE_NOT_FOUND && (
				<link
					rel="canonical"
					href={window.location.origin + location.pathname}
				/>
			)}
			<SkipLink />
			<Header />
			{showVerifyStrip && <VerifyEmailStrip />}
			{/* Travellers and Messages have their own boundary, whose skeleton matches the page; the rest share the spinner */}
			<Suspense fallback={<LoadingFallback />}>
				<Routes>
					<Route
						path={PATHS.HOME}
						element={
							<Navigate
								to={PATHS.TRAVELLERS}
								replace
							/>
						}
					/>
					<Route
						path={PATHS.AUTHENTICATION}
						element={<Authentication />}
					/>
					<Route
						path={PATHS.REGISTER}
						element={<Register />}
					/>
					<Route
						path={PATHS.TRAVELLERS}
						element={
							<Suspense fallback={<TravellersPageSkeleton />}>
								<Travellers />
							</Suspense>
						}
					/>
					<Route
						path={PATHS.TRAVELLER_DETAIL}
						element={<TravellerDetail />}
					/>
					<Route
						path={PATHS.CONTACT_TRAVELLER}
						element={<ContactTravellerRedirect />}
					/>
					<Route
						path={PATHS.EDIT_TRAVELLER}
						element={<EditTrip />}
					/>
					{/* One route for the list and its threads, so moving between them keeps the page (and its Undo toast) */}
					<Route
						path={`${PATHS.MESSAGES}/:conversationId?`}
						element={
							<Suspense fallback={<MessagesPageSkeleton />}>
								<Messages />
							</Suspense>
						}
					/>
					<Route
						path={PATHS.AUTH_ACTION}
						element={<AuthAction />}
					/>
					<Route
						path={PATHS.ACCOUNT}
						element={<Account />}
					/>
					<Route
						path={PATHS.PRIVACY}
						element={<Privacy />}
					/>
					<Route
						path={PATHS.PAGE_NOT_FOUND}
						element={<PageNotFound />}
					/>
					<Route
						path="*"
						element={
							<Navigate
								to={PATHS.PAGE_NOT_FOUND}
								replace
							/>
						}
					/>
				</Routes>
			</Suspense>
			<Footer className={isThreadScreen ? 'max-lg:hidden' : undefined} />
			<TabBar className={isThreadScreen ? 'mobile:hidden' : undefined} />
		</>
	)
}

let browserRouter

// A data router, so Register and Edit your trip can block a navigation with unsaved changes; the routes stay in AppRoutes as descendant routes
const getBrowserRouter = () => {
	browserRouter ??= createBrowserRouter([
		{ path: '*', element: <AppRoutes />, errorElement: <AppErrorScreen /> },
	])
	return browserRouter
}

export default function App() {
	const inRouter = useInRouterContext()

	return inRouter ? (
		<AppRoutes />
	) : (
		<RouterProvider router={getBrowserRouter()} />
	)
}
