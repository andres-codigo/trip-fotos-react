import { ACCESSIBILITY } from '@/constants/ui'
import { TEST_IDS } from '@/constants/test'

// Kept off-screen rather than display: none so it stays in the tab order
function SkipLink() {
	return (
		<a
			href={`#${ACCESSIBILITY.MAIN_CONTENT_ID}`}
			className="absolute top-[-100vh] left-4 z-skip-link bg-surface px-4 py-3 font-bold text-accent-text focus:top-4 focus:outline-3 focus:outline-offset-2 focus:outline-focus"
			data-cy={TEST_IDS.SKIP_LINK}>
			Skip to main content
		</a>
	)
}

export default SkipLink
