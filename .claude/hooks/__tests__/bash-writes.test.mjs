import { writesInRepo } from '../bash-writes.mjs'

const context = { cwd: '/repo', repoRoot: '/repo' }
const writes = (command, overrides = {}) =>
	writesInRepo(command, { ...context, ...overrides })

describe('writesInRepo', () => {
	it.each([
		'echo x > notes.txt',
		'echo x >> src/notes.txt',
		"cat > a.md <<'EOF'\nbody\nEOF",
		'sed -i s/a/b/ README.md',
		"python3 - <<'EOF'\nopen('f','w').write('x')\nEOF",
		"node -e \"require('fs').writeFileSync('f','x')\"",
		'rm -r src/old',
		'cp a.txt b.txt',
		'mv a.txt b.txt',
		'touch new.txt',
		'echo x | tee out.txt',
		'git rm src/old.js',
		'git apply fix.patch',
		'echo x > "$FILE"',
		'echo x > "spaced name.txt"',
		'echo x > /repo/docs/a.md',
		'echo x > "src/a.txt"',
		"sed -i 's/a/b/' /tmp/s/a.md README.md",
		"python3 - <<'EOF'\nopen('/tmp/s/a.md','w')\nopen('src/b.js','w')\nEOF",
	])('flags %j', (command) => {
		expect(writes(command)).toBe(true)
	})

	it.each([
		'git status',
		'ls 2>&1 | grep x',
		'echo x > /dev/null',
		'echo x > /tmp/scratch.txt',
		'cp a.txt /tmp/b.txt',
		'rm /tmp/old.txt',
		'cat src/a.js > ~/.claude/memory.md',
		'echo x > /home/other/notes.md',
		'echo "a > b"',
		'gh issue create --title "t" --body "mentions git rm and sed -i"',
		'gh pr create --body "$(cat <<\'EOF\'\nuses git rm and > redirects\nEOF\n)"',
		"gh pr list --json n -q '.[]|select(.n>1)'",
		'cat src/a.js > "/tmp/s/out.txt"',
		"sed -i 's/a/b/' /tmp/s/notes.md",
		"perl -pi -e 's/a/b/' /tmp/s/notes.md",
		"python3 - <<'EOF'\nopen('/tmp/s/out.md','w').write('x')\nEOF",
	])('allows %j', (command) => {
		expect(writes(command, { cwd: '/repo' })).toBe(false)
	})

	it('still flags in-repo writes when the repository lives under /tmp', () => {
		const inTmp = { cwd: '/tmp/clone', repoRoot: '/tmp/clone' }
		expect(writes('echo x > notes.txt', inTmp)).toBe(true)
		expect(writes('echo x > /tmp/other/notes.txt', inTmp)).toBe(false)
	})

	describe('follows a cd earlier in the command', () => {
		it.each([
			"cd /tmp/s; python3 - <<'EOF'\nopen('2.md','w').write('x')\nEOF",
			"cd ~/.claude/memory; sed -i 's/a/b/' MEMORY.md",
			"cd /tmp/s && node -e \"require('fs').writeFileSync('f','x')\"",
			'cd /tmp/s; git apply fix.patch',
			'cd /tmp/s; echo x > notes.txt',
			"cd /tmp/s; python3 - <<'EOF'\nopen('a','w')\nEOF\ncd /repo; gh pr view",
		])('allows %j', (command) => {
			expect(writes(command)).toBe(false)
		})

		it.each([
			"cd /tmp/s; sed -i 's/a/b/' /repo/README.md",
			"cd /tmp/s; sed -i 's/a/b/' ../../repo/README.md",
			"cd /tmp/s; python3 - <<'EOF'\nopen('/repo/a.md','w')\nEOF",
			"cd /tmp/s; node -e \"require('fs').writeFileSync('/repo/f','x')\"",
			"cd /tmp/s; cd /repo; sed -i 's/a/b/' README.md",
			"cd /tmp/s; cd ../../repo/src; python3 - <<'EOF'\nopen('a','w')\nEOF",
			'cd "$DIR"; sed -i \'s/a/b/\' a.md',
			"cd; sed -i 's/a/b/' a.md",
			'cd /tmp/s; echo x > /repo/notes.txt',
			'cd /tmp/s; git rm /repo/src/old.js',
		])('flags %j', (command) => {
			expect(writes(command)).toBe(true)
		})
	})

	describe('passes gitignored targets', () => {
		const ignored = {
			isIgnored: (target) => target.startsWith('/repo/__tmp/'),
		}

		it.each([
			'cp shot.png __tmp/shot.png',
			'echo x > __tmp/notes.txt',
			"sed -i 's/a/b/' __tmp/notes.md",
			"python3 - <<'EOF'\nopen('__tmp/out.json','w')\nEOF",
		])('allows %j', (command) => {
			expect(writes(command, ignored)).toBe(false)
		})

		it.each(['cp shot.png src/shot.png', "sed -i 's/a/b/' src/a.js"])(
			'flags %j',
			(command) => {
				expect(writes(command, ignored)).toBe(true)
			},
		)
	})

	it('resolves relative targets against the working directory', () => {
		expect(writes('echo x > out.txt', { cwd: '/elsewhere' })).toBe(false)
		expect(writes('echo x > ../repo/out.txt', { cwd: '/repo/src' })).toBe(
			true,
		)
	})
})
