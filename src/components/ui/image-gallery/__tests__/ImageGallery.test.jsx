import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import {
	act,
	createEvent,
	render,
	screen,
	fireEvent,
	waitFor,
} from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'

import { IMAGE, MOCK_PEOPLE } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import ImageGallery from '@/components/ui/image-gallery/ImageGallery'

const NAME = MOCK_PEOPLE.ADA.FIRST_NAME

vi.mock('react-dom', async () => {
	const actual = await vi.importActual('react-dom')
	return { ...actual, createPortal: (node) => node }
})

const urls = ['/a.jpg', '/b.jpg', '/c.jpg']
const [FIRST_URL, SECOND_URL, THIRD_URL] = urls
const THUMBNAIL_URL = '/a-320w.jpg'
const TITLE = 'Turin by train'
const ALT = 'Charles Bridge at sunrise'
const URL_PARAM = 'photo'
const CITY = 'Prague, Czechia'

const SEARCH_ID = 'search'

const Search = () => <output data-cy={SEARCH_ID}>{useLocation().search}</output>

const renderGallery = ({
	urlParam,
	initialEntry = '/',
	dimensions,
	thumbnails,
	alts,
	cities,
	galleryUrls = urls,
} = {}) =>
	render(
		<MemoryRouter initialEntries={[initialEntry]}>
			<ul>
				<ImageGallery
					title={TITLE}
					name={NAME}
					urls={galleryUrls}
					dimensions={dimensions}
					thumbnails={thumbnails}
					alts={alts}
					cities={cities}
					urlParam={urlParam}
				/>
			</ul>
			<Search />
		</MemoryRouter>,
	)

const openAt = (position) =>
	fireEvent.click(
		screen.getAllByRole('button', {
			name: new RegExp(GLOBAL.IMAGE_VIEW_LABEL(NAME)),
		})[position],
	)

const full = () => screen.getByTestId(IMAGE.FULL)

// The photo area is 800px tall, so the close threshold is 200px; time is faked so each move's speed is set by the test
const swipe = (points, { msPerMove = 100 } = {}) => {
	const stage = screen.getByTestId(IMAGE.STAGE)
	Object.defineProperty(stage, 'clientHeight', { value: 800 })
	// jsdom drops plain objects from a TouchList, so the touches are set on the event itself; the dialog's scroll lock reads changedTouches
	const touch = (create, [clientX, clientY], isEnd = false) => {
		const event = create(stage)
		const point = [{ clientX, clientY }]
		Object.defineProperty(event, 'touches', { value: isEnd ? [] : point })
		Object.defineProperty(event, 'changedTouches', { value: point })
		fireEvent(stage, event)
	}
	touch(createEvent.touchStart, points[0])
	points.slice(1).forEach((point) => {
		vi.advanceTimersByTime(msPerMove)
		touch(createEvent.touchMove, point)
	})
	return {
		stage,
		release: () => touch(createEvent.touchEnd, points.at(-1), true),
	}
}

describe('<ImageGallery />', () => {
	// Two tests, not one: the file's first name lookup and lightbox mount are slow, and together they hit the timeout under load
	it('names a thumbnail after its photo’s description', () => {
		renderGallery({ alts: { 1: ALT } })
		expect(
			screen.getAllByTestId(IMAGE.THUMBNAIL)[1].closest('button'),
		).toHaveAccessibleName(GLOBAL.IMAGE_VIEW_LABEL(NAME, ALT))
	})

	it('takes the trip title as its name, and a photo’s description as its alt text and caption, or the traveller and number otherwise', () => {
		renderGallery({ alts: { 1: ALT } })
		openAt(1)
		// The lightbox is named after the trip; the photos after their traveller
		expect(screen.getByRole('dialog')).toHaveAccessibleName(TITLE)
		expect(full()).toHaveAttribute('alt', ALT)
		expect(screen.getByTestId(IMAGE.CAPTION)).toHaveTextContent(ALT)

		fireEvent.click(screen.getByTestId(IMAGE.NEXT))
		expect(full()).toHaveAttribute(
			'alt',
			GLOBAL.IMAGE_ALT_NUMBERED(NAME, 3),
		)
		expect(screen.queryByTestId(IMAGE.CAPTION)).not.toBeInTheDocument()
	})

	it('renders one thumbnail per url and no dialog', () => {
		renderGallery()
		expect(
			screen.getAllByRole('button', {
				name: new RegExp(GLOBAL.IMAGE_VIEW_LABEL(NAME)),
			}),
		).toHaveLength(3)
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
	})

	it('passes each photo its own dimensions, with a placeholder for a missing one', () => {
		renderGallery({
			dimensions: [{ width: 1600, height: 900 }, null],
		})
		const thumbnails = screen.getAllByTestId(IMAGE.THUMBNAIL)
		expect(thumbnails[0]).toHaveAttribute('width', '1600')
		expect(thumbnails[0]).toHaveAttribute('height', '900')
		expect(thumbnails[1]).toHaveAttribute('width', '4')
		expect(thumbnails[2]).toHaveAttribute('height', '3')
	})

	it('reads dimensions Firebase returned as an index-keyed object', () => {
		renderGallery({ dimensions: { 2: { width: 600, height: 800 } } })
		const thumbnails = screen.getAllByTestId(IMAGE.THUMBNAIL)
		expect(thumbnails[2]).toHaveAttribute('width', '600')
		expect(thumbnails[0]).toHaveAttribute('width', '4')
	})

	it('gives each tile its own thumbnails from an index-keyed object and keeps the full photo in the dialog', () => {
		renderGallery({
			thumbnails: { 1: [{ width: 320, url: '/b-320w.jpg' }] },
		})
		const tiles = screen.getAllByTestId(IMAGE.THUMBNAIL)
		expect(tiles[0]).toHaveAttribute('src', FIRST_URL)
		expect(tiles[0]).not.toHaveAttribute('srcset')
		expect(tiles[1]).toHaveAttribute('srcset', '/b-320w.jpg 320w')
		openAt(1)
		expect(full()).toHaveAttribute('src', SECOND_URL)
		expect(full()).not.toHaveAttribute('srcset')
	})

	it('opens the clicked photo with its position', () => {
		renderGallery()
		openAt(1)
		expect(full()).toHaveAttribute('src', SECOND_URL)
		expect(screen.getByTestId(IMAGE.COUNTER)).toHaveTextContent('2 of 3')
	})

	it('steps with the next and previous buttons', () => {
		renderGallery()
		openAt(0)
		fireEvent.click(screen.getByTestId(IMAGE.NEXT))
		expect(full()).toHaveAttribute('src', SECOND_URL)
		fireEvent.click(screen.getByTestId(IMAGE.PREVIOUS))
		expect(full()).toHaveAttribute('src', FIRST_URL)
	})

	it('disables previous on the first photo and next on the last', () => {
		renderGallery()
		openAt(0)
		expect(screen.getByTestId(IMAGE.PREVIOUS)).toBeDisabled()
		expect(screen.getByTestId(IMAGE.NEXT)).toBeEnabled()
		fireEvent.click(screen.getByTestId(IMAGE.NEXT))
		fireEvent.click(screen.getByTestId(IMAGE.NEXT))
		expect(screen.getByTestId(IMAGE.NEXT)).toBeDisabled()
	})

	it('steps with the arrow keys and stops at the ends', () => {
		renderGallery()
		openAt(0)
		fireEvent.keyDown(window, { key: 'ArrowLeft' })
		expect(full()).toHaveAttribute('src', FIRST_URL)
		fireEvent.keyDown(window, { key: 'ArrowRight' })
		fireEvent.keyDown(window, { key: 'ArrowRight' })
		fireEvent.keyDown(window, { key: 'ArrowRight' })
		expect(full()).toHaveAttribute('src', THIRD_URL)
		fireEvent.keyDown(window, { key: 'ArrowLeft' })
		expect(full()).toHaveAttribute('src', SECOND_URL)
	})

	it('closes the dialog when Escape is pressed', async () => {
		renderGallery()
		openAt(0)
		fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
		await waitFor(() =>
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
		)
	})

	it('closes the dialog when Close is clicked', async () => {
		renderGallery()
		openAt(0)
		fireEvent.click(screen.getByRole('button', { name: /close/i }))
		await waitFor(() =>
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
		)
	})

	it('shows the fallback when the full image fails', () => {
		renderGallery()
		openAt(0)
		fireEvent.error(full())
		expect(screen.getByRole('dialog')).toHaveTextContent(
			GLOBAL.IMAGE_UNAVAILABLE,
		)
	})

	it('loads only the open photo and its neighbours', () => {
		renderGallery()
		openAt(0)
		const sources = [
			...screen.getByRole('dialog').querySelectorAll('img'),
		].map((img) => img.getAttribute('src'))
		expect(sources).toEqual([FIRST_URL, SECOND_URL])
	})

	it('shows the tile’s thumbnail until the full photo loads', () => {
		renderGallery({
			thumbnails: { 0: [{ width: 320, url: THUMBNAIL_URL }] },
		})
		openAt(0)
		const dialog = screen.getByRole('dialog')
		expect(
			dialog.querySelector(`img[src="${THUMBNAIL_URL}"]`),
		).not.toBeNull()
		fireEvent.load(full())
		expect(dialog.querySelector(`img[src="${THUMBNAIL_URL}"]`)).toBeNull()
	})

	it('holds a legacy photo’s place with a block in its shape', () => {
		renderGallery({ dimensions: [{ width: 900, height: 1200 }] })
		openAt(0)
		expect(
			screen
				.getByRole('dialog')
				.querySelector('svg[viewBox="0 0 900 1200"]'),
		).not.toBeNull()
	})

	it('names a slow photo as loading, and only once it is slow', () => {
		vi.useFakeTimers()
		try {
			renderGallery()
			openAt(0)
			expect(
				screen.queryByText(GLOBAL.SPINNER_LABEL.PHOTO),
			).not.toBeInTheDocument()
			act(() => vi.advanceTimersByTime(400))
			expect(
				screen.getByText(GLOBAL.SPINNER_LABEL.PHOTO),
			).toBeInTheDocument()
			fireEvent.load(full())
			expect(
				screen.queryByText(GLOBAL.SPINNER_LABEL.PHOTO),
			).not.toBeInTheDocument()
		} finally {
			vi.useRealTimers()
		}
	})

	it('shows no arrows or counter for a single photo', () => {
		renderGallery({ galleryUrls: [FIRST_URL] })
		openAt(0)
		expect(full()).toHaveAttribute('src', FIRST_URL)
		expect(screen.queryByTestId(IMAGE.PREVIOUS)).not.toBeInTheDocument()
		expect(screen.queryByTestId(IMAGE.NEXT)).not.toBeInTheDocument()
		expect(screen.queryByTestId(IMAGE.COUNTER)).not.toBeInTheDocument()
	})

	it('returns focus to the tile that opened it', async () => {
		renderGallery()
		const tile = screen.getAllByRole('button', {
			name: new RegExp(GLOBAL.IMAGE_VIEW_LABEL(NAME)),
		})[1]
		tile.focus()
		fireEvent.click(tile)
		fireEvent.click(
			screen.getByRole('button', { name: GLOBAL.CLOSE_LABEL }),
		)
		await waitFor(() => expect(tile).toHaveFocus())
	})

	describe('swipe down to close', () => {
		beforeEach(() => vi.useFakeTimers({ toFake: ['Date', 'performance'] }))
		afterEach(() => {
			vi.useRealTimers()
			vi.unstubAllGlobals()
		})

		it('moves the photo with the finger and closes past the threshold, returning focus to the tile', async () => {
			renderGallery()
			const tile = screen.getAllByRole('button', {
				name: new RegExp(GLOBAL.IMAGE_VIEW_LABEL(NAME)),
			})[1]
			tile.focus()
			fireEvent.click(tile)
			const { stage, release } = swipe([
				[100, 100],
				[102, 200],
				[104, 320],
			])
			expect(stage).toHaveStyle({ transform: 'translateY(220px)' })
			release()
			await waitFor(() =>
				expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
			)
			await waitFor(() => expect(tile).toHaveFocus())
		})

		it('closes on a fast flick short of the threshold', async () => {
			renderGallery()
			openAt(0)
			const { release } = swipe(
				[
					[100, 100],
					[100, 120],
					[100, 180],
				],
				{ msPerMove: 20 },
			)
			release()
			await waitFor(() =>
				expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
			)
		})

		it('springs back when released short of the threshold', () => {
			renderGallery()
			openAt(0)
			const { stage, release } = swipe([
				[100, 100],
				[100, 140],
				[100, 180],
			])
			expect(stage).toHaveStyle({ transform: 'translateY(80px)' })
			release()
			expect(screen.getByRole('dialog')).toBeInTheDocument()
			expect(stage.style.transform).toBe('')
		})

		it('springs back from a swipe up without moving the photo', () => {
			renderGallery()
			openAt(0)
			const { stage, release } = swipe([
				[100, 500],
				[100, 300],
				[100, 100],
			])
			expect(stage.style.transform).toBe('')
			release()
			expect(screen.getByRole('dialog')).toBeInTheDocument()
		})

		it('locks a sideways gesture to the horizontal axis', () => {
			renderGallery()
			openAt(0)
			const { stage, release } = swipe([
				[300, 100],
				[250, 105],
				[200, 400],
			])
			expect(stage.style.transform).toBe('')
			release()
			expect(screen.getByRole('dialog')).toBeInTheDocument()
		})

		it('closes without the photo following the finger under reduced motion', async () => {
			vi.stubGlobal('matchMedia', (query) => ({
				matches: query === '(prefers-reduced-motion: reduce)',
			}))
			renderGallery()
			openAt(0)
			const { stage, release } = swipe([
				[100, 100],
				[100, 200],
				[100, 340],
			])
			expect(stage.style.transform).toBe('')
			release()
			await waitFor(() =>
				expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
			)
		})
	})

	describe('with a urlParam', () => {
		it('opens the photo a swipe settles on', () => {
			vi.useFakeTimers()
			try {
				renderGallery({ urlParam: URL_PARAM })
				openAt(0)
				const track = screen.getByTestId(IMAGE.TRACK)
				Object.defineProperty(track, 'clientWidth', { value: 390 })
				track.scrollLeft = 780
				fireEvent.scroll(track)
				expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent(
					'?photo=1',
				)
				act(() => vi.advanceTimersByTime(120))
				expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent(
					'?photo=3',
				)
				expect(full()).toHaveAttribute('src', THIRD_URL)
			} finally {
				vi.useRealTimers()
			}
		})

		it('keeps a stepped-to photo when a swipe check from the last scroll lands before the track moves', () => {
			vi.useFakeTimers()
			try {
				renderGallery({ urlParam: URL_PARAM })
				openAt(0)
				const track = screen.getByTestId(IMAGE.TRACK)
				Object.defineProperty(track, 'clientWidth', { value: 390 })
				// A smooth scroll that has not started yet: the track stays on the last photo
				track.scrollTo = vi.fn()
				fireEvent.scroll(track)
				fireEvent.click(screen.getByTestId(IMAGE.NEXT))
				act(() => vi.advanceTimersByTime(120))
				expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent(
					'?photo=2',
				)
			} finally {
				vi.useRealTimers()
			}
		})

		it('shows the counter, caption and city of the photo a swipe passes halfway to, before the URL follows', () => {
			vi.useFakeTimers()
			try {
				renderGallery({
					urlParam: URL_PARAM,
					alts: { 1: ALT },
					cities: { 1: CITY },
				})
				openAt(0)
				const track = screen.getByTestId(IMAGE.TRACK)
				Object.defineProperty(track, 'clientWidth', { value: 390 })
				track.scrollLeft = 200
				fireEvent.scroll(track)
				expect(screen.getByTestId(IMAGE.COUNTER)).toHaveTextContent(
					'2 of 3',
				)
				expect(screen.getByTestId(IMAGE.CAPTION)).toHaveTextContent(ALT)
				expect(
					screen.getByTestId(IMAGE.LIGHTBOX_CITY),
				).toHaveTextContent(CITY)
				expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent(
					'?photo=1',
				)
				track.scrollLeft = 390
				fireEvent.scroll(track)
				act(() => vi.advanceTimersByTime(120))
				expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent(
					'?photo=2',
				)
			} finally {
				vi.useRealTimers()
			}
		})

		it('keeps the stepped-to number while the track scrolls past the last photo', () => {
			vi.useFakeTimers()
			try {
				renderGallery({ urlParam: URL_PARAM })
				openAt(0)
				const track = screen.getByTestId(IMAGE.TRACK)
				Object.defineProperty(track, 'clientWidth', { value: 390 })
				track.scrollTo = vi.fn()
				fireEvent.click(screen.getByTestId(IMAGE.NEXT))
				// The smooth scroll's first frames are still nearer the last photo
				track.scrollLeft = 100
				fireEvent.scroll(track)
				expect(screen.getByTestId(IMAGE.COUNTER)).toHaveTextContent(
					'2 of 3',
				)
				track.scrollLeft = 390
				fireEvent.scroll(track)
				act(() => vi.advanceTimersByTime(120))
				expect(screen.getByTestId(IMAGE.COUNTER)).toHaveTextContent(
					'2 of 3',
				)
				expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent(
					'?photo=2',
				)
			} finally {
				vi.useRealTimers()
			}
		})

		it('steps on from the photo on screen when Next is pressed before a swipe settles', () => {
			vi.useFakeTimers()
			try {
				renderGallery({ urlParam: URL_PARAM })
				openAt(0)
				const track = screen.getByTestId(IMAGE.TRACK)
				Object.defineProperty(track, 'clientWidth', { value: 390 })
				track.scrollLeft = 390
				fireEvent.scroll(track)
				fireEvent.click(screen.getByTestId(IMAGE.NEXT))
				expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent(
					'?photo=3',
				)
				expect(screen.getByTestId(IMAGE.COUNTER)).toHaveTextContent(
					'3 of 3',
				)
			} finally {
				vi.useRealTimers()
			}
		})

		it('writes the 1-based photo number to the URL as it opens and steps', () => {
			renderGallery({ urlParam: URL_PARAM })
			expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent('')
			openAt(0)
			expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent('?photo=1')
			fireEvent.click(screen.getByTestId(IMAGE.NEXT))
			expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent('?photo=2')
		})

		it('opens the photo named in the URL', () => {
			renderGallery({ urlParam: URL_PARAM, initialEntry: '/?photo=3' })
			expect(full()).toHaveAttribute('src', THIRD_URL)
		})

		it.each(['0', '4', 'abc', ''])(
			'ignores an invalid photo of %j',
			(value) => {
				renderGallery({
					urlParam: URL_PARAM,
					initialEntry: `/?photo=${value}`,
				})
				expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
			},
		)

		it('removes the param, keeping other params, when closed', async () => {
			renderGallery({
				urlParam: URL_PARAM,
				initialEntry: '/?a=1&photo=2',
			})
			fireEvent.click(screen.getByRole('button', { name: /close/i }))
			await waitFor(() =>
				expect(screen.getByTestId(SEARCH_ID)).toHaveTextContent('?a=1'),
			)
			expect(screen.getByTestId(SEARCH_ID)).not.toHaveTextContent(
				URL_PARAM,
			)
		})
	})

	it("shows the photo's city on its own line, leaving the counter alone", () => {
		renderGallery({ cities: [CITY, '', 'Rome, Italy'] })
		openAt(0)
		expect(screen.getByTestId(IMAGE.LIGHTBOX_CITY)).toHaveTextContent(CITY)
		expect(screen.getByTestId(IMAGE.COUNTER)).toHaveTextContent(/^1 of 3$/)

		fireEvent.click(screen.getByTestId(IMAGE.NEXT))
		expect(
			screen.queryByTestId(IMAGE.LIGHTBOX_CITY),
		).not.toBeInTheDocument()
		expect(screen.getByTestId(IMAGE.COUNTER)).toHaveTextContent(/^2 of 3$/)
	})

	it("shows a single photo's city, with no counter", () => {
		renderGallery({ galleryUrls: [FIRST_URL], cities: [CITY] })
		openAt(0)
		expect(screen.getByTestId(IMAGE.LIGHTBOX_CITY)).toHaveTextContent(CITY)
		expect(screen.queryByTestId(IMAGE.COUNTER)).not.toBeInTheDocument()
	})
})
