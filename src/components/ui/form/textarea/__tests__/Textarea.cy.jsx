import { TEXTAREA } from '@/constants/test'

import Textarea from '@/components/ui/form/textarea/Textarea'

const LABEL = 'Test Label'

describe('<Textarea />', () => {
	it('has no axe violations when valid and when showing an error', () => {
		cy.mount(
			<Textarea
				id={TEXTAREA.ID}
				label={LABEL}
				value=""
				onChange={() => {}}
			/>,
		)
		cy.checkA11y()

		cy.mount(
			<Textarea
				id={TEXTAREA.ID}
				label={LABEL}
				value=""
				onChange={() => {}}
				isValid={false}
				message="Error message"
			/>,
		)
		cy.checkA11y()
	})
})
