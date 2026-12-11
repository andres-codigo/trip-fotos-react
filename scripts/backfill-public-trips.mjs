#!/usr/bin/env node
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { getDatabase } from 'firebase-admin/database'

import { toPublicTrips } from '../src/utils/publicTrip/index.js'
import { DATABASE_PATHS } from '../src/constants/api/databasePaths.js'
import { adminKeyProblem } from './admin-key.mjs'

const USAGE =
	'Usage: GOOGLE_APPLICATION_CREDENTIALS=<key.json> npm run public-trips:backfill [-- --write]'

// Run before deploying the rules that make /travellers sign-in only, so no trip drops out of the public list
const write = process.argv.includes('--write')
const databaseURL = process.env.VITE_BACKEND_BASE_URL

const keyProblem = adminKeyProblem()

if (keyProblem || !databaseURL) {
	console.error(
		keyProblem ??
			'VITE_BACKEND_BASE_URL (from .env) must point to the database.',
	)
	console.error(USAGE)
	process.exit(1)
}

initializeApp({ credential: applicationDefault(), databaseURL })

try {
	const db = getDatabase()
	const travellers = (await db.ref(DATABASE_PATHS.TRAVELLERS).get()).val()
	const summaries = toPublicTrips(travellers)
	const count = Object.keys(summaries).length

	if (write) {
		// set, not update, so a summary left by a deleted trip goes too
		await db.ref(DATABASE_PATHS.PUBLIC_TRIPS).set(summaries)
		console.log(`Wrote ${count} public trip summaries.`)
	} else {
		console.log(
			`${count} public trip summaries would be written. Re-run with -- --write to write them.`,
		)
	}
	process.exit(0)
} catch (error) {
	console.error(error.message)
	process.exit(1)
}
