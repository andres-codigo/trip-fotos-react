import TravellersSkeleton from '@/components/travellers/travellers-skeleton/TravellersSkeleton'
import {
	TRAVELLER_SKELETON_SELECTORS,
	TRAVELLERS_SKELETON_SELECTORS,
} from '@/constants/test'
import { VIEWPORTS } from '@/constants/config'
import { GLOBAL } from '@/constants/ui'

// The grid's breakpoints: one column, two from 640px, three from 1024px
const COLUMNS = [
	[GLOBAL.BREAKPOINT.SMALL - 1, 1],
	[GLOBAL.BREAKPOINT.SMALL, 2],
	[GLOBAL.BREAKPOINT.TABLET - 1, 2],
	[GLOBAL.BREAKPOINT.TABLET, 3],
]

describe('<TravellersSkeleton />', () => {
	COLUMNS.forEach(([width, columns]) => {
		it(`lays the card skeletons out ${columns} across at ${width}px`, () => {
			cy.viewport(width, VIEWPORTS.DESKTOP.HEIGHT)
			cy.mount(<TravellersSkeleton />)
			cy.get(TRAVELLERS_SKELETON_SELECTORS.LIST).should('be.visible')
			cy.get(TRAVELLER_SKELETON_SELECTORS.ROOT).should(($cards) => {
				const firstRow = [...$cards].filter(
					(card) =>
						card.getBoundingClientRect().top ===
						$cards[0].getBoundingClientRect().top,
				)
				expect(firstRow).to.have.length(columns)
			})
		})
	})

	it('takes no visible space for the status line', () => {
		cy.mount(<TravellersSkeleton />)
		cy.get(TRAVELLERS_SKELETON_SELECTORS.LOADING).should(($status) =>
			expect($status).to.have.css('position', 'absolute'),
		)
	})
})
