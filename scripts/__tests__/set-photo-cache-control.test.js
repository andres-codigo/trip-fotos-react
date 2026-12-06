import { describe, expect, it } from 'vitest'

import { STORAGE_CACHE_CONTROL } from '../../src/constants/firebase/storage.js'
import { filesToUpdate } from '../set-photo-cache-control.mjs'

const file = (name, metadata) => ({ name, metadata })

describe('filesToUpdate', () => {
	it('picks files without the app Cache-Control', () => {
		const files = [
			file('images/u/none.jpg', {}),
			file('images/u/other.jpg', { cacheControl: 'private, max-age=0' }),
			file('images/u/done.jpg', { cacheControl: STORAGE_CACHE_CONTROL }),
		]

		expect(filesToUpdate(files).map(({ name }) => name)).toEqual([
			'images/u/none.jpg',
			'images/u/other.jpg',
		])
	})

	it('treats a file with no metadata as needing it', () => {
		expect(filesToUpdate([file('images/u/bare.jpg')])).toHaveLength(1)
	})
})
