import {
	AVATAR_SELECTORS,
	TRAVELLER_CARD_HEAD_SELECTORS,
	YOU_TAG_SELECTORS,
	MOCK_PEOPLE,
	MOCK_TRIP_DATES,
} from '@/constants/test'
import { getByDataCy } from '@/testUtils/cypress/selectors'

import TravellerCardHead from '@/components/travellers/traveller-card-head/TravellerCardHead'

const NAME_ID = 'card-head-name-test'
const NAME = getByDataCy(NAME_ID)
const LONG_NAME = 'Maximiliana Konstantinopoulou-Vanderberg'

const mountHead = (props = {}, width) =>
	cy.mount(
		<div style={width ? { width: `${width}px` } : undefined}>
			<TravellerCardHead
				name={MOCK_PEOPLE.AMARA.FULL_NAME}
				title="Old Prague, then Tokyo night markets"
				tripStart={MOCK_TRIP_DATES.START}
				tripEnd={MOCK_TRIP_DATES.END}
				nameDataCy={NAME_ID}
				{...props}
			/>
		</div>,
	)

describe('<TravellerCardHead />', () => {
	it('has no axe violations', () => {
		mountHead({ isOwn: true })
		cy.get(TRAVELLER_CARD_HEAD_SELECTORS.ROOT).should('be.visible')
		cy.checkA11y()
	})

	it('centres the byline on a 40px avatar and sets the title 14px below it', () => {
		mountHead()

		cy.get(AVATAR_SELECTORS.ROOT)
			.should('be.visible')
			.then(($avatar) => {
				const avatar = $avatar[0].getBoundingClientRect()
				expect(avatar.width).to.be.closeTo(40, 0.5)
				expect(avatar.height).to.be.closeTo(40, 0.5)

				cy.get(NAME)
					.parent()
					.then(($byline) => {
						const byline = $byline[0].getBoundingClientRect()
						expect(
							Math.abs(
								byline.top +
									byline.height / 2 -
									(avatar.top + avatar.height / 2),
							),
						).to.be.at.most(1)
					})
				cy.get('h3').then(($title) => {
					expect(
						$title[0].getBoundingClientRect().top - avatar.bottom,
					).to.be.closeTo(14, 0.5)
				})
			})
	})

	it('wraps a long name and the "You" tag at 320px without overflow', () => {
		mountHead({ name: LONG_NAME, isOwn: true }, 320)

		cy.get(TRAVELLER_CARD_HEAD_SELECTORS.ROOT).then(($head) => {
			const head = $head[0]
			expect(head.scrollWidth).to.be.at.most(head.clientWidth)
		})

		cy.get(NAME).then(($name) => {
			const nameTop = $name[0].getBoundingClientRect().top

			cy.get(YOU_TAG_SELECTORS.ROOT)
				.should('be.visible')
				.then(($tag) => {
					expect(
						$tag[0].getBoundingClientRect().top,
					).to.be.greaterThan(nameTop)
				})
		})
	})
})
