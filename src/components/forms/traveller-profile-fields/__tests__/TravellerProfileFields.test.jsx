import { render, screen, fireEvent, within } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import {
	TRAVELLER_PROFILE_CONFIG,
	TRAVELLER_PROFILE_FIELDS,
} from '@/constants/travellers'
import {
	MOCK_TRAVELLER_PROFILE,
	TRAVELLER_PROFILE_GROUP,
} from '@/constants/test'

import TravellerProfileFields from '@/components/forms/traveller-profile-fields/TravellerProfileFields'

const { HOME_COUNTRY, LANGUAGES } = TRAVELLER_PROFILE_FIELDS
const {
	HOME_COUNTRY_LABEL,
	LANGUAGES_LABEL,
	SELECTED_LANGUAGES_LABEL,
	REMOVE_LABEL,
} = TRAVELLER_PROFILE_CONFIG

const EMPTY = { [HOME_COUNTRY]: null, [LANGUAGES]: [] }

const fields = (value, props) => (
	<TravellerProfileFields
		value={{ ...EMPTY, ...value }}
		{...props}
	/>
)

const renderFields = (value = {}, props = {}) => {
	const onChange = vi.fn()
	const view = render(fields(value, { onChange, ...props }))
	const rerender = (next) =>
		view.rerender(fields(next, { onChange, ...props }))
	return { onChange, rerender }
}

const countryInput = () =>
	screen.queryByRole('combobox', { name: HOME_COUNTRY_LABEL })
const languagesInput = () =>
	screen.getByRole('combobox', { name: LANGUAGES_LABEL })

const search = (input, query) =>
	fireEvent.change(input, { target: { value: query } })

const optionLabels = () =>
	screen.queryAllByRole('option').map((option) => option.textContent)

describe('<TravellerProfileFields />', () => {
	it('lists matching countries, picks one and focuses the pill that replaces the search', () => {
		const { onChange, rerender } = renderFields()

		search(countryInput(), 'Sw')

		expect(optionLabels()).toEqual(['Sweden', 'Switzerland'])
		fireEvent.click(screen.getByRole('option', { name: 'Sweden' }))
		expect(onChange).toHaveBeenCalledWith(HOME_COUNTRY, 'SE')

		rerender({ [HOME_COUNTRY]: 'SE' })
		expect(
			screen.getByRole('button', { name: REMOVE_LABEL('Sweden') }),
		).toHaveFocus()
	})

	it('shows a set country as a pill in place of the search', () => {
		renderFields(MOCK_TRAVELLER_PROFILE)

		expect(countryInput()).toBeNull()
		expect(
			screen.getByRole('list', { name: HOME_COUNTRY_LABEL }),
		).toContainElement(
			screen.getByTestId(TRAVELLER_PROFILE_GROUP.COUNTRY_PILL),
		)
		expect(
			screen.getByTestId(TRAVELLER_PROFILE_GROUP.COUNTRY_PILL),
		).toHaveTextContent('Spain')
	})

	it('clears the country and focuses the search that replaces the pill', () => {
		const { onChange, rerender } = renderFields(MOCK_TRAVELLER_PROFILE)

		fireEvent.click(
			screen.getByRole('button', { name: REMOVE_LABEL('Spain') }),
		)
		expect(onChange).toHaveBeenCalledWith(HOME_COUNTRY, null)

		rerender({ ...MOCK_TRAVELLER_PROFILE, [HOME_COUNTRY]: null })
		expect(countryInput()).toHaveFocus()
	})

	it('adds a picked language to the end', () => {
		const { onChange } = renderFields(MOCK_TRAVELLER_PROFILE)

		search(languagesInput(), 'Fr')
		fireEvent.click(screen.getByRole('option', { name: 'French' }))

		expect(onChange).toHaveBeenCalledWith(LANGUAGES, [
			...MOCK_TRAVELLER_PROFILE[LANGUAGES],
			'fr',
		])
	})

	it('shows the picked languages as pills in pick order', () => {
		renderFields(MOCK_TRAVELLER_PROFILE)

		const list = screen.getByRole('list', {
			name: SELECTED_LANGUAGES_LABEL,
		})
		expect(
			within(list)
				.getAllByTestId(TRAVELLER_PROFILE_GROUP.LANGUAGE_PILL)
				.map((pill) => pill.firstChild.textContent),
		).toEqual(['Spanish', 'English'])
	})

	it.each([
		['offers a language not yet picked', EMPTY, ['English']],
		['does not offer a picked language', MOCK_TRAVELLER_PROFILE, []],
	])('%s', (_, value, expected) => {
		renderFields(value)

		search(languagesInput(), 'Engl')

		expect(optionLabels()).toEqual(expected)
	})

	it('removes a language and focuses the languages search', () => {
		const { onChange } = renderFields(MOCK_TRAVELLER_PROFILE)

		fireEvent.click(
			screen.getByRole('button', { name: REMOVE_LABEL('Spanish') }),
		)

		expect(onChange).toHaveBeenCalledWith(LANGUAGES, ['en'])
		expect(languagesInput()).toHaveFocus()
	})

	it.each([
		['an empty country search', countryInput, '', ''],
		[
			'a country search with matches',
			countryInput,
			'Sw',
			TRAVELLER_PROFILE_CONFIG.COUNTRIES_FOUND(2),
		],
		[
			'a country search with none',
			countryInput,
			'Zzz',
			TRAVELLER_PROFILE_CONFIG.NO_COUNTRIES,
		],
		['an empty language search', languagesInput, '', ''],
		[
			'a language search with one match',
			languagesInput,
			'Fr',
			TRAVELLER_PROFILE_CONFIG.LANGUAGES_FOUND(1),
		],
		[
			'a language search with none',
			languagesInput,
			'Zzz',
			TRAVELLER_PROFILE_CONFIG.NO_LANGUAGES,
		],
	])('announces %s', (_, input, query, expected) => {
		renderFields()

		search(input(), query)

		expect(input()).toHaveAccessibleDescription(expected)
	})

	it('disables the searches and remove buttons', () => {
		renderFields(
			{ [LANGUAGES]: MOCK_TRAVELLER_PROFILE[LANGUAGES] },
			{ disabled: true },
		)

		expect(countryInput()).toBeDisabled()
		expect(languagesInput()).toBeDisabled()
		screen
			.getAllByRole('button', {
				name: new RegExp(`^${REMOVE_LABEL('')}`),
			})
			.forEach((button) => expect(button).toBeDisabled())
	})

	it('disables the country remove button', () => {
		renderFields(MOCK_TRAVELLER_PROFILE, { disabled: true })

		expect(
			screen.getByRole('button', { name: REMOVE_LABEL('Spain') }),
		).toBeDisabled()
	})
})
