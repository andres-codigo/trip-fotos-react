import { Suspense } from 'react'
import { useSelector } from 'react-redux'
import { Link, useLocation } from 'react-router-dom'

import { API_DATABASE } from '@/constants/api'
import { AUTH_FORM_CONFIG } from '@/constants/auth'
import { GLOBAL, PATHS } from '@/constants/ui'

import {
	selectAwaitingVerification,
	selectIsAuthenticated,
	selectSessionChecked,
} from '@/store/slices/authenticationSlice'

import BaseButton from '@/components/ui/button/BaseButton'
import lazyPage from '@/utils/lazyPage'
import { TEST_IDS } from '@/constants/test'

const MainNav = lazyPage(() => import('@/components/layout/main-nav/MainNav'))

// The Authentication page reads this param and opens on its sign-up form
const SIGNUP_PATH = `${PATHS.AUTHENTICATION}?${AUTH_FORM_CONFIG.MODE_PARAM}=${API_DATABASE.AUTH_SIGNUP_MODE}`

function Header() {
	// A new account on Check your inbox is shown the signed-out chrome, so its only ways on are in the card
	const isAuthenticated = useSelector(selectIsAuthenticated)
	const awaitingVerification = useSelector(selectAwaitingVerification)
	const isLoggedIn = isAuthenticated && !awaitingVerification
	// Hidden while a saved session is restored, so a signed-in traveller is not offered Log in on every reload
	const sessionChecked = useSelector(selectSessionChecked)
	const { pathname } = useLocation()
	// Travellers is public, so a logged-out visitor needs Log in and Sign up on every page but the login form and the email-link page, which offers its own next step
	const showLogIn =
		sessionChecked &&
		!isLoggedIn &&
		pathname !== PATHS.AUTHENTICATION &&
		pathname !== PATHS.AUTH_ACTION
	return (
		<header
			className="fixed z-header flex h-header w-full items-center justify-between border-b border-border bg-header pr-[env(safe-area-inset-right,0px)] pl-[env(safe-area-inset-left,0px)]"
			role="banner"
			aria-label={GLOBAL.SITE_HEADER_LABEL}>
			<p
				className="my-[0.67em] text-brand font-bold"
				data-cy={TEST_IDS.HEADER.SITE_HEADER_TITLE_LINK}>
				<Link
					to={PATHS.TRAVELLERS}
					className="m-0 px-5 py-3 text-on-header"
					aria-label={GLOBAL.HOME_LINK_LABEL}>
					Trip Fotos
				</Link>
			</p>
			<Suspense fallback={null}>
				<MainNav isLoggedIn={isLoggedIn} />
			</Suspense>
			{showLogIn && (
				// 16px side padding on both, so the pair fits beside the brand at 375px
				<div className="mr-4 flex items-center gap-2 mobile:mr-2">
					<BaseButton
						isLink
						to={PATHS.AUTHENTICATION}
						modeType="outline"
						className="px-4"
						data-cy={TEST_IDS.HEADER.LOG_IN}>
						{AUTH_FORM_CONFIG.LOGIN_TITLE}
					</BaseButton>
					<BaseButton
						isLink
						to={SIGNUP_PATH}
						modeType="primary"
						className="px-4"
						data-cy={TEST_IDS.HEADER.SIGN_UP}>
						{AUTH_FORM_CONFIG.SIGN_UP}
					</BaseButton>
				</div>
			)}
		</header>
	)
}

export default Header
