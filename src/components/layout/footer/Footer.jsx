import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'

import { RECAPTCHA } from '@/constants/api'
import { PATHS, PRIVACY_CONFIG } from '@/constants/ui'

import { cn } from '@/utils/cn'
import { TEST_IDS } from '@/constants/test'

function Footer({ className }) {
	return (
		<footer
			className={cn(
				'flex flex-col items-center gap-1 border-x-0 border-t border-b-0 border-solid border-border px-5 py-6',
				className,
			)}
			data-cy={TEST_IDS.FOOTER.SITE_FOOTER}>
			<Link
				to={PATHS.PRIVACY}
				className="inline-block p-3 text-accent-text underline underline-offset-4"
				data-cy={TEST_IDS.FOOTER.PRIVACY_LINK}>
				{PRIVACY_CONFIG.TITLE}
			</Link>
			{/* Stands in for the reCAPTCHA badge, which is hidden; Google allows that only with this line */}
			<p className="m-0 max-w-[36rem] text-center text-xs text-text-muted">
				This site is protected by reCAPTCHA and the Google{' '}
				<a
					href={RECAPTCHA.PRIVACY_URL}
					target="_blank"
					rel="noopener noreferrer"
					className="text-text-muted underline underline-offset-2">
					Privacy Policy
				</a>{' '}
				and{' '}
				<a
					href={RECAPTCHA.TERMS_URL}
					target="_blank"
					rel="noopener noreferrer"
					className="text-text-muted underline underline-offset-2">
					Terms of Service
				</a>{' '}
				apply.
			</p>
		</footer>
	)
}

Footer.propTypes = {
	className: PropTypes.string,
}

export default Footer
