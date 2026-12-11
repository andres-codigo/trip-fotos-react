import { formatCity, getCityId } from '@/utils/formatCity'

// The database turns a sparse array into an object, so each list is read by index either way
export const toTripPhotos = ({
	files,
	fileDimensions,
	fileThumbnails,
	fileAlts,
	fileCities,
} = {}) =>
	Object.values(files ?? {}).map((url, index) => ({
		url,
		dimensions: fileDimensions?.[index] ?? null,
		thumbnails: fileThumbnails?.[index] ?? null,
		alt: fileAlts?.[index] ?? '',
		cityId: fileCities?.[index] ?? null,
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

// Takes the item at from out and puts it back at to; a place outside the list leaves it as it is
export const moveItemTo = (items, from, to) => {
	if (from === to || to < 0 || to >= items.length) return items
	const next = [...items]
	next.splice(to, 0, ...next.splice(from, 1))
	return next
}

// Where a dragged row lands: past every other row whose middle its own middle has crossed
export const dropIndexOf = (middles, from, middle) =>
	middles.filter((other, index) => index !== from && other < middle).length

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

// A trip with one city gives every photo that city; with none or several, a photo keeps its own pick while the trip still lists it
export const resolveCityId = (cityId, tripCityIds) =>
	tripCityIds.length === 1
		? tripCityIds[0]
		: tripCityIds.includes(cityId)
			? cityId
			: null

// One name per photo, empty when it has none or its city has left the trip; a one-city trip names none, as every photo is in that city
export const toPhotoCityNames = (files, fileCities, cities = []) =>
	Object.values(files ?? {}).map((_, index) => {
		const cityId = fileCities?.[index]
		const city = cities.find((item) => getCityId(item) === cityId)
		return cityId && city && cities.length > 1 ? formatCity(city) : ''
	})
