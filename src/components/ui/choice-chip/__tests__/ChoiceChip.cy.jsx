import { useState } from 'react'

import PropTypes from 'prop-types'

import { CHOICE_CHIP, CHOICE_CHIP_SELECTORS } from '@/constants/test'

import ChoiceChip from '@/components/ui/choice-chip/ChoiceChip'

const StatefulChip = ({ type = 'checkbox', className }) => {
	const [checked, setChecked] = useState(false)
	return (
		<ChoiceChip
			id="kind-road-trip"
			type={type}
			name={type === 'radio' ? 'kind' : undefined}
			label="Road trip"
			count={3}
			checked={checked}
			onChange={setChecked}
			className={className}
			data-cy={CHOICE_CHIP.ROOT}
		/>
	)
}

StatefulChip.propTypes = {
	type: PropTypes.oneOf(['checkbox', 'radio']),
	className: PropTypes.string,
}

// Cypress key events are untrusted, so Space would not click and focus would not read as keyboard focus; press real keys through the Chrome DevTools protocol
const realPress = (key, code, keyCode) => {
	const send = (type, extra = {}) =>
		Cypress.automation('remote:debugger:protocol', {
			command: 'Input.dispatchKeyEvent',
			params: {
				type,
				key,
				code,
				windowsVirtualKeyCode: keyCode,
				...extra,
			},
		})
	return cy.then(() =>
		send(
			key === ' ' ? 'keyDown' : 'rawKeyDown',
			key === ' ' ? { text: ' ' } : {},
		).then(() => send('keyUp')),
	)
}

const chip = () => cy.get(CHOICE_CHIP_SELECTORS.ROOT)
const input = () => chip().find('input')

describe('<ChoiceChip />', () => {
	;['checkbox', 'radio'].forEach((type) => {
		it(`has no axe violations as a ${type}, resting and selected`, () => {
			cy.mount(<StatefulChip type={type} />)
			cy.checkA11y()
			chip().click()
			input().should('be.checked')
			cy.checkA11y()
		})
	})

	it('is a 44px pill that fills and takes an accent edge when selected', () => {
		cy.mount(<StatefulChip />)

		chip().invoke('outerHeight').should('be.at.least', 44)
		chip().should('have.css', 'border-top-color', 'rgb(133, 127, 110)')
		chip().click()
		chip()
			.should('have.css', 'background-color', 'rgb(44, 53, 35)')
			.and('have.css', 'border-top-color', 'rgb(169, 201, 138)')
	})

	it("keeps the selected fill over a caller's background", () => {
		cy.mount(<StatefulChip className="bg-bg" />)

		chip().click()
		chip().should('have.css', 'background-color', 'rgb(44, 53, 35)')
	})

	it('draws the focus ring round the chip when the hidden input has keyboard focus', () => {
		cy.mount(<StatefulChip />)

		input().focus()
		realPress('Shift', 'ShiftLeft', 16)
		chip()
			.should('have.css', 'outline-style', 'solid')
			.and('have.css', 'outline-width', '3px')
			.and('have.css', 'outline-offset', '2px')
	})

	it('clears a picked radio on a second click or Space, and Space picks it again', () => {
		cy.mount(<StatefulChip type="radio" />)

		chip().click()
		input().should('be.checked')
		chip().click()
		input().should('not.be.checked')

		chip().click()
		input().should('be.checked')
		input().focus()
		realPress(' ', 'Space', 32)
		input().should('not.be.checked')
		realPress(' ', 'Space', 32)
		input().should('be.checked')
	})
})
