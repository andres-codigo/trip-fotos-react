// Every upload path carries its own random id, so a URL's content never changes and browsers can keep it for a year without asking Storage again
export const STORAGE_CACHE_CONTROL = 'public, max-age=31536000, immutable'
