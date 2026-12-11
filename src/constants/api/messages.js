export const API_ERROR_MESSAGE = Object.freeze({
	// Browser/Network technical strings (Logic checks)
	FAILED_TO_FETCH: 'Failed to fetch',
	NETWORK_ERROR: 'Network Error',
	// A developer error, never shown: paths come from DATABASE_PATHS, which have no leading slash
	DATABASE_PATH_LEADING_SLASH:
		'A database path starts with a slash; take it from DATABASE_PATHS',

	// Technical log prefixes
	REGISTER_TRAVELLER_CATCH: 'An error occurred while registering traveller ',
	UPDATE_TRAVELLER_NAME_CATCH: 'An error occurred while updating traveller ',
	UPDATE_TRAVELLER_CATCH:
		'An error occurred while saving the trip of traveller ',
	LOAD_TRAVELLER_CATCH: 'An error occurred while loading traveller ',
	UPDATE_TRAVELLERS_CATCH: 'An error occurred while updating travellers ',
	LOAD_PUBLIC_TRIPS_CATCH: 'An error occurred while loading public trips ',
	CHECK_IS_TRAVELLER_CATCH:
		'An error occurred while checking traveller registration for ',
	DELETE_TRAVELLER_CATCH: 'An error occurred while deleting traveller ',
	DELETE_ACCOUNT_TRIP_CATCH:
		'An error occurred while deleting the trip of account ',
	DELETE_TRAVELLER_MESSAGES_CATCH:
		'An error occurred while deleting messages for traveller ',
	LOAD_CONVERSATIONS_CATCH: 'An error occurred while loading conversations ',
	LOAD_THREAD_CATCH: 'An error occurred while loading conversation ',
	SEND_MESSAGE_CATCH: 'An error occurred while sending a message to ',
	MARK_CONVERSATION_READ_CATCH:
		'An error occurred while marking conversation read ',
	DELETE_CONVERSATION_CATCH: 'An error occurred while deleting conversation ',
	DELETE_LEGACY_MESSAGE_CATCH:
		'An error occurred while deleting legacy message ',

	// API Response Codes/Strings
	STORAGE_OBJECT_NOT_FOUND: 'storage/object-not-found',
})
