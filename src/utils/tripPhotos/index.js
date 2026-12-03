// The database turns a sparse array into an object, so each list is read by index either way
export const toTripPhotos = ({
	files,
	fileDimensions,
	fileThumbnails,
	fileAlts,
} = {}) =>
	Object.values(files ?? {}).map((url, index) => ({
		url,
		dimensions: fileDimensions?.[index] ?? null,
		thumbnails: fileThumbnails?.[index] ?? null,
		alt: fileAlts?.[index] ?? '',
	}))

export const thumbnailUrlsOf = (thumbnails) =>
	Object.values(thumbnails ?? {}).map(({ url }) => url)

// Items named in order come first, in that order; any it does not name keep their own order after them
export const applyOrder = (items, order, keyOf) => {
	const rank = new Map(order.map((key, index) => [key, index]))
	const ranked = items.filter((item) => rank.has(keyOf(item)))
	const rest = items.filter((item) => !rank.has(keyOf(item)))
	return [
		...ranked.sort((a, b) => rank.get(keyOf(a)) - rank.get(keyOf(b))),
		...rest,
	]
}

// Moves one item a step towards the start (-1) or the end (1); a step past either end leaves the list as it is
export const moveItem = (items, index, step) => {
	const target = index + step
	if (target < 0 || target >= items.length) return items
	const next = [...items]
	;[next[index], next[target]] = [next[target], next[index]]
	return next
}

const UPLOAD_ID_PREFIX = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}-/i

export const withoutExtension = (name) => name.replace(/\.[^.]+$/, '')

// A saved photo's name is the end of its storage path, after the upload id uploadPhotos puts in front of it
export const photoNameOf = (url) => {
	let path
	try {
		path = decodeURIComponent(new URL(url).pathname)
	} catch {
		return ''
	}
	const fileName = path.split('/').at(-1) ?? ''
	return withoutExtension(fileName.replace(UPLOAD_ID_PREFIX, ''))
}
