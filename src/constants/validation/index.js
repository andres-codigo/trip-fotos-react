export const VALIDATION_MESSAGES = {
	// AUTHENTICATION FORM
	EMAIL_INVALID: 'Enter an email address like name@example.com.',
	PASSWORD_REQUIRED: 'Enter your password.',
	PASSWORD_TOO_SHORT: 'Password must be at least 6 characters long.',

	// TRAVELLER REGISTRATION FORM
	FIRST_NAME_REQUIRED: 'Enter your first name.',
	LAST_NAME_REQUIRED: 'Enter your last name.',
	TITLE_REQUIRED: 'Enter a trip title.',
	TRIP_DESCRIPTION_REQUIRED: 'Tell other travellers about your trip.',
	TRIP_START_REQUIRED: 'Enter the day your trip started.',
	TRIP_END_REQUIRED: 'Enter the day your trip ended.',
	TRIP_END_BEFORE_START: 'The end date must be on or after the start date.',
	TRIP_DATE_IN_FUTURE: 'Trip dates cannot be in the future.',
	TRIP_TOO_LONG: (maxDays) =>
		`A trip can be up to a year long (${maxDays} days).`,
	CITIES_REQUIRED: 'Add at least one city.',
	CITIES_TOO_MANY: (maxCities) =>
		`A trip can have up to ${maxCities} cities. Remove one to add another.`,
	PHOTOS_REQUIRED: 'Add at least one photo.',
	PHOTOS_TOO_MANY: (maxPhotos) =>
		`A trip can have up to ${maxPhotos} photos. Remove some to save.`,
	PHOTOS_NOT_ADDED: (maxPhotos, count) =>
		`A trip can have up to ${maxPhotos} photos, so ${count === 1 ? '1 photo was' : `${count} photos were`} not added.`,

	// FILE UPLOAD
	FILE_TYPE_INVALID: (name) =>
		`${name} is not a supported image type. Use JPEG, PNG, WebP or GIF.`,
	FILE_TOO_LARGE: (name, maxMegabytes) =>
		`${name} is larger than the ${maxMegabytes} MB limit.`,
}

// Must match the travellers and publicTrips limits in firebase/database.rules.json
export const TRIP_LIMITS = Object.freeze({
	NAME_MAX_LENGTH: 50,
	TITLE_MAX_LENGTH: 60,
	TRIP_DESCRIPTION_MAX_LENGTH: 2500,
	MAX_CITIES: 10,
	MAX_PHOTOS: 12,
})

// ACCEPTED_TYPES must match the contentType list in firebase/storage.rules
export const FILE_UPLOAD = Object.freeze({
	ACCEPTED_TYPES: Object.freeze([
		'image/jpeg',
		'image/png',
		'image/webp',
		'image/gif',
	]),
	MAX_SIZE_MEGABYTES: 5,
	// Must match the fileAlts limit in firebase/database.rules.json
	ALT_MAX_LENGTH: 150,
})

// Providers whose near misses get an email typo hint; any other domain gets none
export const EMAIL_TYPO_PROVIDERS = Object.freeze([
	'icloud.com',
	'me.com',
	'gmail.com',
	'outlook.com',
	'hotmail.com',
	'yahoo.com',
])
