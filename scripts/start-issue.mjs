import { execFileSync } from 'node:child_process'

const REPO = 'andres-codigo/trip-fotos-react'
const OWNER = 'andres-codigo'
const PROJECT = 2
const PROJECT_ID = 'PVT_kwHOAybMeM4BCojE'

const PREFIXES = {
	feat: 'feature',
	feature: 'feature',
	enhancement: 'enhancement',
	fix: 'fix',
	perf: 'fix',
	docs: 'docs',
	refactor: 'refactor',
	chore: 'chore',
	test: 'test',
}

const KINDS = {
	feature: 'Feature',
	enhancement: 'Feature',
	fix: 'Bug',
	docs: 'Docs',
	refactor: 'Chore',
	chore: 'Chore',
	test: 'Test',
}

export const parseTitle = (title) => {
	const match = /^(\w+)(?:\([^)]*\))?!?:\s*(.+)$/.exec(title)
	const prefix = match && PREFIXES[match[1].toLowerCase()]
	return prefix
		? { prefix, subject: match[2] }
		: { prefix: null, subject: title }
}

export const kindFor = (title) => KINDS[parseTitle(title).prefix] ?? null

export const branchName = (title) => {
	const { prefix, subject } = parseTitle(title)
	const slug = subject
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')
		.split('-')
		.slice(0, 6)
		.join('-')
	return `${prefix ?? 'chore'}/${slug}`
}

// Every #N on the line blocks. Numbers after the word "before" are probably what this issue unblocks, but a wrong guess would hide a real blocker, so they are returned apart and stop the script unless --ignore names them
export const doAfterNumbers = (body) => {
	const line = /^Do after:?\s*(.*)$/im.exec(body ?? '')
	const [head, ...rest] = (line?.[1] ?? '').split(/\bbefore\b/i)
	const numbers = (text) =>
		[...text.matchAll(/#(\d+)/g)].map((m) => Number(m[1]))
	return { blockers: numbers(head), afterBefore: numbers(rest.join(' ')) }
}

// The board's item list lags a few seconds behind a just-created issue's own projectItems, so re-read it until the issue shows up
export const waitForItem = async (
	readItems,
	number,
	{ attempts = 12, wait = (ms) => sleep(ms) } = {},
) => {
	for (let attempt = 0; ; attempt++) {
		const items = readItems()
		const item = items.find((i) => i.content?.number === number)
		if (item || attempt >= attempts) return { items, item }
		await wait(5000)
	}
}

// Issue Intake ignores label events on an issue under 60s old (isJustCreated in .github/scripts/intake.mjs); 5s of margin covers clock skew
const INTAKE_WINDOW_MS = 65_000

export const intakeWait = (createdAt, now = Date.now()) =>
	Math.max(0, new Date(createdAt).getTime() + INTAKE_WINDOW_MS - now)

// Re-adding a label that is already present fires no event, so remove it first; read the labels fresh, since Intake's bot adds the type label after start-up
export const relabel = (readLabels, label, edit) => {
	if (readLabels().some((l) => l.name === label))
		edit('--remove-label', label)
	edit('--add-label', label)
}

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim()
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
const json = (...args) => JSON.parse(gh(...args))
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const flag = (name) => {
	const index = process.argv.indexOf(`--${name}`)
	return index === -1 ? undefined : process.argv[index + 1]
}

// The script cannot tell which model runs it, so the session names itself; no name, no trailer
export const commitMessage = (title, model) => {
	if (model === undefined) return title
	if (!/^Claude [A-Za-z0-9. ]{1,40}$/.test(model)) return null
	return `${title}\n\nCo-Authored-By: ${model} <noreply@anthropic.com>`
}

const stop = (message, code = 1) => {
	console.error(message)
	process.exit(code)
}

const statusOf = (number) =>
	json('issue', 'view', String(number), '--json', 'projectItems')
		.projectItems[0]?.status?.name

// Intake moves the item a few seconds after a label event, so wait for the expected Status
const waitForStatus = async (number, expected) => {
	for (let attempt = 0; attempt < 24; attempt++) {
		if ((await statusOf(number)) === expected) return
		await sleep(5000)
	}
	stop(
		`Status did not reach ${expected} (Issue Intake may have refused a label: check the issue comments). Fix the cause and re-run; never move Status by hand.`,
	)
}

const setField = (itemId, fields, name, option) => {
	const field = fields.find((f) => f.name === name)
	const match = field?.options.find(
		(o) => o.name.toLowerCase() === String(option).toLowerCase(),
	)
	if (!match) {
		stop(
			`${name} "${option}" not found. Options: ${field?.options.map((o) => o.name).join(', ')}`,
			2,
		)
	}
	gh(
		'project',
		'item-edit',
		'--project-id',
		PROJECT_ID,
		'--id',
		itemId,
		'--field-id',
		field.id,
		'--single-select-option-id',
		match.id,
	)
}

const main = async () => {
	const number = Number(process.argv[2])
	if (!number)
		stop(
			'Usage: node scripts/start-issue.mjs <issue> [--workstream <name>] [--kind <name>] [--label <area>] [--model <name>]',
			2,
		)

	if (
		git('branch', '--show-current') !== 'main' ||
		git('status', '--porcelain')
	) {
		stop('Run from a clean main: switch to main and commit or stash first')
	}

	const model = flag('model')
	const message = (title) => commitMessage(title, model)
	if (message('') === null) {
		stop(`--model must look like "Claude Opus 5.5", got ${model}`, 2)
	}

	const issue = json(
		'issue',
		'view',
		String(number),
		'--json',
		'title,body,state,createdAt',
	)
	let status = await statusOf(number)
	if (
		['Done', 'In review', 'In progress'].includes(status) ||
		issue.state !== 'OPEN'
	) {
		stop(`#${number} is ${status ?? issue.state}: stop and report`)
	}

	const open = json(
		'api',
		`repos/${REPO}/issues/${number}/dependencies/blocked_by`,
	)
		.filter((b) => b.state === 'open')
		.map((b) => b.number)
	const { blockers, afterBefore } = doAfterNumbers(issue.body)
	const ignored = (flag('ignore') ?? '').split(',').map(Number)
	const isOpen = (n) =>
		json('issue', 'view', String(n), '--json', 'state').state === 'OPEN'
	for (const n of blockers) if (isOpen(n)) open.push(n)
	const unsure = afterBefore.filter((n) => !ignored.includes(n) && isOpen(n))
	if (unsure.length) {
		stop(
			`${unsure.map((n) => `#${n}`).join(', ')} follows "before" on the Do after line, so it is probably what this issue unblocks, not a blocker. Read the line; if so, re-run with --ignore ${unsure.join(',')}`,
			4,
		)
	}
	if (open.length)
		stop(
			`Open blockers: ${[...new Set(open)].map((n) => `#${n}`).join(', ')}`,
		)

	const { items, item } = await waitForItem(
		() =>
			json(
				'project',
				'item-list',
				String(PROJECT),
				'--owner',
				OWNER,
				'--limit',
				'200',
				'--format',
				'json',
			).items,
		number,
	)
	if (!item) {
		stop(
			`#${number} is not on the project board after a minute: check that Issue Intake ran, then re-run`,
		)
	}
	const fields = json(
		'project',
		'field-list',
		String(PROJECT),
		'--owner',
		OWNER,
		'--format',
		'json',
	).fields

	const workstream = flag('workstream') ?? item?.workstream
	const kind = flag('kind') ?? item?.kind ?? kindFor(issue.title)
	const isEpic = String(kind).toLowerCase() === 'epic'

	// A just-created issue has no Status until the opened Intake run finishes; nudge it only if it never arrives
	if (!status) {
		for (let attempt = 0; attempt < 12 && !status; attempt++) {
			await sleep(5000)
			status = await statusOf(number)
		}
		if (!status) {
			gh(
				'workflow',
				'run',
				'github-issue-intake.yml',
				'-f',
				`issue_number=${number}`,
			)
			await waitForStatus(number, 'Triage')
			status = 'Triage'
		}
	}

	if (status === 'Triage') {
		if (!workstream || !kind) {
			const options = fields
				.find((f) => f.name === 'Workstream')
				.options.map((o) => o.name)
				.join(', ')
			stop(
				`Pick a Workstream (--workstream), one of: ${options}${kind ? '' : '; and a Kind (--kind)'}`,
				2,
			)
		}
		setField(item.id, fields, 'Kind', kind)
		setField(item.id, fields, 'Workstream', workstream)
		const label = flag('label') ?? parseTitle(issue.title).prefix
		if (!label) stop('Pass an area label with --label', 2)
		await sleep(intakeWait(issue.createdAt))
		relabel(
			() =>
				json('issue', 'view', String(number), '--json', 'labels')
					.labels,
			label,
			(...args) => gh('issue', 'edit', String(number), ...args),
		)
		await waitForStatus(number, 'Backlog')
		status = 'Backlog'
	}

	if (status === 'Backlog' && !isEpic) {
		const ready = items.filter(
			(i) =>
				i.status === 'Ready' &&
				i.workstream === (workstream ?? item?.workstream) &&
				i.content?.number !== number,
		)
		if (ready.length)
			stop(
				`Already Ready in this workstream: ${ready.map((i) => `#${i.content.number}`).join(', ')}. Ask which goes first.`,
				3,
			)
		gh('issue', 'edit', String(number), '--add-label', 'ready')
		await waitForStatus(number, 'Ready')
	}

	gh('issue', 'edit', String(number), '--add-label', 'in-progress')
	await waitForStatus(number, 'In progress')

	const branch = branchName(issue.title)
	git('switch', '-c', branch)
	git('commit', '--allow-empty', '-m', message(issue.title))
	git('push', '-u', 'origin', branch)
	const pr = gh(
		'pr',
		'create',
		'--draft',
		'--title',
		issue.title,
		'--body',
		`Closes #${number}\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)`,
	)
	console.log(
		`#${number} started: Kind ${kind ?? 'unchanged'}, Workstream ${workstream ?? 'unchanged'}, branch ${branch}, ${pr}, Status ${await statusOf(number)}`,
	)
}

if (import.meta.url === `file://${process.argv[1]}`) await main()
