import { MOCK_CITY_OPTIONS, REMOVABLE_PILL_SELECTORS } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import RemovablePill from '@/components/ui/removable-pill/RemovablePill'

const NAME = MOCK_CITY_OPTIONS[0].label

const mountPill = () =>
	cy.mount(
		// Padded, so the tap area round the button is inside the viewport
		<ul className="m-0 flex list-none p-4">
			<RemovablePill
				name={NAME}
				removeLabel={GLOBAL.REMOVE_CITY_LABEL(NAME)}
				onRemove={cy.stub()}
			/>
		</ul>,
	)

describe('<RemovablePill />', () => {
	it('is 32px tall with a 32x32 remove button and the text centred', () => {
		mountPill()

		cy.get(REMOVABLE_PILL_SELECTORS.ROOT).then(($pill) => {
			const pill = $pill[0].getBoundingClientRect()
			expect(pill.height).to.equal(32)

			const text = $pill[0].querySelector('span').getBoundingClientRect()
			const pillCentre = pill.top + pill.height / 2
			const textCentre = text.top + text.height / 2
			expect(Math.abs(textCentre - pillCentre)).to.be.at.most(1)
		})

		cy.get(REMOVABLE_PILL_SELECTORS.REMOVE).then(($button) => {
			const { width, height } = $button[0].getBoundingClientRect()
			expect(width).to.equal(32)
			expect(height).to.equal(32)
		})
	})

	it('keeps a 44x44 tap area round the remove button', () => {
		mountPill()

		cy.get(REMOVABLE_PILL_SELECTORS.REMOVE).then(($button) => {
			const { left, top, width, height } =
				$button[0].getBoundingClientRect()
			const centreX = left + width / 2
			const centreY = top + height / 2
			// 21px from the centre is inside the 44px area and outside the 32px button
			;[
				[centreX - 21, centreY],
				[centreX + 21, centreY],
				[centreX, centreY - 21],
				[centreX, centreY + 21],
			].forEach(([x, y]) =>
				cy
					.document()
					.then((doc) =>
						expect(doc.elementFromPoint(x, y)).to.equal($button[0]),
					),
			)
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
