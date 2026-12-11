import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect } from 'vitest'

import {
	BADGE,
	IMAGE,
	PUBLIC_TRAVELLER_ITEM,
	MOCK_CITIES,
	MOCK_LEGACY_CITIES,
	MOCK_PEOPLE,
	MOCK_SHORT_TRIP_DATES,
} from '@/constants/test'
import { TRAVELLER_ITEM_CONFIG } from '@/constants/travellers'
import { GLOBAL, PATHS } from '@/constants/ui'

import PublicTravellerItem from '@/components/travellers/public-traveller-item/PublicTravellerItem'

const photoOf = (name, alt) => ({
	url: `https://example.com/${name}.jpg`,
	dimensions: { width: 1600, height: 900 },
	thumbnails: [
		{ width: 640, url: `https://example.com/${name}-640w.jpg` },
		{ width: 320, url: `https://example.com/${name}-320w.jpg` },
	],
	alt,
})

const photos = [
	photoOf('lanterns', 'Lanterns over a night market'),
	photoOf('temple', 'A temple gate at dawn'),
	photoOf('crossing', 'A crossing in the rain'),
]
const [cover] = photos

const baseProps = {
	id: 'abc',
	firstName: MOCK_PEOPLE.AMARA.FIRST_NAME,
	lastInitial: 'O',
	title: 'Lanterns and temples',
	tripExcerpt: 'Eight slow days between Tokyo and Paris.',
	tripStart: MOCK_SHORT_TRIP_DATES.START,
	tripEnd: MOCK_SHORT_TRIP_DATES.END,
	cities: [MOCK_LEGACY_CITIES.TOKYO.id, MOCK_CITIES.PARIS],
	photos,
}

const renderItem = (props = {}) =>
	render(
		<MemoryRouter>
			<ul>
				<PublicTravellerItem
					{...baseProps}
					{...props}
				/>
			</ul>
		</MemoryRouter>,
	)

describe('<PublicTravellerItem />', () => {
	it('heads the card with the trip title, the first name and last initial as its byline', () => {
		renderItem()
		expect(
			screen.getByRole('heading', {
				level: 3,
				name: 'Lanterns and temples',
			}),
		).toHaveAttribute('data-cy', PUBLIC_TRAVELLER_ITEM.TITLE)
		expect(
			screen.getByTestId(PUBLIC_TRAVELLER_ITEM.NAME),
		).toHaveTextContent(/^Amara O\.$/)
	})

	it('shows only the first name when there is no last initial', () => {
		renderItem({ lastInitial: null })
		expect(
			screen.getByTestId(PUBLIC_TRAVELLER_ITEM.NAME),
		).toHaveTextContent(/^Amara$/)
	})

	it('shows the trip dates and length', () => {
		renderItem()
		const trip = screen.getByTestId(PUBLIC_TRAVELLER_ITEM.TRIP)
		expect(trip).toHaveTextContent('5–11 Mar 2024')
		expect(trip).toHaveTextContent('7 days')
	})

	it('shows the trip excerpt', () => {
		renderItem()
		expect(
			screen.getByTestId(PUBLIC_TRAVELLER_ITEM.EXCERPT),
		).toHaveTextContent('Eight slow days between Tokyo and Paris.')
	})

	it('leaves the excerpt out when the trip has none', () => {
		renderItem({ tripExcerpt: null })
		expect(
			screen.queryByTestId(PUBLIC_TRAVELLER_ITEM.EXCERPT),
		).not.toBeInTheDocument()
	})

	it('shows a badge per city', () => {
		renderItem()
		const badges = within(
			screen.getByTestId(PUBLIC_TRAVELLER_ITEM.BADGES),
		).getAllByTestId(BADGE.ID)
		expect(badges).toHaveLength(2)
		expect(badges[0]).toHaveTextContent(MOCK_LEGACY_CITIES.TOKYO.label)
		expect(badges[1]).toHaveTextContent(MOCK_CITIES.PARIS.city)
	})

	it('shows each photo as a plain image with its alt text and thumbnails, in order', () => {
		renderItem()
		const images = within(
			screen.getByTestId(PUBLIC_TRAVELLER_ITEM.PHOTOS),
		).getAllByRole('img')
		expect(images.map((img) => img.getAttribute('alt'))).toEqual(
			photos.map(({ alt }) => alt),
		)
		expect(images[0]).toHaveAttribute(
			'srcset',
			'https://example.com/lanterns-320w.jpg 320w, https://example.com/lanterns-640w.jpg 640w',
		)
		images.forEach((img) => expect(img.closest('a, button')).toBeNull())
		expect(screen.queryByRole('button')).not.toBeInTheDocument()
		// No See all tile or photo count: the public card does not say how many there are
		expect(screen.queryByText(/see all/i)).not.toBeInTheDocument()
	})

	it('shows the one photo a trip with a single photo has', () => {
		renderItem({ photos: [cover] })
		expect(screen.getAllByTestId(IMAGE.ID)).toHaveLength(1)
		expect(screen.getByAltText(cover.alt)).toBeInTheDocument()
	})

	it('names a photo after the traveller when it has no alt text', () => {
		renderItem({ photos: [{ ...cover, alt: null }] })
		expect(
			screen.getByAltText(GLOBAL.IMAGE_ALT('Amara O.')),
		).toBeInTheDocument()
	})

	it.each([
		['no photos', null],
		['an empty list', []],
	])('shows no photo tiles with %s', (_, value) => {
		renderItem({ photos: value })
		expect(
			screen.queryByTestId(PUBLIC_TRAVELLER_ITEM.PHOTOS),
		).not.toBeInTheDocument()
		expect(screen.queryByRole('img')).not.toBeInTheDocument()
	})

	it('shows the unavailable tile in place of a photo that fails to load, keeping the others', () => {
		renderItem({
			photos: [{ ...cover, thumbnails: null }, ...photos.slice(1)],
		})
		fireEvent.error(screen.getByAltText(cover.alt))
		expect(screen.getByTestId(IMAGE.FALLBACK)).toHaveTextContent(
			GLOBAL.IMAGE_UNAVAILABLE,
		)
		expect(screen.getAllByTestId(IMAGE.ID)).toHaveLength(3)
		expect(screen.getByAltText(photos[1].alt)).toBeInTheDocument()
	})

	it('links View trip through sign-in, back to the full trip', () => {
		renderItem()
		const link = screen.getByRole('link', {
			name: TRAVELLER_ITEM_CONFIG.VIEW_LABEL,
		})
		expect(link).toHaveAttribute(
			'href',
			`${PATHS.AUTHENTICATION}?redirect=${encodeURIComponent(`${PATHS.TRAVELLERS}/abc`)}`,
		)
	})
})
