import { MOCK_CITY_OPTIONS, SELECT } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import Select from '@/components/ui/form/select/Select'

const OPTIONS = MOCK_CITY_OPTIONS
const { LABEL, PLACEHOLDER } = GLOBAL.PHOTO_CITY

describe('<Select />', () => {
	it('is a 44px target and has no axe violations when valid and when showing an error', () => {
		cy.mount(
			<Select
				id={SELECT.ID}
				label={LABEL}
				value=""
				onChange={() => {}}
				options={OPTIONS}
				placeholder={PLACEHOLDER}
			/>,
		)
		cy.get(`#${SELECT.ID}`).invoke('outerHeight').should('be.gte', 44)
		cy.checkA11y()

		cy.mount(
			<Select
				id={SELECT.ID}
				label={LABEL}
				value=""
				onChange={() => {}}
				options={OPTIONS}
				placeholder={PLACEHOLDER}
				isValid={false}
				message="Choose a city."
			/>,
		)
		cy.checkA11y()
	})
})
