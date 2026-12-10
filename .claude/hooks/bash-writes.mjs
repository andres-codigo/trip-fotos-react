import os from 'node:os'
import path from 'node:path'

// Writers whose targets cannot be read off the command line
const UNRESOLVABLE =
	/\bsed\s+-[a-zA-Z]*i|\bperl\s+-[a-zA-Z]*i|\bgit\s+(rm|mv|apply)\b|\bpython3?\s+(-\S+\s+)*-?\s*<<|\bnode\s+-e/
// In-place editors take the files they write as arguments
const IN_PLACE = /^(sed|perl)$/
// Scripts name the files they write only as string literals
const INLINE_SCRIPT = /\bpython3?\s+(-\S+\s+)*-?\s*<<|\bnode\s+-e/
const STRING_LITERAL = /(['"])([^'"\s]+)\1/g
const PATH_LIKE = /\/|\.\w+$/

const REDIRECT = /(?<![\w>&-])\d?>>?\s*([^\s&|;)<>]+)/g
const TARGET_COMMANDS = new Set(['tee', 'cp', 'mv', 'rm', 'touch'])

const HEREDOC = /<<-?\s*(['"]?)(\w+)\1([^\n]*)\n([\s\S]*?)\n\2(?=\n|$)/g
const QUOTED = /"(?:\\.|[^"\\])*"|'[^']*'/g
// A quoted path with no space, variable or shell character stays readable as a target
const PLAIN_QUOTED = /^(["'])([\w./~@+,=:-]+)\1$/

// Drops heredoc bodies and quoted text, so words inside an issue or PR body never look like commands
const stripQuoted = (command) =>
	command
		.replace(HEREDOC, '<<$2$3')
		.replace(QUOTED, (quoted) => quoted.match(PLAIN_QUOTED)?.[2] ?? '""')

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

// The paths an inline script's string literals name, as it writes only to files it names
const scriptPaths = (command) =>
	quotedParts(command).flatMap((part) =>
		[...part.matchAll(STRING_LITERAL)]
			.map((match) => match[2])
			.filter((literal) => PATH_LIKE.test(literal)),
	)

// Each segment runs where the last `cd` before it left the shell; a `cd` that cannot be resolved counts as into the repository. A gitignored target (isIgnored) is not a repo write
export const writesInRepo = (
	command,
	{ cwd, repoRoot, isIgnored = () => false },
) => {
	const namesRepo = quotedParts(command).some((part) =>
		part.includes(repoRoot),
	)
	const writesTo = (dir, target) => {
		if (!resolves(target)) return true
		const absolute = resolveFrom(dir, target)
		return isInside(repoRoot, absolute) && !isIgnored(absolute)
	}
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

		if (UNRESOLVABLE.test(segment)) {
			const args = words.slice(1).filter((word) => !/^[-<]/.test(word))

			// An in-place editor writes the files after its script, which follows -e or comes first
			if (IN_PLACE.test(words[0])) {
				const files = args.slice(1)
				if (files.length > 0) {
					if (files.some((file) => writesTo(dir, file))) return true
					continue
				}
			}

			// An inline script that names only paths outside the repository, or ignored in it, writes none of its files
			const paths = INLINE_SCRIPT.test(segment)
				? scriptPaths(command)
				: []
			const outsideOnly =
				paths.length > 0 && !paths.some((file) => writesTo(dir, file))

			// Otherwise it is a repo write when it runs in the repository, names it, or is given a file in it
			const files = args.filter(resolves)
			if (
				!outsideOnly &&
				(isInside(repoRoot, dir) ||
					namesRepo ||
					files.some((word) => writesTo(dir, word)))
			)
				return true
		}

		if (targetsOf(segment, words).some((target) => writesTo(dir, target)))
			return true
	}

	return false
}
