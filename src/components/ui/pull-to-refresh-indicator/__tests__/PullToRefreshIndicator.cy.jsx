import { PULL_TO_REFRESH_INDICATOR_SELECTORS } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import PullToRefreshIndicator from '@/components/ui/pull-to-refresh-indicator/PullToRefreshIndicator'

const SURFACE_SUNKEN = 'rgb(20, 19, 15)'
const TEXT_MUTED = 'rgb(181, 175, 159)'
const ACCENT_TEXT = 'rgb(169, 201, 138)'
const NO_ROTATION = 'none'

describe('<PullToRefreshIndicator />', () => {
	it('shows muted words on the sunken surface while pulling', () => {
		cy.mount(
			<PullToRefreshIndicator
				distance={40}
				isPulling
			/>,
		)

		cy.get(PULL_TO_REFRESH_INDICATOR_SELECTORS.ROOT)
			.should('have.css', 'background-color', SURFACE_SUNKEN)
			.and('have.css', 'color', TEXT_MUTED)
			.find('svg')
			.should('have.css', 'rotate', NO_ROTATION)
	})

	it('turns the words accent and the arrow upwards when ready', () => {
		cy.mount(
			<PullToRefreshIndicator
				distance={80}
				isPulling
				isReady
			/>,
		)

		cy.get(PULL_TO_REFRESH_INDICATOR_SELECTORS.ROOT)
			.should('have.css', 'color', ACCENT_TEXT)
			.find('svg')
			.should('have.css', 'rotate', '180deg')
	})

	it('takes no height when closed', () => {
		cy.mount(<PullToRefreshIndicator />)

		cy.get(PULL_TO_REFRESH_INDICATOR_SELECTORS.ROOT).should(($root) => {
			expect($root[0].getBoundingClientRect().height).to.equal(0)
		})
	})

	it('has no axe violations while refreshing', () => {
		cy.mount(<PullToRefreshIndicator isRefreshing />)

		cy.get(PULL_TO_REFRESH_INDICATOR_SELECTORS.ROOT).should(
			'have.css',
			'height',
			`${GLOBAL.PULL_TO_REFRESH.REFRESHING_HEIGHT}px`,
		)
		cy.checkA11y()
	})
})
