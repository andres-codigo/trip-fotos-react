import { REQUEST_STATUS } from '../api/status'
import { ERROR_MESSAGES } from '../errors'

export const FIREBASE_ERRORS = Object.freeze({
	// Firebase Auth SDK codes mapped to the user-facing message shown in the UI
	SDK_ERROR_CODES: Object.freeze({
		'auth/email-already-in-use': ERROR_MESSAGES.EMAIL_ALREADY_IN_USE,
		'auth/invalid-credential': ERROR_MESSAGES.INVALID_LOGIN_CREDENTIALS,
		'auth/invalid-login-credentials':
			ERROR_MESSAGES.INVALID_LOGIN_CREDENTIALS,
		'auth/user-not-found': ERROR_MESSAGES.INVALID_LOGIN_CREDENTIALS,
		'auth/wrong-password': ERROR_MESSAGES.INVALID_LOGIN_CREDENTIALS,
		'auth/too-many-requests': ERROR_MESSAGES.TOO_MANY_LOGIN_ATTEMPTS,
		'auth/network-request-failed': ERROR_MESSAGES.NETWORK_CONNECTION_ERROR,
	}),
})

export const AUTH_FORM_CONFIG = Object.freeze({
	LOGIN_TITLE: 'Log in',
	SIGNUP_TITLE: 'Create an account',
	LOGIN_SUBMIT: 'Log in',
	SIGNUP_SUBMIT: 'Create account',
	LOGIN_BUSY: 'Logging in…',
	SIGNUP_BUSY: 'Creating account…',
	EMAIL_LABEL: 'Email',
	PASSWORD_LABEL: 'Password',
	PASSWORD_HELP: 'At least 6 characters.',
	FORGOT_PASSWORD: 'Forgot password?',
	TO_SIGNUP_PROMPT: 'New here?',
	TO_SIGNUP: 'Create an account',
	SIGN_UP: 'Sign up',
	TO_LOGIN_PROMPT: 'Already have an account?',
	TO_LOGIN: 'Log in',
	MODE_PARAM: 'mode',
	TRIP_NOTICE: (firstName) =>
		`Log in or create an account to see ${firstName ? `${firstName}'s` : 'this'} trip.`,
})

export const PASSWORD_RESET_CONFIG = Object.freeze({
	TITLE: 'Reset your password',
	INTRO: 'Enter the email you log in with and we will send you a link to choose a new password.',
	SUBMIT: 'Send reset link',
	BUSY: 'Sending link…',
	SENT_TITLE: 'Check your email',
	SENT_MESSAGE: (email) =>
		`If there is an account for ${email}, we have sent it a link to reset the password. The link works for an hour.`,
	SENT_HINT_PREFIX: 'Nothing there? Check your spam folder, or',
	SEND_AGAIN: 'send the link again',
	BACK: 'Back to log in',
})

// Firebase refuses a burst of verification emails, so the resend link rests between sends
export const RESEND_COOLDOWN_SECONDS = 60

export const VERIFY_EMAIL_STATUS = Object.freeze({
	IDLE: REQUEST_STATUS.IDLE,
	SENDING: REQUEST_STATUS.SENDING,
	SENT: REQUEST_STATUS.SENT,
	NOT_SENT: 'not-sent',
	CHECKING: 'checking',
	NOT_YET: 'not-yet',
	CHECK_FAILED: 'check-failed',
})

// The strip and the notes that stand in for a blocked action until the account is verified (#760)
export const VERIFY_EMAIL_PROMPT_CONFIG = Object.freeze({
	STRIP_LABEL: 'Verify your email',
	STRIP_TITLE: 'Verify your email',
	STRIP_TEXT: 'to register a trip and message travellers.',
	SENT_LINK_TO: 'We sent a link to',
	NOTE_TITLE: 'Verify your email first',
	REGISTER_NOTE:
		'Other travellers see your trip and can message you, so we check your address before you register.',
	EDIT_NOTE:
		'Other travellers see your trip and can message you, so we check your address before you change it.',
	REPLY_NOTE_TITLE: 'Verify your email to reply.',
	SEND_AGAIN: 'Send the link again',
	CHECK: "I've verified",
	SENDING: 'Sending…',
	CHECKING: 'Checking…',
	SENT_TO: (email) => `Sent. Check ${email}.`,
	SENT: 'Sent. Check your inbox.',
	NOT_SENT: 'Not sent. Try again in a few minutes.',
	NOT_YET: 'Not verified yet. Open the link, then try again.',
	CHECK_FAILED: ERROR_MESSAGES.VERIFICATION_CHECK_FAILED,
})

export const VERIFY_EMAIL_CONFIG = Object.freeze({
	TITLE: 'Check your inbox',
	SENT_PREFIX: 'We have sent a link to',
	SENT_SUFFIX:
		'. Open it to verify your email and finish creating your account.',
	RESENT_PREFIX: 'We have sent another link to',
	RESENT_SUFFIX: '. Use the newest email: older links stop working.',
	NOT_YET: (email) =>
		`Your email is not verified yet. Open the link we sent to ${email}, then try again.`,
	HINT_PREFIX: 'Nothing there? Check your spam folder, or',
	SEND_AGAIN: 'send it again',
	COOLDOWN: (seconds) =>
		`Nothing there? Check your spam folder. You can send it again in ${seconds} seconds.`,
	CHECK: "I've verified my email",
	CHECKING: 'Checking…',
	WRONG_ADDRESS_PROMPT: 'Wrong address?',
	START_AGAIN: 'Start again',
})

// The reasons an email link can fail, so the action page picks the right card without a raw Firebase code
export const ACTION_CODE_ERRORS = Object.freeze({
	EXPIRED: 'expired',
	INVALID: 'invalid',
	NETWORK: 'network',
	WEAK_PASSWORD: 'weak-password',
})

export const ACTION_CODE_ERROR_CODES = Object.freeze({
	'auth/expired-action-code': ACTION_CODE_ERRORS.EXPIRED,
	'auth/invalid-action-code': ACTION_CODE_ERRORS.EXPIRED,
	'auth/user-disabled': ACTION_CODE_ERRORS.INVALID,
	'auth/user-not-found': ACTION_CODE_ERRORS.INVALID,
	'auth/argument-error': ACTION_CODE_ERRORS.INVALID,
	'auth/network-request-failed': ACTION_CODE_ERRORS.NETWORK,
	'auth/weak-password': ACTION_CODE_ERRORS.WEAK_PASSWORD,
})

export const AUTH_ACTION_MODES = Object.freeze({
	VERIFY_EMAIL: 'verifyEmail',
	RESET_PASSWORD: 'resetPassword',
	VERIFY_AND_CHANGE_EMAIL: 'verifyAndChangeEmail',
	RECOVER_EMAIL: 'recoverEmail',
})

export const AUTH_ACTION_CONFIG = Object.freeze({
	LOADING: 'Checking your link…',
	VERIFIED_TITLE: 'Your email is verified',
	VERIFIED_TEXT: (firstName) =>
		`Thanks${firstName ? `, ${firstName}` : ''}. You can now register a trip, add photos and message travellers.`,
	VERIFIED_TRAVELLER_TEXT: (firstName) =>
		`Thanks${firstName ? `, ${firstName}` : ''}. You can now add photos and message travellers.`,
	VERIFIED_SIGNED_OUT_TEXT:
		'Log in to register a trip and message travellers.',
	ALREADY_TITLE: 'Your email is already verified',
	ALREADY_TEXT: 'There is nothing more to do.',
	EXPIRED_TITLE: 'This link has expired',
	EXPIRED_TEXT:
		'Each link works once and only for a while. Send a new one and open the newest email.',
	EXPIRED_SIGNED_OUT_TEXT:
		'Each link works once and only for a while. Log in and we will offer to send a new one.',
	EXPIRED_SENT_PREFIX: 'We have sent a new link to',
	RESET_TITLE: 'Choose a new password',
	RESET_FOR: (email) => `For ${email}.`,
	NEW_PASSWORD_LABEL: 'New password',
	RESET_DONE_TITLE: 'Your password has been changed',
	RESET_DONE_TEXT: 'Log in with your new password.',
	RESET_EXPIRED_TITLE: 'This reset link has expired',
	RESET_EXPIRED_TEXT:
		'Each link works once and for an hour. Ask for a new one.',
	INVALID_TITLE: 'This link is not valid',
	INVALID_TEXT:
		'It may be cut short. Open the email again and use the whole link.',
	NETWORK_TITLE: 'Checking your link',
	NETWORK_TEXT:
		'We could not check your link. Check your connection and try again.',
	REGISTER: 'Register your trip',
	GO_TO_TRAVELLERS: 'Go to Travellers',
	LOG_IN: 'Log in',
	SEND_NEW_LINK: 'Send a new link',
	SENDING: 'Sending…',
	TRY_AGAIN: 'Try again',
	SAVE_PASSWORD: 'Save password',
	SAVING: 'Saving…',
	RESET_PASSWORD: 'Reset your password',
	EMAIL_CHANGED_TITLE: 'Your email has changed',
	EMAIL_CHANGED_PREFIX: 'Log in with',
	EMAIL_CHANGED_SUFFIX:
		' from now on. You have been logged out on every device.',
	EMAIL_RECOVERED_TITLE: 'Your email has been changed back',
	EMAIL_RECOVERED_PREFIX: 'Your account uses',
	EMAIL_RECOVERED_SUFFIX:
		' again. If you did not ask for the change, reset your password now.',
})

export const ACCOUNT_SETTINGS_CONFIG = Object.freeze({
	PAGE_TITLE: 'Account settings',
	TITLE: 'Account settings',
	EMAIL_HEADING: 'Email',
	VERIFY_TEXT: 'Verify your email to register a trip and message travellers.',
	PASSWORD_HEADING: 'Password',
	PASSWORD_HELP: 'Use at least 6 characters.',
	CHANGE_PASSWORD: 'Change password',
	PASSWORD_CHANGED: 'Your password has been changed.',
	CHANGE_EMAIL: 'Change email',
	EMAIL_SENT_PREFIX: 'We have sent a link to',
	EMAIL_SENT_SUFFIX: (oldEmail) =>
		`. Your email changes when you open it. Until then, keep logging in with ${oldEmail}.`,
	DELETE_HEADING: 'Delete account',
	DELETE_HELP:
		'Removes your account and your trip with its photos for good. Messages you sent stay with the other travellers.',
	DELETE_ACCOUNT: 'Delete account',
	ACCOUNT_DELETED: 'Your account has been deleted.',
})

// The steps run in this order: the data first and the account last, so a failure part-way leaves an account that can try again
export const DELETE_ACCOUNT_STEPS = Object.freeze({
	TRIP: 'trip',
	INBOX: 'inbox',
	ACCOUNT: 'account',
})

const STEP_NAMES = Object.freeze({
	[DELETE_ACCOUNT_STEPS.TRIP]: 'your trip and photos',
	[DELETE_ACCOUNT_STEPS.INBOX]: 'your inbox',
	[DELETE_ACCOUNT_STEPS.ACCOUNT]: 'your account',
})

const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1)

const listed = (names) =>
	names.length > 1
		? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
		: names[0]

export const DELETE_ACCOUNT_CONFIG = Object.freeze({
	TITLE: 'Delete your account?',
	FAILED_TITLE: 'Not everything was deleted',
	REMOVES: 'This permanently removes:',
	TRIP_ITEM: (photoCount) =>
		`Your trip and its ${photoCount} ${photoCount === 1 ? 'photo' : 'photos'}`,
	TRIP_ITEM_LOADING: 'Your trip and its photos',
	INBOX_ITEM: (count) =>
		`Your inbox of ${count} ${count === 1 ? 'conversation' : 'conversations'}`,
	ACCOUNT_ITEM: 'Your account, ',
	MESSAGES_STAY:
		'Messages you sent stay with the travellers you sent them to.',
	PASSWORD_LABEL: 'Password',
	PASSWORD_HELP: 'Enter your password to confirm.',
	PASSWORD_REQUIRED: 'Enter your password.',
	CANCEL: 'Cancel',
	DELETE: 'Delete account',
	DELETING: 'Deleting…',
	CLOSE: 'Close',
	TRY_AGAIN: 'Try again',
	STEP_LABELS: Object.freeze({
		[DELETE_ACCOUNT_STEPS.TRIP]: 'Trip and photos',
		[DELETE_ACCOUNT_STEPS.INBOX]: 'Inbox',
		[DELETE_ACCOUNT_STEPS.ACCOUNT]: 'Account',
	}),
	STEP_DONE: (label) => `${label} removed`,
	STEP_NOW: (label) => `${label}…`,
	FAILED_PART_WAY: (doneSteps, failedStep) => {
		const failed = STEP_NAMES[failedStep]
		const kept =
			failedStep === DELETE_ACCOUNT_STEPS.ACCOUNT
				? 'It is still here, so you can try again.'
				: 'Your account is still here, so you can try again.'
		if (doneSteps.length === 0) {
			return `${capitalise(failed)} could not be removed. ${kept}`
		}
		const done = listed(doneSteps.map((step) => STEP_NAMES[step]))
		return `${capitalise(done)} were removed, but ${failed} was not. ${kept}`
	},
})

export const VERIFIED_CHIP_CONFIG = Object.freeze({
	VERIFIED: 'Verified',
	NOT_VERIFIED: 'Not verified',
})

export const CHANGE_PASSWORD_CONFIG = Object.freeze({
	TITLE: 'Change password',
	CURRENT_PASSWORD_LABEL: 'Current password',
	NEW_PASSWORD_LABEL: 'New password',
	CANCEL: 'Cancel',
	SAVE_PASSWORD: 'Save password',
	SAVING: 'Saving…',
	CURRENT_REQUIRED: 'Enter your current password.',
})

export const CHANGE_EMAIL_CONFIG = Object.freeze({
	TITLE: 'Change email',
	INTRO: 'We send a link to the new address. Your email changes when you open it, and you log in again with it.',
	NEW_EMAIL_LABEL: 'New email',
	CURRENT_PASSWORD_LABEL: 'Current password',
	CURRENT_PASSWORD_HELP: 'We ask for it to keep your account safe.',
	CANCEL: 'Cancel',
	SEND_LINK: 'Send verification link',
	SENDING: 'Sending…',
	CURRENT_REQUIRED: 'Enter your current password.',
	SAME_EMAIL: 'That is already your email.',
})
