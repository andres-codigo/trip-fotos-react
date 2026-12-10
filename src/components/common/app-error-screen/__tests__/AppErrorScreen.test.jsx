import { MemoryRouter } from 'react-router-dom'

import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ACCESSIBILITY, APP_ERROR_CONFIG, GLOBAL, PATHS } from '@/constants/ui'

import AppErrorScreen from '@/components/common/app-error-screen/AppErrorScreen'

const renderScreen = () =>
	render(
		<MemoryRouter>
			<AppErrorScreen />
		</MemoryRouter>,
	)

describe('AppErrorScreen', () => {
	const originalLocation = window.location

	afterEach(() => {
		Object.defineProperty(window, 'location', {
			configurable: true,
			value: originalLocation,
		})
	})

	it('says something went wrong and to reload, in <main> as the skip link target', () => {
		renderScreen()
		const main = screen.getByRole('main')

		expect(main).toHaveAttribute('id', ACCESSIBILITY.MAIN_CONTENT_ID)
		expect(main).toHaveAttribute('tabindex', '-1')
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: APP_ERROR_CONFIG.TITLE,
			}),
		).toBeInTheDocument()
		expect(screen.getByText(APP_ERROR_CONFIG.TEXT)).toBeInTheDocument()
		expect(document.title).toBe(
			`${APP_ERROR_CONFIG.DOCUMENT_TITLE} · ${GLOBAL.SITE_NAME}`,
		)
	})

	it('reloads the page from Reload', () => {
		const reload = vi.fn()
		Object.defineProperty(window, 'location', {
			configurable: true,
			value: { ...originalLocation, reload },
		})
		renderScreen()

		fireEvent.click(
			screen.getByRole('button', { name: APP_ERROR_CONFIG.RELOAD_LABEL }),
		)

		expect(reload).toHaveBeenCalledTimes(1)
	})

	// The header carries the brand only, as the store and the rest of the chrome may be what failed
	it.each([
		[
			'the brand',
			() => screen.getByRole('link', { name: GLOBAL.SITE_NAME }),
		],
		[
			'Go to Travellers',
			() =>
				screen.getByRole('link', {
					name: APP_ERROR_CONFIG.TRAVELLERS_LABEL,
				}),
		],
	])('links %s to Travellers', (_name, getLink) => {
		renderScreen()

		expect(getLink()).toHaveAttribute('href', PATHS.TRAVELLERS)
	})

	it('shows no navigation or account actions in the header', () => {
		renderScreen()

		expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
		expect(screen.getAllByRole('link')).toHaveLength(2)
	})
})
