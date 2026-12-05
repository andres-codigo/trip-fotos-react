import { existsSync } from 'node:fs'

const HOST_KEY_PATH = '~/.config/trip-fotos/keys/trip-fotos-admin.json'

// Why the admin scripts cannot use the service-account key, or null when they can
export const adminKeyProblem = (
	keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS,
) => {
	if (!keyPath)
		return 'GOOGLE_APPLICATION_CREDENTIALS must point to a service-account key stored outside the repo.'
	if (!existsSync(keyPath))
		return `No service-account key at ${keyPath}. Save it on the host at ${HOST_KEY_PATH}; the dev container mounts that folder at /home/vscode/keys.`
	return null
}
