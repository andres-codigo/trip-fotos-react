import { MOCK_CITY_OPTIONS, REMOVABLE_PILL_SELECTORS } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import RemovablePill from '@/components/ui/removable-pill/RemovablePill'

const NAME = MOCK_CITY_OPTIONS[0].label

const mountPill = () =>
	cy.mount(
		<ul className="m-0 flex list-none p-0">
			<RemovablePill
				name={NAME}
				removeLabel={GLOBAL.REMOVE_CITY_LABEL(NAME)}
				onRemove={cy.stub()}
			/>
		</ul>,
	)

describe('<RemovablePill />', () => {
	it('is 44px tall with a 44x44 remove button and the text centred', () => {
		mountPill()

		cy.get(REMOVABLE_PILL_SELECTORS.ROOT).then(($pill) => {
			const pill = $pill[0].getBoundingClientRect()
			expect(pill.height).to.equal(44)

			const text = $pill[0].querySelector('span').getBoundingClientRect()
			const pillCentre = pill.top + pill.height / 2
			const textCentre = text.top + text.height / 2
			expect(Math.abs(textCentre - pillCentre)).to.be.at.most(1)
		})

		cy.get(REMOVABLE_PILL_SELECTORS.REMOVE).then(($button) => {
			const { width, height } = $button[0].getBoundingClientRect()
			expect(width).to.equal(44)
			expect(height).to.equal(44)
		})
	})

	// The global focus ring is 3px wide, 2px outside the control
	it('keeps the remove button focus ring clear of the text', () => {
		mountPill()

		cy.get(REMOVABLE_PILL_SELECTORS.ROOT).then(($pill) => {
			const text = $pill[0].querySelector('span').getBoundingClientRect()
			const button = $pill[0]
				.querySelector('button')
				.getBoundingClientRect()
			expect(button.left - text.right).to.be.at.least(5)
		})
	})

	it('has no axe violations', () => {
		mountPill()

		cy.get(REMOVABLE_PILL_SELECTORS.ROOT).should('be.visible')
		cy.checkA11y()
	})
})
