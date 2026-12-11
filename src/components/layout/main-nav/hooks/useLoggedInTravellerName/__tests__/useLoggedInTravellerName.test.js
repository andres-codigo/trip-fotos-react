import { createElement } from 'react'
import { renderHook, act } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { Provider } from 'react-redux'
import { MOCK_OTHER_USER, MOCK_USER } from '@/constants/test'
import configureTestStore from '@/testUtils/configureTestStore'

import travellersReducer, {
	setTravellerName,
} from '@/store/slices/travellersSlice'

import useLoggedInTravellerName from '@/components/layout/main-nav/hooks/useLoggedInTravellerName'

const renderWithName = (name) => {
	const store = configureTestStore({
		reducer: { travellers: travellersReducer },
	})
	if (name !== undefined) store.dispatch(setTravellerName(name))

	return renderHook(() => useLoggedInTravellerName(), {
		wrapper: ({ children }) => createElement(Provider, { store }, children),
	})
}

describe('useLoggedInTravellerName', () => {
	it('starts from the traveller name in the store', () => {
		const { result } = renderWithName(MOCK_USER.FULL_NAME)

		expect(result.current[0]).toBe(MOCK_USER.FULL_NAME)
	})

	it('starts empty when the store has no name', () => {
		const { result } = renderWithName()

		expect(result.current[0]).toBe('')
	})

	it('updates the name through its setter', () => {
		const { result } = renderWithName(MOCK_USER.FULL_NAME)

		act(() => {
			result.current[1](MOCK_OTHER_USER.FULL_NAME)
		})

		expect(result.current[0]).toBe(MOCK_OTHER_USER.FULL_NAME)
	})

	it('never reads the old localStorage name', () => {
		localStorage.setItem('userName', 'Stale Name')

		const { result } = renderWithName()

		expect(result.current[0]).toBe('')
		localStorage.clear()
	})
})
