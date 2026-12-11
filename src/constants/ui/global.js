export const GLOBAL = Object.freeze({
	SITE_NAME: 'Trip Fotos',

	// FORMS
	REQUIRED_LEGEND: 'required',
	ERROR_SUMMARY_TITLE: 'There is a problem',
	PASSWORD_TOGGLE: Object.freeze({
		SHOW: 'Show',
		HIDE: 'Hide',
		FIELD: 'password',
	}),
	EMAIL_TYPO_HINT: Object.freeze({
		PROMPT: 'Did you mean',
		USE: 'Use it',
		USE_LABEL: (address) => `Use it: ${address}`,
		APPLIED: (address) => `Email changed to ${address}`,
	}),

	// HEADER
	SITE_HEADER_LABEL: 'Site header',
	HOME_LINK_LABEL: 'Trip Fotos Home',

	// DIALOG
	ERROR_DIALOG_TITLE: 'An error occurred',
	CLOSE_LABEL: 'Close',
	CLOSE_MESSAGE_LABEL: 'Close message',
	DISMISS_LABEL: 'Dismiss',

	// IMAGE UPLOAD
	REMOVE_FILE_LABEL: (name) => `Remove ${name}`,
	FILE_DROP_TEXT: Object.freeze({
		ACTIVE: 'Drop your photos here',
		ACTIVE_HINT: 'to add them',
		IDLE: 'Drag photos here',
		IDLE_HINT_PREFIX: 'or',
		IDLE_HINT_ACTION: 'choose photos',
	}),
	FILE_LIST_LABEL: 'Selected files',
	PHOTO_ALT: Object.freeze({
		LABEL: 'Description',
		// The tile shows "Description"; the hidden words keep the accessible name in the same order (WCAG 2.5.3)
		LABEL_FOR: (position) => `Description of photo ${position}`,
		LABEL_FOR_VISIBLE: 'Description',
		LABEL_FOR_HIDDEN: (position) => ` of photo ${position}`,
		HELP: 'For people who can’t see it, e.g. Charles Bridge at sunrise.',
	}),

	PHOTO_CITY: Object.freeze({
		LABEL: 'City',
		LABEL_FOR_VISIBLE: 'City',
		LABEL_FOR_HIDDEN: (position) => ` of photo ${position}`,
		PLACEHOLDER: 'Choose a city',
	}),

	// CITY SEARCH
	CITY_SEARCH_TEXT: Object.freeze({
		LABEL: 'Cities visited',
		PLACEHOLDER: 'Start typing a city name',
		LOADING: 'Searching…',
		NO_RESULTS: 'No matching cities found.',
		ERROR: 'City search is unavailable. Please try again.',
		RESULTS: (count) =>
			`${count} ${count === 1 ? 'city' : 'cities'} found. Use the up and down arrow keys to choose one.`,
		SELECTED_LABEL: 'Selected cities',
	}),
	REMOVE_CITY_LABEL: (name) => `Remove ${name}`,

	// IMAGE
	IMAGE_UNAVAILABLE: 'Photo unavailable',
	IMAGE_UNAVAILABLE_LABEL: (alt) => `${alt} is unavailable`,
	IMAGE_ALT: (name) => `${name}'s photo`,
	IMAGE_ALT_NUMBERED: (name, position) => `${name}'s photo ${position}`,
	IMAGE_VIEW_LABEL: (name, description) =>
		description
			? `View ${name}'s photo: ${description}`
			: `View ${name}'s photo`,
	IMAGE_GALLERY: Object.freeze({
		THUMBNAILS_LABEL: 'Photos',
		PREVIOUS_PHOTO: 'Previous photo',
		NEXT_PHOTO: 'Next photo',
	}),
	// Shortest side of each thumbnail made on upload, so a square tile is filled at 1x and 2x+ screens
	IMAGE_THUMBNAIL_WIDTHS: Object.freeze([320, 640]),
	// Tiles are 48% of the list on phones and 32% above that, in a page card capped at 40rem
	IMAGE_THUMBNAIL_SIZES:
		'(max-width: 480px) 48vw, (max-width: 640px) 32vw, 200px',
	// Travellers grid cards: one column under 640px, two to 1023px, then three in a page capped at 1160px (tiles about 90 to 110px)
	IMAGE_CARD_THUMBNAIL_SIZES:
		'(max-width: 480px) 48vw, (max-width: 639px) 32vw, (max-width: 1023px) 16vw, 110px',

	// UPLOAD PROGRESS
	// The saving dialog on Register and Edit your trip: a spinner before and after the upload bar, each with the same message
	SAVING_DIALOG: Object.freeze({
		REGISTERING_TITLE: 'Registering',
		MESSAGE: 'Keep this page open until it finishes.',
		PREPARING_PHOTOS: 'Preparing photos…',
		SAVING: 'Saving…',
	}),
	UPLOAD_PROGRESS_LABEL: (uploadedFiles, totalFiles, percent) =>
		`Uploading photos: ${uploadedFiles} of ${totalFiles} done (${percent}%)`,

	// SPINNER: always shown as visible text beside it
	SPINNER_LABEL: {
		DEFAULT: 'Loading…',
		MESSAGES: 'Loading messages…',
		TRAVELLER: 'Loading traveller…',
		PHOTO: 'Loading photo…',
		DELETING_MESSAGE: 'Deleting message…',
	},

	// PULL TO REFRESH: distances in px of finger travel; the strip shows the words for each state
	PULL_TO_REFRESH: Object.freeze({
		THRESHOLD: 72,
		MAX_PULL: 120,
		RESISTANCE: 0.5,
		REFRESHING_HEIGHT: 48,
		LABEL: Object.freeze({
			PULL: 'Pull to refresh',
			READY: 'Release to refresh',
			REFRESHING: 'Refreshing…',
		}),
	}),

	// SWIPE DOWN TO CLOSE (photo gallery, bottom sheets): closes past this share of the dragged area's height, or on a downward flick this fast
	SWIPE_TO_CLOSE: Object.freeze({
		CLOSE_SHARE: 0.25,
		FLICK_PX_PER_MS: 0.5,
	}),

	// BREAKPOINTS
	BREAKPOINT: {
		// Photo grids go two to a row at this width and below (the max-width:480px classes in LAYOUT_CLASSES and TravellerDetail)
		PHOTOS_TWO_UP: 480,
		// The sm token in tailwind.css
		SMALL: 640,
		// The md token, and the mobile variant: the mobile layout includes 768px itself
		MOBILE: 768,
		// The lg token, where the desktop layout starts
		TABLET: 1024,
	},

	// CLASSES
	CLASS_NAMES: {
		MAIN_CONTAINER: 'mainContainer',
	},
})

export const FILTER_PILL_CONFIG = Object.freeze({
	CLEAR: 'Clear',
	SELECTED: (count) => `${count} selected`,
})

// A page file named by an older build is gone after a deploy: the app reloads once onto the new build, and a second failure within GUARD_MS shows the error screen instead of looping
export const STALE_PAGE_RELOAD = Object.freeze({
	STORAGE_KEY: 'tripFotos.stalePageReloadAt',
	GUARD_MS: 10_000,
})
