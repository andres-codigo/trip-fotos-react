import ErrorMessage from '@/components/ui/error-message/ErrorMessage'

const MESSAGE = 'Invalid email.'

describe('<ErrorMessage />', () => {
	it('shows the message and has no axe violations', () => {
		cy.mount(<ErrorMessage id="email-error">{MESSAGE}</ErrorMessage>)

		cy.contains(MESSAGE).should('be.visible')
		cy.checkA11y()
	})
})
