import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { TRAVELLER_CARD_HEAD } from '@/constants/test'

import TripSummary from '@/components/travellers/trip-summary/TripSummary'
import YouTag from '@/components/travellers/you-tag/YouTag'
import InitialsAvatar from '@/components/ui/avatar/InitialsAvatar'

const TITLE_CLASSES = {
	h1: 'mb-2.5 text-2xl leading-[1.2]',
	h3: 'mb-0 text-[1.1875rem] leading-[1.2]',
}

// Shared head of a trip, on the Travellers cards (signed-in and public) and Traveller detail: the traveller as a byline, then the trip's title as the heading
// Two grid items: the bylines in a row of cards stay level, and the title shares its row with what follows it (children), so a one-line title leaves no gap above its description
const TravellerCardHead = ({
	name,
	title,
	titleAs: Title = 'h3',
	isOwn = false,
	tripStart,
	tripEnd,
	daysInCity,
	profileLine = '',
	nameDataCy,
	titleDataCy,
	tripDataCy,
	profileDataCy,
	children,
}) => (
	<>
		<div
			className="flex items-center gap-3"
			data-cy={TRAVELLER_CARD_HEAD.ROOT}>
			<InitialsAvatar name={name} />
			<div className="flex min-w-0 flex-col gap-px">
				<p
					className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.9375rem] leading-[1.3] font-medium break-words text-text"
					data-cy={nameDataCy}>
					{name}
					{isOwn && <YouTag />}
				</p>
				<TripSummary
					tripStart={tripStart}
					tripEnd={tripEnd}
					daysInCity={daysInCity}
					className="text-[0.8125rem] leading-[1.35]"
					data-cy={tripDataCy}
				/>
				{profileLine && (
					<p
						className="m-0 text-[0.8125rem] leading-[1.35] text-text-muted"
						data-cy={profileDataCy}>
						{profileLine}
					</p>
				)}
			</div>
		</div>
		<div>
			<Title
				className={cn(
					'mt-3.5 font-bold break-words',
					TITLE_CLASSES[Title],
				)}
				data-cy={titleDataCy}>
				{title}
			</Title>
			{children}
		</div>
	</>
)

TravellerCardHead.propTypes = {
	name: PropTypes.string.isRequired,
	title: PropTypes.string.isRequired,
	titleAs: PropTypes.oneOf(['h1', 'h3']),
	isOwn: PropTypes.bool,
	tripStart: PropTypes.string,
	tripEnd: PropTypes.string,
	daysInCity: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
	// Home country and languages, on the signed-in cards and the detail page
	profileLine: PropTypes.string,
	nameDataCy: PropTypes.string,
	titleDataCy: PropTypes.string,
	tripDataCy: PropTypes.string,
	profileDataCy: PropTypes.string,
	children: PropTypes.node,
}

export default TravellerCardHead
