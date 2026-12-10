import { SHEET_SELECTORS } from '@/constants/test'

import BaseSheet from '@/components/ui/sheet/BaseSheet'
import { VIEWPORTS } from '@/constants/config'

const mountSheet = (props = {}) =>
	cy.mount(
		<BaseSheet
			show
			title="Filter by city"
			onClose={cy.stub().as('onClose')}
			footer={<button type="button">Show all</button>}
			{...props}>
			<p>Sheet content</p>
		</BaseSheet>,
	)

describe('<BaseSheet />', () => {
	beforeEach(() => {
		cy.viewport(VIEWPORTS.PHONE.WIDTH, VIEWPORTS.PHONE.HEIGHT)
	})

	describe('Rendering tests', () => {
		it('has no axe violations', () => {
			mountSheet()
			cy.get(SHEET_SELECTORS.ROOT).should('be.visible')
			cy.checkA11y()
		})

		it('sits at the bottom of the viewport', () => {
			mountSheet()
			cy.get(SHEET_SELECTORS.ROOT).should(($sheet) => {
				const rect = $sheet[0].getBoundingClientRect()
				expect(rect.bottom).to.be.closeTo(VIEWPORTS.PHONE.HEIGHT, 1)
			})
		})
	})

	describe('Swipe to close', () => {
		const touchAt = (clientY) => {
			const point = { identifier: 0, clientX: 195, clientY }
			return { touches: [point], changedTouches: [point] }
		}

		it('slides with a downward touch swipe on the handle and closes past a quarter of its height', () => {
			mountSheet()
			cy.get(SHEET_SELECTORS.DRAG_HANDLE)
				.trigger('touchstart', touchAt(500))
				.trigger('touchmove', touchAt(560))
			cy.get(SHEET_SELECTORS.ROOT).should(($sheet) => {
				expect($sheet[0].style.transform).to.equal('translateY(60px)')
			})
			cy.get(SHEET_SELECTORS.ROOT).then(($sheet) => {
				const pastThreshold = 500 + $sheet[0].offsetHeight / 4 + 10
				cy.get(SHEET_SELECTORS.DRAG_HANDLE)
					.trigger('touchmove', touchAt(pastThreshold))
					.trigger('touchend', { touches: [], changedTouches: [] })
			})
			cy.get('@onClose').should('have.been.calledOnce')
		})
	})
})
