import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

import { TEST_IDS } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import PullToRefreshIndicator from '@/components/ui/pull-to-refresh-indicator/PullToRefreshIndicator'

const { REFRESHING_HEIGHT, LABEL } = GLOBAL.PULL_TO_REFRESH

describe('<PullToRefreshIndicator />', () => {
	it.each([
		['resting', {}, LABEL.PULL, '0px'],
		['pulling', { distance: 30, isPulling: true }, LABEL.PULL, '30px'],
		[
			'ready',
			{ distance: 80, isPulling: true, isReady: true },
			LABEL.READY,
			'80px',
		],
		[
			'refreshing',
			{ distance: 0, isRefreshing: true },
			LABEL.REFRESHING,
			`${REFRESHING_HEIGHT}px`,
		],
	])('shows the %s label at its height', (_state, props, label, height) => {
		render(<PullToRefreshIndicator {...props} />)

		const root = screen.getByTestId(TEST_IDS.PULL_TO_REFRESH_INDICATOR.ROOT)
		expect(root).toHaveTextContent(label)
		expect(root).toHaveStyle({ height })
		expect(root).toHaveAttribute('aria-hidden', 'true')
	})
})
