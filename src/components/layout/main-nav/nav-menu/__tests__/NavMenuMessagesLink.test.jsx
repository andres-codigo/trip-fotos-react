import { render, screen, within } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

import { TEST_IDS } from '@/constants/test'
import { NAVIGATION, PATHS } from '@/constants/ui'

import NavMenuMessagesLink from '@/components/layout/main-nav/nav-menu/NavMenuMessagesLink'

const renderLink = (props = {}) =>
	render(
		<MemoryRouter>
			<ul>
				<NavMenuMessagesLink
					to={PATHS.MESSAGES}
					{...props}
				/>
			</ul>
		</MemoryRouter>,
	)

const COUNT_ID = TEST_IDS.TOP_NAVIGATION.TOTAL_MESSAGES

describe('<NavMenuMessagesLink />', () => {
	it('renders a list item with a Messages link', () => {
		renderLink()

		const link = screen.getByRole('link', { name: NAVIGATION.MESSAGES })
		expect(link.closest('li')).toBeInTheDocument()
		expect(link).toHaveAttribute('href', PATHS.MESSAGES)
		expect(screen.queryByTestId(COUNT_ID)).toBeNull()
	})

	it('shows the unread count inside the link and in its name', () => {
		renderLink({ unreadMessages: 12 })

		const link = screen.getByRole('link', {
			name: 'Messages, 12 unread conversations',
		})
		expect(within(link).getByTestId(COUNT_ID)).toHaveTextContent('12')
	})

	it.each([
		[1, 'Messages, 1 unread conversation', '1'],
		[0, NAVIGATION.MESSAGES, null],
		[undefined, NAVIGATION.MESSAGES, null],
	])(
		'names the link for %s unread and shows the count only when there is one',
		(unreadMessages, name, count) => {
			renderLink({ unreadMessages })

			const badge = within(
				screen.getByRole('link', { name }),
			).queryByTestId(COUNT_ID)
			expect(badge?.textContent ?? null).toBe(count)
		},
	)

	it('marks the current page', () => {
		renderLink({ isActive: true })

		expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page')
	})
})
