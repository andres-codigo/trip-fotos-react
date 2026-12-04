import os from 'node:os'
import path from 'node:path'

// Writers whose targets cannot be read off the command line
const UNRESOLVABLE =
	/\bsed\s+-[a-zA-Z]*i|\bperl\s+-[a-zA-Z]*i|\bgit\s+(rm|mv|apply)\b|\bpython3?\s+(-\S+\s+)*-?\s*<<|\bnode\s+-e/

const REDIRECT = /(?<![\w>&-])\d?>>?\s*([^\s&|;)<>]+)/g
const TARGET_COMMANDS = new Set(['tee', 'cp', 'mv', 'rm', 'touch'])

const HEREDOC = /<<-?\s*(['"]?)(\w+)\1([^\n]*)\n([\s\S]*?)\n\2(?=\n|$)/g
const QUOTED = /"(?:\\.|[^"\\])*"|'[^']*'/g

// Drops heredoc bodies and quoted text, so words inside an issue or PR body never look like commands
const stripQuoted = (command) =>
	command.replace(HEREDOC, '<<$2$3').replace(QUOTED, '""')

// The heredoc bodies and quoted text that stripQuoted drops, where an inline script names its files
const quotedParts = (command) => [
	...[...command.matchAll(HEREDOC)].map((match) => match[4]),
	...(command.match(QUOTED) ?? []),
]

const isInside = (parent, child) =>
	child === parent || child.startsWith(`${parent}${path.sep}`)

// A target that cannot be resolved (quoted or a variable) counts as inside the repository
const resolves = (target) => target !== '""' && !target.includes('$')

const resolveFrom = (cwd, target) =>
	path.resolve(cwd, target.replace(/^~(?=\/|$)/, os.homedir()))

const wordsOf = (segment) =>
	segment
		.trim()
		.split(/\s+/)
		.filter((word) => word && !/^\w+=/.test(word))

const targetsOf = (segment, words) => {
	const targets = [...segment.matchAll(REDIRECT)].map((match) => match[1])
	if (!TARGET_COMMANDS.has(words[0])) return targets

	const args = words.slice(1).filter((word) => !word.startsWith('-'))
	return [...targets, ...(words[0] === 'cp' ? args.slice(-1) : args)]
}

// Each segment runs where the last `cd` before it left the shell; a `cd` that cannot be resolved counts as into the repository
export const writesInRepo = (command, { cwd, repoRoot }) => {
	const namesRepo = quotedParts(command).some((part) =>
		part.includes(repoRoot),
	)
	const writesTo = (dir, target) =>
		!resolves(target) || isInside(repoRoot, resolveFrom(dir, target))
	let dir = cwd

	for (const segment of stripQuoted(command).split(/[;&|\n]+/)) {
		const words = wordsOf(segment)

		if (words[0] === 'cd') {
			const target = words[1]
			dir =
				target && target !== '-' && resolves(target)
					? resolveFrom(dir, target)
					: repoRoot
			continue
		}

		// An inline script is a repo write when it runs in the repository, names it, or is given a file in it
		if (
			UNRESOLVABLE.test(segment) &&
			(isInside(repoRoot, dir) ||
				namesRepo ||
				words
					.slice(1)
					.filter((word) => resolves(word) && !/^[-<]/.test(word))
					.some((word) => writesTo(dir, word)))
		)
			return true

		if (targetsOf(segment, words).some((target) => writesTo(dir, target)))
			return true
	}

	return false
}
