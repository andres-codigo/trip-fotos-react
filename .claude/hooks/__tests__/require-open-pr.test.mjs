import { afterAll, beforeAll } from 'vitest'

import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const HOOK = path.resolve('.claude/hooks/require-open-pr.mjs')

let repo
let scratch

const run = (command) =>
	spawnSync('node', [HOOK], {
		input: JSON.stringify({ cwd: repo, tool_input: { command } }),
		encoding: 'utf8',
	})

beforeAll(() => {
	repo = mkdtempSync(path.join(os.tmpdir(), 'hook-repo-'))
	scratch = mkdtempSync(path.join(os.tmpdir(), 'hook-scratch-'))
	spawnSync('git', ['init', '-q', '-b', 'main', repo])
	writeFileSync(path.join(repo, '.gitignore'), '__tmp/\n')
})

afterAll(() => {
	rmSync(repo, { recursive: true, force: true })
	rmSync(scratch, { recursive: true, force: true })
})

describe('require-open-pr on main', () => {
	it.each([
		() => `echo x > ${scratch}/notes.txt`,
		() => `sed -i 's/a/b/' ${scratch}/notes.md`,
		() => `python3 - <<'EOF'\nopen('${scratch}/out.md','w')\nEOF`,
		() => 'cp shot.png __tmp/shot.png',
	])(
		'lets a write outside the repo or into a gitignored folder through: %#',
		(command) => {
			expect(run(command()).status).toBe(0)
		},
	)

	it('blocks a write to a tracked path', () => {
		const result = run('echo x > notes.txt')
		expect(result.status).toBe(2)
		expect(result.stderr).toContain('Edits on main are blocked.')
	})
})
