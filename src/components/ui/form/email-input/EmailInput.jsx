import { useState } from 'react'
import PropTypes from 'prop-types'

import { EMAIL_INPUT } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import Input from '@/components/ui/form/input/Input'

import { suggestEmail } from '@/utils/validation'

const HINT = GLOBAL.EMAIL_TYPO_HINT

// Every other prop goes to Input. An email field that, once left, offers the address a near-miss of a common provider most likely meant; it never blocks submit
const EmailInput = ({
	id,
	value,
	onChange,
	onBlur,
	isValid = true,
	disabled = false,
	...rest
}) => {
	// The suggestion is kept with the value it was worked out for, so typing anything else hides it
	const [hint, setHint] = useState(null)
	const [applied, setApplied] = useState('')

	const handleChange = (e) => {
		setApplied('')
		onChange(e)
	}

	const handleBlur = (e) => {
		onBlur?.(e)
		const suggestion = suggestEmail(e.target.value)
		if (suggestion) setApplied('')
		setHint(
			suggestion && {
				...suggestion,
				local: suggestion.kept.slice(
					0,
					suggestion.kept.lastIndexOf('@'),
				),
				domainStart: suggestion.kept.slice(
					suggestion.kept.lastIndexOf('@') + 1,
				),
				for: e.target.value.trim(),
			},
		)
	}

	const handleUse = () => {
		onChange({ target: { value: hint.address } })
		setApplied(HINT.APPLIED(hint.address))
		setHint(null)
		document.getElementById(id)?.focus()
	}

	const isHintShown =
		hint && String(value).trim() === hint.for && isValid && !disabled

	return (
		<div>
			<Input
				id={id}
				type="email"
				value={value}
				onChange={handleChange}
				onBlur={handleBlur}
				isValid={isValid}
				disabled={disabled}
				{...rest}
			/>
			{/* One live region for the hint and the change it made, so the form's own status stays the only role="status" */}
			<div aria-live="polite">
				{applied && <span className="sr-only">{applied}</span>}
				{isHintShown && (
					<div
						className="flex items-center gap-2 text-sm leading-[1.45] text-text-muted"
						data-cy={EMAIL_INPUT.HINT}>
						<span className="min-w-0 flex-1 wrap-break-word">
							{HINT.PROMPT} {hint.local}@
							{/* A narrow card breaks the address after the @, never inside the domain where the fix is bold */}
							<wbr />
							<span
								className="whitespace-nowrap"
								data-cy={EMAIL_INPUT.DOMAIN}>
								{hint.domainStart}
								<b className="font-bold text-text">
									{hint.fix}
								</b>
								?
							</span>
						</span>
						<button
							type="button"
							className="-mr-2 min-h-11 min-w-14 flex-none cursor-pointer rounded-md border-0 bg-transparent px-2 font-medium text-accent-text hover:bg-surface-accent"
							aria-label={HINT.USE_LABEL(hint.address)}
							onClick={handleUse}
							data-cy={EMAIL_INPUT.USE}>
							{HINT.USE}
						</button>
					</div>
				)}
			</div>
		</div>
	)
}

EmailInput.propTypes = {
	id: PropTypes.string.isRequired,
	value: PropTypes.string.isRequired,
	onChange: PropTypes.func.isRequired,
	onBlur: PropTypes.func,
	isValid: PropTypes.bool,
	disabled: PropTypes.bool,
}

export default EmailInput
