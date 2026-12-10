import TravellerSkeleton from '@/components/travellers/traveller-skeleton/TravellerSkeleton'
import BaseBadge from '@/components/ui/badge/BaseBadge'
import BaseButton from '@/components/ui/button/BaseButton'
import TravellerCardHead from '@/components/travellers/traveller-card-head/TravellerCardHead'
import {
	TRAVELLER_CARD_HEAD_SELECTORS,
	TRAVELLER_SKELETON_SELECTORS,
	MOCK_PEOPLE,
	MOCK_TRIP_DATES,
} from '@/constants/test'
import { TRAVELLER_ITEM_CONFIG } from '@/constants/travellers'
import { VIEWPORTS } from '@/constants/config'
import { GLOBAL } from '@/constants/ui'

const mountCard = () =>
	cy.mount(
		<ul className="m-0 w-full list-none p-0">
			<TravellerSkeleton />
		</ul>,
	)

const tileWidths = () =>
	cy.get(TRAVELLER_SKELETON_SELECTORS.PHOTOS).then(($list) => {
		const listWidth = $list[0].getBoundingClientRect().width
		return [...$list[0].children].map(
			(tile) => tile.getBoundingClientRect().width / listWidth,
		)
	})

describe('<TravellerSkeleton />', () => {
	// The same size as the card's initials avatar, so nothing shifts on load
	it('heads the card with a 40px avatar circle', () => {
		mountCard()
		cy.get(TRAVELLER_SKELETON_SELECTORS.ROOT)
			.find('span')
			.first()
			.should(($circle) => {
				const { width, height } = $circle[0].getBoundingClientRect()
				expect(width).to.equal(40)
				expect(height).to.equal(40)
			})
	})

	// The real byline and one-line title, so the description starts where the card's will
	it('matches the card head: a byline as tall as the real one, then a title line 14px below', () => {
		cy.mount(
			<div>
				<ul className="m-0 w-full list-none p-0">
					<TravellerSkeleton />
				</ul>
				<div className="grid">
					<TravellerCardHead
						name={MOCK_PEOPLE.AMARA.FULL_NAME}
						title="Old Prague"
						tripStart={MOCK_TRIP_DATES.START}
						tripEnd={MOCK_TRIP_DATES.END}
					/>
				</div>
			</div>,
		)
		cy.get(TRAVELLER_SKELETON_SELECTORS.HEAD).then(($skeleton) => {
			cy.get(TRAVELLER_CARD_HEAD_SELECTORS.ROOT).should(($head) => {
				expect(
					$skeleton[0].getBoundingClientRect().height,
				).to.be.closeTo($head[0].getBoundingClientRect().height, 0.5)
			})
			cy.get(TRAVELLER_SKELETON_SELECTORS.TEXT).then(($text) => {
				cy.get('h3').should(($title) => {
					const skeletonGap =
						$text[0].getBoundingClientRect().top -
						$skeleton[0].getBoundingClientRect().bottom
					const cardGap =
						$title[0].getBoundingClientRect().bottom +
						14 -
						$title.parent().prev()[0].getBoundingClientRect().bottom
					expect(skeletonGap).to.be.closeTo(cardGap, 1)
				})
			})
		})
	})

	it('sets each text line one body line apart', () => {
		mountCard()
		cy.get(TRAVELLER_SKELETON_SELECTORS.TEXT)
			.children()
			.should('have.length', 5)
			.each(($line) =>
				expect($line[0].getBoundingClientRect().height).to.equal(24),
			)
	})

	// The chip and the View trip stub stand in for a badge and a button, so they take their heights from the real ones
	it('sizes the chip as a city badge and the stub as a button', () => {
		cy.mount(
			<div>
				<ul className="m-0 list-none p-0">
					<TravellerSkeleton />
				</ul>
				<BaseBadge
					type="vienna"
					title="Vienna"
				/>
				<BaseButton type="button">
					{TRAVELLER_ITEM_CONFIG.VIEW_LABEL}
				</BaseButton>
			</div>,
		)
		cy.get(TRAVELLER_SKELETON_SELECTORS.CHIP).then(($chip) => {
			cy.contains('Vienna').should(($badge) =>
				expect($chip[0].getBoundingClientRect().height).to.equal(
					$badge[0].getBoundingClientRect().height,
				),
			)
		})
		cy.get(TRAVELLER_SKELETON_SELECTORS.BUTTON).then(($stub) => {
			cy.contains('button', TRAVELLER_ITEM_CONFIG.VIEW_LABEL).should(
				($button) =>
					expect($stub[0].getBoundingClientRect().height).to.equal(
						$button[0].getBoundingClientRect().height,
					),
			)
		})
	})

	it('puts the signed-in photos two to a row at 480px and three above', () => {
		cy.viewport(GLOBAL.BREAKPOINT.PHOTOS_TWO_UP, VIEWPORTS.DESKTOP.HEIGHT)
		mountCard()
		tileWidths().should((widths) =>
			widths.forEach((width) => expect(width).to.be.closeTo(0.48, 0.01)),
		)
		cy.viewport(
			GLOBAL.BREAKPOINT.PHOTOS_TWO_UP + 1,
			VIEWPORTS.DESKTOP.HEIGHT,
		)
		tileWidths().should((widths) =>
			widths.forEach((width) => expect(width).to.be.closeTo(0.32, 0.01)),
		)
	})
})
