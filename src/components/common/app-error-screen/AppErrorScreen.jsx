import PropTypes from 'prop-types'

import { ACCESSIBILITY, APP_ERROR_CONFIG, GLOBAL, PATHS } from '@/constants/ui'

import { cn } from '@/utils/cn'

import BaseCard from '@/components/ui/card/BaseCard'
import BaseButton from '@/components/ui/button/BaseButton'

// Replaces the whole app, so it uses no store and every way on is a full page load, which fetches the latest build
const AppErrorScreen = ({ className }) => {
	return (
		<div className={cn(className)}>
			<header
				className="fixed z-header flex h-header w-full items-center bg-header pr-[env(safe-area-inset-right,0px)] pl-[env(safe-area-inset-left,0px)]"
				role="banner"
				aria-label={GLOBAL.SITE_HEADER_LABEL}>
				<p className="my-[0.67em] text-brand font-bold">
					<a
						href={PATHS.TRAVELLERS}
						className="m-0 px-5 py-3 text-on-header">
						{GLOBAL.SITE_NAME}
					</a>
				</p>
			</header>
			<main
				id={ACCESSIBILITY.MAIN_CONTENT_ID}
				tabIndex={-1}
				className="mainContainer cardPage text-center">
				<title>{`${APP_ERROR_CONFIG.DOCUMENT_TITLE} · ${GLOBAL.SITE_NAME}`}</title>
				<BaseCard>
					<h1 className="mt-0 mb-4 text-title font-bold">
						{APP_ERROR_CONFIG.TITLE}
					</h1>
					<p className="text-text-muted">{APP_ERROR_CONFIG.TEXT}</p>
					<div className="flex flex-wrap justify-center gap-3">
						<BaseButton
							type="button"
							modeType="primary"
							onClick={() => window.location.reload()}>
							{APP_ERROR_CONFIG.RELOAD_LABEL}
						</BaseButton>
						<BaseButton
							isLink
							modeType="outline"
							to={PATHS.TRAVELLERS}
							reloadDocument>
							{APP_ERROR_CONFIG.TRAVELLERS_LABEL}
						</BaseButton>
					</div>
				</BaseCard>
			</main>
		</div>
	)
}

AppErrorScreen.propTypes = {
	className: PropTypes.string,
}

export default AppErrorScreen
