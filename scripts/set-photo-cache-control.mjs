#!/usr/bin/env node
import { pathToFileURL } from 'node:url'
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { getStorage } from 'firebase-admin/storage'

import { STORAGE_CACHE_CONTROL } from '../src/constants/firebase/storage.js'
import { adminKeyProblem } from './admin-key.mjs'

const USAGE =
	'Usage: GOOGLE_APPLICATION_CREDENTIALS=<key.json> npm run photos:cache-control [-- --write]'

export const PHOTO_PREFIX = 'images/'

// Photos uploaded before the app set Cache-Control, which browsers otherwise recheck with Storage on every visit
export const filesToUpdate = (files) =>
	files.filter(
		({ metadata }) => metadata?.cacheControl !== STORAGE_CACHE_CONTROL,
	)

const run = async () => {
	const write = process.argv.includes('--write')
	const storageBucket = process.env.VITE_FIREBASE_STORAGE_BUCKET

	const keyProblem = adminKeyProblem()

	if (keyProblem || !storageBucket) {
		console.error(
			keyProblem ??
				'VITE_FIREBASE_STORAGE_BUCKET (from .env) must point to the bucket.',
		)
		console.error(USAGE)
		process.exit(1)
	}

	initializeApp({ credential: applicationDefault(), storageBucket })

	try {
		const [files] = await getStorage()
			.bucket()
			.getFiles({ prefix: PHOTO_PREFIX })
		const stale = filesToUpdate(files)

		if (write) {
			// A metadata patch: the download token and customMetadata stay as they are
			for (const file of stale) {
				await file.setMetadata({ cacheControl: STORAGE_CACHE_CONTROL })
			}
			console.log(
				`Set Cache-Control on ${stale.length} of ${files.length} photo files.`,
			)
		} else {
			console.log(
				`Would set Cache-Control on ${stale.length} of ${files.length} photo files. Re-run with -- --write to write them.`,
			)
		}
		process.exit(0)
	} catch (error) {
		console.error(error.message)
		process.exit(1)
	}
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	await run()
}
