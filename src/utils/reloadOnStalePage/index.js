import { STALE_PAGE_RELOAD } from '@/constants/ui'

const { STORAGE_KEY, GUARD_MS } = STALE_PAGE_RELOAD

// Handles Vite's vite:preloadError. Returns whether it reloaded; when it does not, the import error goes on to the route's error screen
const reloadOnStalePage = (
	event,
	{
		storage = window.sessionStorage,
		reload = () => window.location.reload(),
		now = Date.now(),
	} = {},
) => {
	try {
		const lastReload = Number(storage.getItem(STORAGE_KEY))
		if (lastReload && now - lastReload < GUARD_MS) return false
		storage.setItem(STORAGE_KEY, String(now))
	} catch {
		// Without storage there is no guard, so reloading could loop
		return false
	}
	event.preventDefault()
	reload()
	return true
}

export default reloadOnStalePage
