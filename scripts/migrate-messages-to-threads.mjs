#!/usr/bin/env node
import { pathToFileURL } from 'node:url'

import { conversationId } from '../src/utils/conversationId/index.js'
import { DATABASE_PATHS } from '../src/constants/api/databasePaths.js'
import { adminKeyProblem } from './admin-key.mjs'

const USAGE =
	'Usage: GOOGLE_APPLICATION_CREDENTIALS=<key.json> npm run messages:migrate [-- --write]'

// One root update: each traveller's message becomes part of a conversation, an email-only one a legacy message, and /messages goes. A member whose entry already holds a newer message (a rerun, or the app sent one first) keeps it
export const toThreads = (inboxes = {}, entries = {}) => {
	const update = {}
	const latest = {}
	const unread = new Set()

	for (const [recipientId, inbox] of Object.entries(inboxes ?? {})) {
		for (const [id, item] of Object.entries(inbox ?? {})) {
			if (!item.senderId) {
				update[DATABASE_PATHS.LEGACY_MESSAGE(recipientId, id)] = {
					userEmail: item.userEmail ?? null,
					message: item.message,
				}
				continue
			}
			const cid = conversationId(item.senderId, recipientId)
			const createdAt = item.createdAt ?? 0
			update[DATABASE_PATHS.CONVERSATION_MESSAGE(cid, id)] = {
				senderId: item.senderId,
				message: item.message,
				createdAt,
			}
			if (item.read === false) unread.add(`${recipientId}/${cid}`)
			const current = latest[cid]
			if (!current || createdAt > current.createdAt) {
				latest[cid] = { ...item, id, createdAt }
			}
		}
	}

	for (const [cid, last] of Object.entries(latest)) {
		for (const uid of cid.split('_')) {
			if ((entries?.[uid]?.[cid]?.lastAt ?? -1) >= last.createdAt)
				continue
			const prefix = DATABASE_PATHS.USER_CONVERSATION(uid, cid)
			update[`${prefix}/otherId`] = cid
				.split('_')
				.find((member) => member !== uid)
			update[`${prefix}/lastId`] = last.id
			update[`${prefix}/lastMessage`] = last.message
			update[`${prefix}/lastSenderId`] = last.senderId
			update[`${prefix}/lastAt`] = last.createdAt
			// Older messages have no read flag and count as read
			if (!unread.has(`${uid}/${cid}`)) {
				update[`${prefix}/readAt`] = last.createdAt
			}
		}
	}

	update[DATABASE_PATHS.INBOXES] = null
	return update
}

const count = (update, prefix, suffix = '') =>
	Object.keys(update).filter(
		(path) => path.startsWith(prefix) && path.endsWith(suffix),
	).length

// An entry is five or six paths (readAt only when read), so entries are counted by their otherId
export const summarise = (update) =>
	`${count(update, DATABASE_PATHS.CONVERSATION(''))} messages into ${count(update, DATABASE_PATHS.USER_CONVERSATIONS(''), '/otherId')} conversation entries, ${count(update, DATABASE_PATHS.LEGACY_MESSAGES(''))} email-only messages`

const run = async () => {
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

	const { applicationDefault, initializeApp } =
		await import('firebase-admin/app')
	const { getDatabase } = await import('firebase-admin/database')
	initializeApp({ credential: applicationDefault(), databaseURL })

	try {
		const db = getDatabase()
		const [inboxes, entries] = await Promise.all(
			[DATABASE_PATHS.INBOXES, DATABASE_PATHS.ALL_USER_CONVERSATIONS].map(
				async (path) => (await db.ref(path).get()).val(),
			),
		)
		const update = toThreads(inboxes, entries)
		const summary = summarise(update)

		if (write) {
			await db.ref().update(update)
			console.log(`Migrated ${summary}, and removed /messages.`)
		} else {
			console.log(
				`Would migrate ${summary}. Re-run with -- --write to write them.`,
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
