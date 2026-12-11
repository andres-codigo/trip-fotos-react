import { useState } from 'react'

import PropTypes from 'prop-types'

import {
	COMBOBOX_SELECTORS,
	MOCK_TRAVELLER_PROFILE,
	TRAVELLER_PROFILE_GROUP_SELECTORS,
} from '@/constants/test'
import { TRAVELLER_PROFILE_FIELDS } from '@/constants/travellers'

import TravellerProfileFields from '@/components/forms/traveller-profile-fields/TravellerProfileFields'

const { HOME_COUNTRY, LANGUAGES } = TRAVELLER_PROFILE_FIELDS

// Holds the values like the registration form does
const StatefulFields = ({ initial }) => {
	const [value, setValue] = useState(initial)
	return (
		<TravellerProfileFields
			value={value}
			onChange={(field, next) =>
				setValue((previous) => ({ ...previous, [field]: next }))
			}
		/>
	)
}

StatefulFields.propTypes = {
	initial: PropTypes.object.isRequired,
}

describe('<TravellerProfileFields />', () => {
	it('has no axe violations with a country and two languages set', () => {
		cy.mount(<StatefulFields initial={MOCK_TRAVELLER_PROFILE} />)

		cy.get(TRAVELLER_PROFILE_GROUP_SELECTORS.COUNTRY_PILL).should(
			'be.visible',
		)
		cy.checkA11y()
	})

	it('has no axe violations with the listbox open', () => {
		cy.mount(
			<StatefulFields
				initial={{
					[HOME_COUNTRY]: null,
					[LANGUAGES]: MOCK_TRAVELLER_PROFILE[LANGUAGES],
				}}
			/>,
		)

		cy.get(COMBOBOX_SELECTORS.INPUT).first().type('Sw')
		cy.get(COMBOBOX_SELECTORS.LISTBOX).should('be.visible')
		cy.checkA11y()
	})

	// The focus ring reaches 5px outside the field, so 12px keeps it clear of the chips
	it('starts the language chips 12px under the search field', () => {
		cy.mount(<StatefulFields initial={MOCK_TRAVELLER_PROFILE} />)

		cy.get(COMBOBOX_SELECTORS.INPUT)
			.last()
			.then(([input]) => {
				cy.get(TRAVELLER_PROFILE_GROUP_SELECTORS.LANGUAGE_PILL)
					.first()
					.then(([pill]) => {
						expect(
							pill.getBoundingClientRect().top -
								input.getBoundingClientRect().bottom,
						).to.be.at.least(12)
					})
			})
	})
})
