import { describe, expect, it, vi } from 'vitest'

import { STALE_PAGE_RELOAD } from '@/constants/ui'

import reloadOnStalePage from '@/utils/reloadOnStalePage'

const NOW = 1_000_000

const memoryStorage = (initial = {}) => {
	const values = { ...initial }
	return {
		getItem: (key) => values[key] ?? null,
		setItem: (key, value) => {
			values[key] = value
		},
	}
}

const run = (storage) => {
	const event = { preventDefault: vi.fn() }
	const reload = vi.fn()
	const reloaded = reloadOnStalePage(event, { storage, reload, now: NOW })
	return { event, reload, reloaded }
}

describe('reloadOnStalePage', () => {
	it('reloads once and stops the error when no reload has just happened', () => {
		const storage = memoryStorage()
		const { event, reload, reloaded } = run(storage)

		expect(reloaded).toBe(true)
		expect(reload).toHaveBeenCalledTimes(1)
		expect(event.preventDefault).toHaveBeenCalled()
		expect(storage.getItem(STALE_PAGE_RELOAD.STORAGE_KEY)).toBe(String(NOW))
	})

	it('lets the error through, without reloading, when it reloaded within the guard', () => {
		const storage = memoryStorage({
			[STALE_PAGE_RELOAD.STORAGE_KEY]: String(
				NOW - STALE_PAGE_RELOAD.GUARD_MS + 1,
			),
		})
		const { event, reload, reloaded } = run(storage)

		expect(reloaded).toBe(false)
		expect(reload).not.toHaveBeenCalled()
		expect(event.preventDefault).not.toHaveBeenCalled()
	})

	it('reloads again for a later deploy, once the guard has passed', () => {
		const storage = memoryStorage({
			[STALE_PAGE_RELOAD.STORAGE_KEY]: String(
				NOW - STALE_PAGE_RELOAD.GUARD_MS,
			),
		})

		expect(run(storage).reload).toHaveBeenCalledTimes(1)
	})

	it('does not reload when storage is unavailable, as nothing would stop a loop', () => {
		const storage = {
			getItem: () => {
				throw new Error('SecurityError')
			},
		}
		const { reload, reloaded } = run(storage)

		expect(reloaded).toBe(false)
		expect(reload).not.toHaveBeenCalled()
	})
})
