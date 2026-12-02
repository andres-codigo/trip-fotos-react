import {
	EMAIL_TYPO_PROVIDERS,
	VALIDATION_MESSAGES,
} from '@/constants/validation'

export const validateEmail = (value) => {
	const isValid =
		/^[a-zA-Z0-9]+(?:[._+-][a-zA-Z0-9]+)*@[a-zA-Z0-9]+(?:[._-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,6}$/.test(
			value,
		)

	return {
		isValid,
		message: isValid ? '' : VALIDATION_MESSAGES.EMAIL_INVALID,
	}
}

export const validatePassword = (value) => {
	if (!value) {
		return {
			isValid: false,
			message: VALIDATION_MESSAGES.PASSWORD_REQUIRED,
		}
	}

	const isValid = value.length >= 6

	return {
		isValid,
		message: isValid ? '' : VALIDATION_MESSAGES.PASSWORD_TOO_SHORT,
	}
}

// Optimal string alignment distance: insertions, deletions, substitutions and swaps of two neighbours
const editDistance = (a, b) => {
	const d = Array.from({ length: a.length + 1 }, (_, i) =>
		Array.from({ length: b.length + 1 }, (_, j) =>
			i === 0 ? j : j === 0 ? i : 0,
		),
	)
	for (let i = 1; i <= a.length; i++) {
		for (let j = 1; j <= b.length; j++) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1
			d[i][j] = Math.min(
				d[i - 1][j] + 1,
				d[i][j - 1] + 1,
				d[i - 1][j - 1] + cost,
			)
			if (
				i > 1 &&
				j > 1 &&
				a[i - 1] === b[j - 2] &&
				a[i - 2] === b[j - 1]
			) {
				d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
			}
		}
	}
	return d[a.length][b.length]
}

// Two slips on a long domain, one on a short one, so me.com does not claim every two-letter domain
const maxSlips = (provider) => (provider.length >= 9 ? 2 : 1)

// A near miss of a listed provider, split where it first differs so the fix can be shown in bold; null for anything else
export const suggestEmail = (value) => {
	const address = value.trim()
	if (!validateEmail(address).isValid) return null

	const at = address.lastIndexOf('@')
	const local = address.slice(0, at)
	const domain = address.slice(at + 1).toLowerCase()
	if (EMAIL_TYPO_PROVIDERS.includes(domain)) return null

	let best = null
	EMAIL_TYPO_PROVIDERS.forEach((provider) => {
		const distance = editDistance(domain, provider)
		if (
			distance <= maxSlips(provider) &&
			(!best || distance < best.distance)
		) {
			best = { provider, distance }
		}
	})
	if (!best) return null

	let same = 0
	while (domain[same] === best.provider[same]) same++
	// The bold starts one letter early, as drawn, so a one-letter fix still reads ("icloud.c**om**")
	same = Math.max(0, same - 1)

	return {
		address: `${local}@${best.provider}`,
		kept: `${local}@${best.provider.slice(0, same)}`,
		fix: best.provider.slice(same),
	}
}
