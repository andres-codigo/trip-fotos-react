import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { TRAVELLERS_LIST_CONFIG } from '@/constants/travellers'
import { ACCESSIBILITY, GLOBAL, PAGE_LAYOUT } from '@/constants/ui'

import TravellersList from '@/components/travellers/travellers-list/TravellersList'

import Alerts from '@/components/ui/alerts/Alerts'
import { TEST_IDS } from '@/constants/test'

const Travellers = () => {
	const location = useLocation()
	const [alertMessage, setAlertMessage] = useState(() => {
		// Initialise state from location if available
		const message = location.state?.alertMessage
		return message || null
	})

	useEffect(() => {
		// Clear history state after alert message is set to prevent persistence on refresh
		if (alertMessage) {
			window.history.replaceState({}, document.title)
		}
	}, [alertMessage])

	return (
		<main
			id={ACCESSIBILITY.MAIN_CONTENT_ID}
			tabIndex={-1}
			className={'mainContainer cardPage text-left'}
			data-cy={TEST_IDS.MAIN_CONTAINER}
			data-cy-alt={TEST_IDS.TRAVELLERS.CONTAINER}>
			<title>{`${TRAVELLERS_LIST_CONFIG.TITLE} · ${GLOBAL.SITE_NAME}`}</title>
			{/* No page card: the grid's own cards sit on the page background, capped at 1160px. */}
			<div className={PAGE_LAYOUT.GRID}>
				{alertMessage && (
					<div className="mb-4">
						<Alerts
							message={alertMessage}
							onClose={() => setAlertMessage(null)}
						/>
					</div>
				)}
				<TravellersList />
			</div>
		</main>
	)
}

export default Travellers
