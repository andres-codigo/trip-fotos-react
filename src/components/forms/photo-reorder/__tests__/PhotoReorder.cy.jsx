import PhotoReorder from '@/components/forms/photo-reorder/PhotoReorder'

import { PHOTO_REORDER_SELECTORS } from '@/constants/test'

// Inline SVG data URLs, so the rows render without a network request
const photoUrl = (colour) =>
	`data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="${colour}"/></svg>`,
	)}`

const PHOTOS = [
	['Charles Bridge at sunrise', '#7a8f5c', false],
	['Old Town Square', '#c9a46b', false],
	['A long description that runs past the width of the row', '#5c7a8f', true],
].map(([name, colour, isNew], index) => ({
	key: `photo-${index}`,
	name,
	url: photoUrl(colour),
	isNew,
}))

const mountAndOpen = (width) => {
	cy.viewport(width, 844)
	cy.mount(
		<PhotoReorder
			photos={PHOTOS}
			onApply={cy.stub()}
		/>,
	)
	cy.get(PHOTO_REORDER_SELECTORS.BUTTON).click()
}

describe('<PhotoReorder />', () => {
	it('opens a bottom sheet up to 768px, with no axe violations', () => {
		mountAndOpen(768)
		cy.get(PHOTO_REORDER_SELECTORS.SHEET).should(($sheet) => {
			expect($sheet[0].getBoundingClientRect().bottom).to.be.closeTo(
				844,
				1,
			)
		})
		cy.get(PHOTO_REORDER_SELECTORS.DIALOG).should('not.exist')
		cy.checkA11y()
	})

	it('opens a 520px dialog from 769px, with no axe violations', () => {
		mountAndOpen(769)
		cy.get(PHOTO_REORDER_SELECTORS.DIALOG).should(($dialog) => {
			expect($dialog[0].getBoundingClientRect().width).to.be.closeTo(
				520,
				1,
			)
		})
		cy.get(PHOTO_REORDER_SELECTORS.SHEET).should('not.exist')
		cy.checkA11y()
	})

	it('keeps 44px move buttons and cuts a long name short on a phone', () => {
		mountAndOpen(375)
		cy.get(PHOTO_REORDER_SELECTORS.MOVE_LATER).each(($button) => {
			const { width, height } = $button[0].getBoundingClientRect()
			expect(width).to.equal(44)
			expect(height).to.equal(44)
		})
		cy.get(PHOTO_REORDER_SELECTORS.ROW)
			.last()
			.should(($row) => {
				expect($row[0].scrollWidth).to.be.at.most($row[0].clientWidth)
			})
	})
})
