import { SELECT } from '@/constants/test'

import Select from '@/components/ui/form/select/Select'

const OPTIONS = [
	{ value: 'paris', label: 'Paris, France' },
	{ value: 'rome', label: 'Rome, Italy' },
]

describe('<Select />', () => {
	it('is a 44px target and has no axe violations when valid and when showing an error', () => {
		cy.mount(
			<Select
				id={SELECT.ID}
				label="City"
				value=""
				onChange={() => {}}
				options={OPTIONS}
				placeholder="Choose a city"
			/>,
		)
		cy.get(`#${SELECT.ID}`).invoke('outerHeight').should('be.gte', 44)
		cy.checkA11y()

		cy.mount(
			<Select
				id={SELECT.ID}
				label="City"
				value=""
				onChange={() => {}}
				options={OPTIONS}
				placeholder="Choose a city"
				isValid={false}
				message="Choose a city."
			/>,
		)
		cy.checkA11y()
	})
})
