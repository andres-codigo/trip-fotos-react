import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { TRAVELLERS_WELCOME_CONFIG } from '@/constants/travellers'
import { TRAVELLERS_WELCOME } from '@/constants/test'

// One muted line for logged-out visitors; Sign up itself sits in the header
const TravellersWelcome = ({ className }) => (
	<p
		className={cn('m-0 mb-3 text-text-muted', className)}
		data-cy={TRAVELLERS_WELCOME.ROOT}>
		{TRAVELLERS_WELCOME_CONFIG.TEXT}
	</p>
)

TravellersWelcome.propTypes = {
	className: PropTypes.string,
}

export default TravellersWelcome
