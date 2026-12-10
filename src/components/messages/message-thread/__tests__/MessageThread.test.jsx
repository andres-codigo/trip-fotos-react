import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { REQUEST_STATUS } from '@/constants/api'
import {
	CONVERSATION_SKELETON,
	MESSAGE_BUBBLE,
	MESSAGE_THREAD,
	MOCK_PEOPLE,
} from '@/constants/test'
import { MESSAGES_CONFIG } from '@/constants/travellers'

import MessageThread from '@/components/messages/message-thread/MessageThread'

const NOW = new Date(2026, 10, 10, 15, 0).getTime()
const at = (...parts) => new Date(...parts).getTime()

const messages = [
	{
		id: 'm1',
		senderId: 'other',
		message: 'Hi',
		createdAt: at(2026, 10, 9, 10, 0),
	},
	{
		id: 'm2',
		senderId: 'other',
		message: 'Are you there?',
		createdAt: at(2026, 10, 9, 10, 1),
	},
	{
		id: 'm3',
		senderId: 'me',
		message: 'Yes',
		createdAt: at(2026, 10, 9, 10, 2),
	},
	{
		id: 'm4',
		senderId: 'me',
		message: 'Morning',
		createdAt: at(2026, 10, 10, 8, 0),
	},
	{
		id: 'm5',
		senderId: 'other',
		message: 'Hello again',
		createdAt: at(2026, 10, 10, 9, 0),
	},
]

const renderThread = (props = {}) =>
	render(
		<MessageThread
			messages={messages}
			userId="me"
			otherName={MOCK_PEOPLE.ANA.FULL_NAME}
			label={MESSAGES_CONFIG.THREAD_LABEL(MOCK_PEOPLE.ANA.FULL_NAME)}
			{...props}
		/>,
	)

describe('<MessageThread />', () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ['Date'] })
		vi.setSystemTime(NOW)
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('is a labelled region of bubbles', () => {
		renderThread()

		const region = screen.getByRole('region', {
			name: MESSAGES_CONFIG.THREAD_LABEL(MOCK_PEOPLE.ANA.FULL_NAME),
		})
		expect(region.tagName).toBe('SECTION')
		expect(region).toHaveAttribute('tabindex', '0')
		expect(screen.getAllByTestId(MESSAGE_BUBBLE.ROOT)).toHaveLength(5)
	})

	it('labels each day before its first message', () => {
		renderThread()

		const days = screen.getAllByTestId(MESSAGE_THREAD.DAY)
		expect(days.map((day) => day.textContent)).toEqual([
			'Yesterday',
			'Today',
		])
	})

	it('shows the time on the last bubble of each same-sender run', () => {
		renderThread()

		const bubbles = screen.getAllByTestId(MESSAGE_BUBBLE.ROOT)
		const hasTime = bubbles.map(
			(bubble) => bubble.querySelector('time') !== null,
		)
		expect(hasTime).toEqual([false, true, true, true, true])
	})

	it('aligns my messages as mine', () => {
		renderThread()

		const mine = screen
			.getAllByTestId(MESSAGE_BUBBLE.ROOT)
			.map((bubble) => bubble.hasAttribute('data-mine'))
		expect(mine).toEqual([false, false, true, true, false])
	})

	// Its scroll to the top of the view is measured in MessageThread.cy, where layout is real
	it('puts the New divider before the first unread message', () => {
		renderThread({ newFromId: 'm5' })

		const divider = screen.getByTestId(MESSAGE_THREAD.NEW_DIVIDER)
		expect(divider).toHaveTextContent(MESSAGES_CONFIG.NEW_DIVIDER)
		expect(divider.nextElementSibling).toHaveTextContent('Hello again')
	})

	it('shows no divider without newFromId', () => {
		renderThread()

		expect(
			screen.queryByTestId(MESSAGE_THREAD.NEW_DIVIDER),
		).not.toBeInTheDocument()
	})

	it('shows the hello state when there are no messages', () => {
		renderThread({ messages: [] })

		expect(screen.getByTestId(MESSAGE_THREAD.HELLO)).toHaveTextContent(
			MESSAGES_CONFIG.SAY_HELLO(MOCK_PEOPLE.ANA.FULL_NAME),
		)
	})

	it('shows the skeleton while loading, and no hello state', () => {
		renderThread({ messages: [], isLoading: true })

		expect(
			screen.getByTestId(CONVERSATION_SKELETON.THREAD),
		).toBeInTheDocument()
		expect(screen.getByTestId(MESSAGE_THREAD.ROOT)).toHaveAttribute(
			'aria-busy',
			'true',
		)
		expect(
			screen.queryByTestId(MESSAGE_THREAD.HELLO),
		).not.toBeInTheDocument()
	})

	it('retries a failed message by id', () => {
		const onRetry = vi.fn()
		renderThread({
			messages: [{ ...messages[2], status: REQUEST_STATUS.FAILED }],
			onRetry,
		})

		fireEvent.click(
			screen.getByRole('button', { name: MESSAGES_CONFIG.TRY_AGAIN }),
		)
		expect(onRetry).toHaveBeenCalledExactlyOnceWith('m3')
	})
})
