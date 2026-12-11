import FilterSkeleton from '@/components/travellers/filter-skeleton/FilterSkeleton'
import { FILTER_SKELETON_SELECTORS } from '@/constants/test'
import { VIEWPORTS } from '@/constants/config'
import { GLOBAL } from '@/constants/ui'

const height = ($element) => $element[0].getBoundingClientRect().height

describe('<FilterSkeleton />', () => {
	// 768px is the last width with the sheet trigger, as in TravellerFilter
	it('shows the full-width 44px trigger bar at 768px and not the inline row', () => {
		cy.viewport(GLOBAL.BREAKPOINT.MOBILE, VIEWPORTS.DESKTOP.HEIGHT)
		cy.mount(<FilterSkeleton />)
		cy.get(FILTER_SKELETON_SELECTORS.INLINE).should('not.be.visible')
		cy.get(FILTER_SKELETON_SELECTORS.TRIGGER)
			.should('be.visible')
			.and(($bar) => {
				expect(height($bar)).to.equal(44)
				expect($bar[0].getBoundingClientRect().width).to.equal(
					$bar[0].parentElement.getBoundingClientRect().width,
				)
			})
	})

	// The loaded filter is one 44px row of pills and a 20px status line, logged in or out
	;[false, true].forEach((isPublic) => {
		it(`draws one row of 44px pill shapes from 769px, the same height ${isPublic ? 'logged out' : 'logged in'}`, () => {
			cy.viewport(GLOBAL.BREAKPOINT.MOBILE + 1, VIEWPORTS.DESKTOP.HEIGHT)
			cy.mount(<FilterSkeleton isPublic={isPublic} />)
			cy.get(FILTER_SKELETON_SELECTORS.TRIGGER).should('not.be.visible')
			cy.get(FILTER_SKELETON_SELECTORS.INLINE)
				.should('be.visible')
				.and(($inline) => expect(height($inline)).to.equal(72))
				.find(FILTER_SKELETON_SELECTORS.PILL)
				.should('have.length', isPublic ? 1 : 4)
				.each(($pill) => expect(height($pill)).to.equal(44))
		})
	})
})
