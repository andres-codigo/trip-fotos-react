import { TEST_IDS } from '@/constants/test'

import {
	ACCESSIBILITY,
	GLOBAL,
	PAGE_NOT_FOUND_CONFIG,
	PATHS,
} from '@/constants/ui'

import BaseCard from '@/components/ui/card/BaseCard'
import BaseButton from '@/components/ui/button/BaseButton'

const PageNotFound = () => {
	return (
		<main
			id={ACCESSIBILITY.MAIN_CONTENT_ID}
			tabIndex={-1}
			className="mainContainer cardPage text-center"
			data-cy={TEST_IDS.MAIN_CONTAINER}
			data-cy-alt={TEST_IDS.PAGE_NOT_FOUND.CONTAINER}>
			<title>{`${PAGE_NOT_FOUND_CONFIG.DOCUMENT_TITLE} · ${GLOBAL.SITE_NAME}`}</title>
			<BaseCard>
				<h1 className="mt-0 mb-4 text-title font-bold">
					{PAGE_NOT_FOUND_CONFIG.TITLE}
				</h1>
				<p className="text-text-muted">{PAGE_NOT_FOUND_CONFIG.TEXT}</p>
				<BaseButton
					isLink
					modeType="primary"
					to={PATHS.TRAVELLERS}
					data-cy={TEST_IDS.PAGE_NOT_FOUND.ACTION}>
					{PAGE_NOT_FOUND_CONFIG.TRAVELLERS_LABEL}
				</BaseButton>
			</BaseCard>
		</main>
	)
}

export default PageNotFound
