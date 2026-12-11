import { ERROR_SUMMARY_SELECTORS } from '@/constants/test'

import ErrorSummary from '@/components/ui/form/error-summary/ErrorSummary'

const ERRORS = [
	{ id: 'first-name', message: 'Enter your first name' },
	{ id: 'last-name', message: 'Enter your last name' },
]

const Form = () => (
	<form className="flex flex-col gap-4">
		<ErrorSummary errors={ERRORS} />
		<label htmlFor={ERRORS[0].id}>First name</label>
		<input id={ERRORS[0].id} />
		<label htmlFor={ERRORS[1].id}>Last name</label>
		<input id={ERRORS[1].id} />
	</form>
)

describe('<ErrorSummary />', () => {
	it('has no axe violations', () => {
		cy.mount(<Form />)
		cy.get(ERROR_SUMMARY_SELECTORS.ROOT).should('be.visible')
		cy.checkA11y()
	})

	it('draws a 2px edge in the danger colour', () => {
		cy.mount(<Form />)
		cy.get(ERROR_SUMMARY_SELECTORS.LINK)
			.first()
			.then(($link) => {
				const danger = getComputedStyle($link[0]).color
				cy.get(ERROR_SUMMARY_SELECTORS.ROOT)
					.should('have.css', 'border-top-width', '2px')
					.and('have.css', 'border-top-style', 'solid')
					.and('have.css', 'border-top-color', danger)
			})
	})

	// Script focuses it after a failed submit and it holds links, so it keeps the ring other tabindex -1 targets drop
	it('shows the focus ring when focused', () => {
		cy.mount(<Form />)
		cy.get(ERROR_SUMMARY_SELECTORS.ROOT)
			.focus()
			.should('have.css', 'outline-style', 'solid')
			.and('have.css', 'outline-width', '3px')
			.and('have.css', 'outline-color', 'rgb(255, 243, 196)')
	})
})
