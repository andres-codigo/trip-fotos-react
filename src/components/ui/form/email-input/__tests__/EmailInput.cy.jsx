import { EMAIL_INPUT_SELECTORS } from '@/constants/test'

import EmailInput from '@/components/ui/form/email-input/EmailInput'

const ID = 'email'
const LABEL = 'Email'
const VALUE = 'amara.okafor@icloud.co'

describe('<EmailInput />', () => {
	it('gives Use it a 44px target and has no axe violations with the hint shown', () => {
		cy.mount(
			<EmailInput
				id={ID}
				label={LABEL}
				value={VALUE}
				onChange={() => {}}
			/>,
		)
		cy.get(`#${ID}`).focus().blur()

		cy.get(EMAIL_INPUT_SELECTORS.HINT).should('be.visible')
		cy.get(EMAIL_INPUT_SELECTORS.USE)
			.invoke('outerHeight')
			.should('be.gte', 44)
		cy.checkA11y()
	})

	// In a narrow card the address broke anywhere, splitting the bold fix from the rest of the domain
	it('breaks a long address after the @, keeping the domain on one line', () => {
		cy.mount(
			<div style={{ width: 200 }}>
				<EmailInput
					id={ID}
					label={LABEL}
					value={VALUE}
					onChange={() => {}}
				/>
			</div>,
		)
		cy.get(`#${ID}`).focus().blur()

		cy.get(EMAIL_INPUT_SELECTORS.DOMAIN).then(($domain) => {
			const lineHeight = parseFloat(
				getComputedStyle($domain[0]).lineHeight,
			)
			expect($domain[0].getBoundingClientRect().height).to.be.lessThan(
				lineHeight * 1.5,
			)
		})
	})
})
