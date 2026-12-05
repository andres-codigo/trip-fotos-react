export const ERROR_MESSAGES = Object.freeze({
	// Server/Network errors
	DATA_NOT_FOUND: 'Travellers data not found. Please contact support.',
	REQUEST_ERROR: 'There was a problem with your request. Please try again.',
	NETWORK_CONNECTION_ERROR:
		'Unable to connect to the server. Please check your internet connection.',

	// Generic errors
	UNEXPECTED_ERROR:
		'An unexpected error occurred while loading travellers. Please try again.',
	SOMETHING_WENT_WRONG: 'Something went wrong. Please try again.',

	// Authentication errors
	LOGIN_FAILED: "We couldn't sign you in. Please try again.",
	INVALID_LOGIN_CREDENTIALS:
		'The email or password you entered is incorrect.',
	EMAIL_ALREADY_IN_USE:
		'This email address is already in use. Log in, or use a different email address.',
	TOO_MANY_LOGIN_ATTEMPTS:
		'Too many unsuccessful login attempts. Please try again later.',
	PASSWORD_RESET_FAILED:
		'The link could not be sent. Check your connection and try again.',
	TOO_MANY_EMAILS: 'Too many emails sent. Wait a few minutes and try again.',
	VERIFICATION_EMAIL_FAILED:
		'The link could not be sent. Check your connection and try again.',
	VERIFICATION_CHECK_FAILED:
		'We could not check your email. Check your connection and try again.',
	START_AGAIN_FAILED:
		'We could not start again. Check your connection and try again.',
	WRONG_CURRENT_PASSWORD: 'That password is not right. Try again.',
	TOO_MANY_ATTEMPTS: 'Too many attempts. Wait a few minutes and try again.',
	EMAIL_CANNOT_BE_USED: 'That email cannot be used. Try another.',
	EMAIL_CHANGE_FAILED:
		'The link could not be sent. Check your connection and try again.',
	EMAIL_CHANGE_SIGN_IN_AGAIN:
		'For your safety, enter your current password again to send a new link.',
	PASSWORD_CHANGE_FAILED:
		'Your password was not changed. Check your connection and try again.',
	PASSWORD_CHECK_FAILED:
		'We could not check your password. Check your connection and try again.',
	ACCOUNT_DELETE_SIGN_IN_AGAIN:
		'For your safety, close this and enter your password again.',
	ACCOUNT_DELETE_FAILED:
		'Your account could not be deleted. Check your connection and try again.',

	// Traveller-specific errors
	FAILED_TO_REGISTER_TRAVELLER:
		"We couldn't complete your registration. Please try again.",
	FAILED_TO_SAVE_TRIP:
		'Your changes were not saved. Your trip is as it was; please try again.',
	FAILED_TO_DELETE_PROFILE:
		'Your profile could not be deleted. Please try again.',

	// Messages errors
	INVALID_MESSAGE_PAYLOAD: 'Please write a message before sending it.',
	FAILED_TO_DELETE_CONVERSATION:
		'This conversation could not be deleted. Check your connection and try again.',
})
