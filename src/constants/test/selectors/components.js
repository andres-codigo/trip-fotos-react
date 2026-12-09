import { ERROR_MESSAGES } from '../../errors'

import { IDENTITY_TOOLKIT_ERRORS } from '../mock-data/mock-api'

import {
	getByDataCy,
	getByDataCyError,
} from '../../../testUtils/cypress/selectors'

import { TEST_IDS } from './_ids'

import {
	ACCOUNT_MENU,
	AVATAR,
	BADGE,
	CHANGE_EMAIL_FORM,
	CHOICE_CHIP,
	CHANGE_PASSWORD_FORM,
	COMBOBOX,
	EMAIL_INPUT,
	INPUT,
	FILE_DROP,
	FILE_PREVIEW,
	FILTER_PILL,
	IMAGE,
	INLINE_ALERT,
	CONVERSATION_AVATAR,
	CONVERSATION_LIST,
	CONVERSATION_ROW,
	CONVERSATION_SKELETON,
	MESSAGE_BUBBLE,
	MESSAGE_THREAD,
	MESSAGES_PAGE,
	REPLY_BOX,
	THREAD_HEADER,
	THREAD_NOTE,
	PASSWORD_RESET_FORM,
	NEW_PASSWORD_FORM,
	AUTH_ACTION_PAGE,
	ACCOUNT_PAGE,
	DELETE_ACCOUNT_DIALOG,
	DISCARD_CHANGES_DIALOG,
	VERIFY_EMAIL_INBOX,
	VERIFY_EMAIL_NOTE,
	VERIFY_EMAIL_STRIP,
	PROGRESS,
	PUBLIC_TRAVELLER_ITEM,
	REQUIRED_LEGEND,
	SHEET,
	TAB_BAR,
	TOAST,
	TRAVELLER_CARD_HEAD,
	TRAVELLER_DETAIL,
	EDIT_TRIP,
	ERROR_SUMMARY,
	FILTER_SKELETON,
	MESSAGES_PAGE_SKELETON,
	TRAVELLERS_PAGE_SKELETON,
	TRAVELLERS_SKELETON,
	TRIP_PHOTOS,
	PHOTO_REORDER,
	TRAVELLER_FILTER,
	TRIP_TAGS_GROUP,
	TRAVELLERS_WELCOME,
	TRAVELLER_ITEM,
	TRAVELLER_SKELETON,
	VERIFIED_CHIP,
	YOU_TAG,
} from '../ui-constants'

/////
/// Common Component Selectors
/////
export const COMMON_SELECTORS = {
	BASE_CARD: getByDataCy('base-card'),
	BASE_SPINNER: getByDataCy('base-spinner'),
	BASE_SPINNER_ICON: getByDataCy('base-spinner-icon'),
	BASE_PROGRESS: getByDataCy(PROGRESS.ID),
	BASE_BADGE: getByDataCy(BADGE.ID),
	INLINE_ALERT: getByDataCy(INLINE_ALERT.ID),
	BASE_IMAGE: getByDataCy(IMAGE.ID),
	BASE_IMAGE_BUTTON: getByDataCy(IMAGE.BUTTON),
	BASE_IMAGE_THUMBNAIL: getByDataCy(IMAGE.THUMBNAIL),
	BASE_IMAGE_FULL: getByDataCy(IMAGE.FULL),
	BASE_IMAGE_FALLBACK: getByDataCy(IMAGE.FALLBACK),
	IMAGE_GALLERY_PREVIOUS: getByDataCy(IMAGE.PREVIOUS),
	IMAGE_GALLERY_NEXT: getByDataCy(IMAGE.NEXT),
	IMAGE_GALLERY_COUNTER: getByDataCy(IMAGE.COUNTER),
	IMAGE_GALLERY_TRACK: getByDataCy(IMAGE.TRACK),
	IMAGE_GALLERY_STAGE: getByDataCy(IMAGE.STAGE),
	IMAGE_GALLERY_CAPTION: getByDataCy(IMAGE.CAPTION),
	BASE_IMAGE_CITY: getByDataCy(IMAGE.CITY),
	IMAGE_GALLERY_CITY: getByDataCy(IMAGE.LIGHTBOX_CITY),
}

export const AVATAR_SELECTORS = {
	ROOT: getByDataCy(AVATAR.ROOT),
}

export const PULL_TO_REFRESH_INDICATOR_SELECTORS = {
	ROOT: getByDataCy(TEST_IDS.PULL_TO_REFRESH_INDICATOR.ROOT),
}

/////
/// Layout Selectors
/////
export const HEADER_SELECTORS = {
	SITE_HEADER_TITLE_LINK: getByDataCy('site-header-title-link'),
	LOG_IN: getByDataCy('site-header-log-in'),
	SIGN_UP: getByDataCy('site-header-sign-up'),
}

export const ACCOUNT_MENU_SELECTORS = {
	ROOT: getByDataCy(ACCOUNT_MENU.ROOT),
	BUTTON: getByDataCy(ACCOUNT_MENU.BUTTON),
	PANEL: getByDataCy(ACCOUNT_MENU.PANEL),
	SIGNED_IN_AS: getByDataCy(ACCOUNT_MENU.SIGNED_IN_AS),
	EMAIL: getByDataCy(ACCOUNT_MENU.EMAIL),
	ACCOUNT_SETTINGS: getByDataCy(ACCOUNT_MENU.ACCOUNT_SETTINGS),
	LOG_OUT: getByDataCy(ACCOUNT_MENU.LOG_OUT),
}

export const TAB_BAR_SELECTORS = {
	ROOT: getByDataCy(TAB_BAR.ROOT),
	TRAVELLERS: getByDataCy(TAB_BAR.TRAVELLERS),
	MESSAGES: getByDataCy(TAB_BAR.MESSAGES),
	MY_TRIP: getByDataCy(TAB_BAR.MY_TRIP),
	REGISTER: getByDataCy(TAB_BAR.REGISTER),
	UNREAD: getByDataCy(TAB_BAR.UNREAD),
	SPACER: getByDataCy(TAB_BAR.SPACER),
}

export const SKIP_LINK_SELECTORS = {
	SKIP_LINK: getByDataCy('skip-link'),
}

export const FOOTER_SELECTORS = {
	SITE_FOOTER: getByDataCy('site-footer'),
	PRIVACY_LINK: getByDataCy('footer-privacy-link'),
}

export const TOP_NAVIGATION_SELECTORS = {
	NAV_MENU_CONTAINER: getByDataCy('nav-menu-container'),
	NAV_MENU_ITEMS_CONTAINER: getByDataCy('nav-menu-items-container'),
	NAV_MENU_ITEM_MESSAGES: getByDataCy('nav-menu-item-messages'),
	TOTAL_MESSAGES: getByDataCy('total-messages'),
	NAV_MENU_ITEM_TRAVELLERS: getByDataCy('nav-menu-item-travellers'),
	NAV_MENU_ITEM_MY_TRIP: getByDataCy('nav-menu-item-my-trip'),
}

/////
/// Form Selectors
/////
export const AUTHENTICATION_FORM_SELECTORS = {
	// Form fields
	EMAIL_INPUT: getByDataCy('email-input'),
	PASSWORD_INPUT: getByDataCy('password-input'),
	PASSWORD_ERROR_MESSAGE: getByDataCyError('password-error-message'),
	LOGIN_SIGNUP_SUBMIT_BUTTON: getByDataCy('login-submit-button'),
	// Toggle link for switching between login and signup
	LOGIN_SIGNUP_TOGGLE_LINK: getByDataCy('login-signup-toggle-link'),
	FORGOT_PASSWORD_LINK: getByDataCy('forgot-password-link'),
	PASSWORD_TOGGLE: getByDataCy(INPUT.PASSWORD_TOGGLE),
	NOTICE: getByDataCy('user-authentication-form-notice'),
}

export const FILE_UPLOADER_SELECTORS = {
	FILE_DROP: getByDataCy(FILE_DROP.ID),
	FILE_DROP_INPUT: getByDataCy(FILE_DROP.INPUT),
	FILE_DROP_ERRORS: getByDataCy(FILE_DROP.ERRORS),
	FILE_PREVIEW: getByDataCy(FILE_PREVIEW.ID),
	FILE_PREVIEW_REMOVE: getByDataCy(FILE_PREVIEW.REMOVE_BUTTON),
	FILE_PREVIEW_THUMBNAIL: getByDataCy(FILE_PREVIEW.THUMBNAIL),
	FILE_PREVIEW_NAME: getByDataCy(FILE_PREVIEW.NAME),
	FILE_PREVIEW_ALT_INPUT: getByDataCy(FILE_PREVIEW.ALT_INPUT),
	FILE_PREVIEW_CITY_SELECT: getByDataCy(FILE_PREVIEW.CITY_SELECT),
}

export const TRAVELLER_REGISTRATION_FORM_SELECTORS = {
	FORM: getByDataCy('traveller-registration-form'),
	FIRST_NAME_INPUT: getByDataCy('first-name-input'),
	LAST_NAME_INPUT: getByDataCy('last-name-input'),
	TITLE_INPUT: getByDataCy('title-input'),
	TRIP_DESCRIPTION_INPUT: getByDataCy('trip-description-input'),
	TRIP_DETAILS: getByDataCy('trip-details'),
	PHOTOS_SECTION: getByDataCy('traveller-photos-section'),
	ACTIONS: getByDataCy('traveller-registration-actions'),
	PHOTOS: getByDataCy('traveller-photos'),
	TRIP_START_INPUT: getByDataCy('trip-start-input'),
	TRIP_END_INPUT: getByDataCy('trip-end-input'),
	TRIP_LENGTH: getByDataCy('trip-length'),
	SELECTED_CITY: getByDataCy('selected-city'),
	SELECTED_CITY_REMOVE: getByDataCy('selected-city-remove'),
	REGISTER_BUTTON: getByDataCy('register-button'),
}

/////
/// Traveller Selectors
/////
export const TRAVELLERS_LIST_SELECTORS = {
	TRAVELLERS_LIST: getByDataCy('travellers-list'),
	CONTROLS: getByDataCy('controls'),
	TRAVELLER_ITEM: getByDataCy('traveller-item'),
	REGISTER_LINK: getByDataCy('register-link'),
	REFRESH_BUTTON: getByDataCy('refresh-button'),
	NO_PUBLIC_TRIPS: getByDataCy('no-public-trips'),
	LOADING: getByDataCy('travellers-loading'),
	SKELETON_LIST: getByDataCy('travellers-skeleton-list'),
	SHOW_MORE: getByDataCy('show-more-travellers'),
	PAGE_STATUS: getByDataCy('travellers-page-status'),
	LOAD_ERROR: getByDataCy('travellers-load-error'),
	TRY_AGAIN: getByDataCy('travellers-try-again'),
	PULL_AREA: getByDataCy('travellers-pull-area'),
	REFRESH_STATUS: getByDataCy('travellers-refresh-status'),
}

/////
/// UI Selectors
/////
export const COMBOBOX_SELECTORS = {
	INPUT: getByDataCy(COMBOBOX.INPUT),
	LISTBOX: getByDataCy(COMBOBOX.LISTBOX),
	OPTION: getByDataCy(COMBOBOX.OPTION),
	STATUS: getByDataCy(COMBOBOX.STATUS),
}

export const EMAIL_INPUT_SELECTORS = {
	HINT: getByDataCy(EMAIL_INPUT.HINT),
	DOMAIN: getByDataCy(EMAIL_INPUT.DOMAIN),
	USE: getByDataCy(EMAIL_INPUT.USE),
}

export const ERROR_SUMMARY_SELECTORS = {
	ROOT: getByDataCy(ERROR_SUMMARY.ROOT),
	LINK: getByDataCy(ERROR_SUMMARY.LINK),
}

export const REQUIRED_LEGEND_SELECTORS = {
	ROOT: getByDataCy(REQUIRED_LEGEND.ROOT),
}

export const SHEET_SELECTORS = {
	ROOT: getByDataCy(SHEET.ID),
	DRAG_HANDLE: getByDataCy(SHEET.DRAG_HANDLE),
}

export const TOAST_SELECTORS = {
	ROOT: getByDataCy(TOAST.ROOT),
	MESSAGE: getByDataCy(TOAST.MESSAGE),
	ACTION: getByDataCy(TOAST.ACTION),
	DISMISS: getByDataCy(TOAST.DISMISS),
}

export const DIALOG_SELECTORS = {
	// Dialog
	INVALID_EMAIL_OR_PASSWORD: getByDataCy('invalid-email-or-password-dialog'),
	// Dialog elements
	TITLE: getByDataCy('title'),
	TEXT_CONTENT: getByDataCy('text-content'),
	CLOSE_BUTTON: getByDataCy('dialog-button'),

	// Messages
	MESSAGES: {
		LOADING: {
			TITLE: 'Authenticating',
			TEXT: 'Authenticating your details, one moment please...',
		},
		ERROR: {
			TITLE: 'An error occurred',
		},
		AUTHENTICATION_ERRORS: {
			[IDENTITY_TOOLKIT_ERRORS.INVALID_LOGIN_CREDENTIALS]:
				ERROR_MESSAGES.INVALID_LOGIN_CREDENTIALS,
		},
	},
}

export const TRAVELLER_SKELETON_SELECTORS = {
	ROOT: getByDataCy(TRAVELLER_SKELETON.ROOT),
	HEAD: getByDataCy(TRAVELLER_SKELETON.HEAD),
	TEXT: getByDataCy(TRAVELLER_SKELETON.TEXT),
	CHIP: getByDataCy(TRAVELLER_SKELETON.CHIP),
	PHOTOS: getByDataCy(TRAVELLER_SKELETON.PHOTOS),
	BUTTON: getByDataCy(TRAVELLER_SKELETON.BUTTON),
}

export const FILTER_SKELETON_SELECTORS = {
	INLINE: getByDataCy(FILTER_SKELETON.INLINE),
	PILL: getByDataCy(FILTER_SKELETON.PILL),
	TRIGGER: getByDataCy(FILTER_SKELETON.TRIGGER),
}

export const TRAVELLERS_SKELETON_SELECTORS = {
	ROOT: getByDataCy(TRAVELLERS_SKELETON.ROOT),
	LOADING: getByDataCy(TRAVELLERS_SKELETON.LOADING),
	LIST: getByDataCy(TRAVELLERS_SKELETON.LIST),
}

export const TRAVELLERS_PAGE_SKELETON_SELECTORS = {
	ROOT: getByDataCy(TRAVELLERS_PAGE_SKELETON.ROOT),
}

export const MESSAGES_PAGE_SKELETON_SELECTORS = {
	ROOT: getByDataCy(MESSAGES_PAGE_SKELETON.ROOT),
}

export const TRAVELLER_ITEM_SELECTORS = {
	ROOT: getByDataCy(TRAVELLER_ITEM.ROOT),
	TRIP_TAGS: getByDataCy(TRAVELLER_ITEM.TRIP_TAGS),
	NAME: getByDataCy(TRAVELLER_ITEM.NAME),
	TITLE: getByDataCy(TRAVELLER_ITEM.TITLE),
	TRIP_DESCRIPTION: getByDataCy(TRAVELLER_ITEM.TRIP_DESCRIPTION),
	BADGES: getByDataCy(TRAVELLER_ITEM.BADGES),
	IMAGES_LIST: getByDataCy(TRAVELLER_ITEM.IMAGES_LIST),
	SEE_ALL_LINK: getByDataCy(TRAVELLER_ITEM.SEE_ALL_LINK),
	MESSAGE: getByDataCy(TRAVELLER_ITEM.MESSAGE),
	VIEW_TRIP: getByDataCy(TRAVELLER_ITEM.VIEW_TRIP),
	EDIT: getByDataCy(TRAVELLER_ITEM.EDIT),
}

export const YOU_TAG_SELECTORS = {
	ROOT: getByDataCy(YOU_TAG.ROOT),
}

export const TRAVELLER_CARD_HEAD_SELECTORS = {
	ROOT: getByDataCy(TRAVELLER_CARD_HEAD.ROOT),
}

export const PUBLIC_TRAVELLER_ITEM_SELECTORS = {
	ROOT: getByDataCy(PUBLIC_TRAVELLER_ITEM.ROOT),
	NAME: getByDataCy(PUBLIC_TRAVELLER_ITEM.NAME),
	TITLE: getByDataCy(PUBLIC_TRAVELLER_ITEM.TITLE),
	EXCERPT: getByDataCy(PUBLIC_TRAVELLER_ITEM.EXCERPT),
	PHOTOS: getByDataCy(PUBLIC_TRAVELLER_ITEM.PHOTOS),
	VIEW_TRIP: getByDataCy(PUBLIC_TRAVELLER_ITEM.VIEW_TRIP),
}

export const TRAVELLER_DETAIL_SELECTORS = {
	ROOT: getByDataCy(TRAVELLER_DETAIL.ROOT),
	LAYOUT: getByDataCy(TRAVELLER_DETAIL.LAYOUT),
	COLUMNS: getByDataCy(TRAVELLER_DETAIL.COLUMNS),
	TRIP_TAGS: getByDataCy(TRAVELLER_DETAIL.TRIP_TAGS),
	NAME: getByDataCy(TRAVELLER_DETAIL.NAME),
	TITLE: getByDataCy(TRAVELLER_DETAIL.TITLE),
	SPINNER: getByDataCy(TRAVELLER_DETAIL.SPINNER),
	NOT_FOUND: getByDataCy(TRAVELLER_DETAIL.NOT_FOUND),
	BACK_TO_TRAVELLERS: getByDataCy(TRAVELLER_DETAIL.BACK_TO_TRAVELLERS),
	PHOTOS_HEADING: getByDataCy(TRAVELLER_DETAIL.PHOTOS_HEADING),
	PROFILE: getByDataCy(TRAVELLER_DETAIL.PROFILE),
	TRIP_DESCRIPTION: getByDataCy(TRAVELLER_DETAIL.TRIP_DESCRIPTION),
	BADGES: getByDataCy(TRAVELLER_DETAIL.BADGES),
	IMAGES_LIST: getByDataCy(TRAVELLER_DETAIL.IMAGES_LIST),
	MESSAGE: getByDataCy(TRAVELLER_DETAIL.MESSAGE),
	EDIT: getByDataCy(TRAVELLER_DETAIL.EDIT),
	ADD_PHOTOS: getByDataCy(TRAVELLER_DETAIL.ADD_PHOTOS),
	NO_PHOTOS: getByDataCy(TRAVELLER_DETAIL.NO_PHOTOS),
	SAVED_ALERT: getByDataCy(TRAVELLER_DETAIL.SAVED_ALERT),
}

export const EDIT_TRIP_SELECTORS = Object.fromEntries(
	Object.entries(EDIT_TRIP).map(([key, id]) => [key, getByDataCy(id)]),
)

export const TRIP_PHOTOS_SELECTORS = Object.fromEntries(
	Object.entries(TRIP_PHOTOS).map(([key, id]) => [key, getByDataCy(id)]),
)

export const PHOTO_REORDER_SELECTORS = Object.fromEntries(
	Object.entries(PHOTO_REORDER).map(([key, id]) => [key, getByDataCy(id)]),
)

export const TRAVELLER_FILTER_SELECTORS = {
	ROOT: getByDataCy(TRAVELLER_FILTER.ROOT),
	OPTION: getByDataCy(TRAVELLER_FILTER.OPTION),
	CHECKBOX: getByDataCy(TRAVELLER_FILTER.CHECKBOX),
	SEARCH: getByDataCy(TRAVELLER_FILTER.SEARCH),
	LIST: getByDataCy(TRAVELLER_FILTER.LIST),
	EMPTY: getByDataCy(TRAVELLER_FILTER.EMPTY),
	SHOW_ALL: getByDataCy(TRAVELLER_FILTER.SHOW_ALL),
	TRIGGER: getByDataCy(TRAVELLER_FILTER.TRIGGER),
	SHEET: getByDataCy(TRAVELLER_FILTER.SHEET),
	SHOW_MATCHES: getByDataCy(TRAVELLER_FILTER.SHOW_MATCHES),
	STATUS: getByDataCy(TRAVELLER_FILTER.STATUS),
	TAG_OPTION: getByDataCy(TRAVELLER_FILTER.TAG_OPTION),
	PILL: getByDataCy(TRAVELLER_FILTER.PILL),
}

export const TRAVELLERS_WELCOME_SELECTORS = {
	ROOT: getByDataCy(TRAVELLERS_WELCOME.ROOT),
}

export const MESSAGES_PAGE_SELECTORS = Object.fromEntries(
	Object.entries(MESSAGES_PAGE).map(([key, id]) => [key, getByDataCy(id)]),
)

export const CONVERSATION_AVATAR_SELECTORS = Object.fromEntries(
	Object.entries(CONVERSATION_AVATAR).map(([key, id]) => [
		key,
		getByDataCy(id),
	]),
)

export const CONVERSATION_ROW_SELECTORS = Object.fromEntries(
	Object.entries(CONVERSATION_ROW).map(([key, id]) => [key, getByDataCy(id)]),
)

export const CONVERSATION_LIST_SELECTORS = Object.fromEntries(
	Object.entries(CONVERSATION_LIST).map(([key, id]) => [
		key,
		getByDataCy(id),
	]),
)

export const CONVERSATION_SKELETON_SELECTORS = Object.fromEntries(
	Object.entries(CONVERSATION_SKELETON).map(([key, id]) => [
		key,
		getByDataCy(id),
	]),
)

export const THREAD_HEADER_SELECTORS = Object.fromEntries(
	Object.entries(THREAD_HEADER).map(([key, id]) => [key, getByDataCy(id)]),
)

export const MESSAGE_BUBBLE_SELECTORS = Object.fromEntries(
	Object.entries(MESSAGE_BUBBLE).map(([key, id]) => [key, getByDataCy(id)]),
)

export const MESSAGE_THREAD_SELECTORS = Object.fromEntries(
	Object.entries(MESSAGE_THREAD).map(([key, id]) => [key, getByDataCy(id)]),
)

export const REPLY_BOX_SELECTORS = Object.fromEntries(
	Object.entries(REPLY_BOX).map(([key, id]) => [key, getByDataCy(id)]),
)

export const THREAD_NOTE_SELECTORS = Object.fromEntries(
	Object.entries(THREAD_NOTE).map(([key, id]) => [key, getByDataCy(id)]),
)

export const PASSWORD_RESET_FORM_SELECTORS = Object.fromEntries(
	Object.entries(PASSWORD_RESET_FORM).map(([key, id]) => [
		key,
		key === 'EMAIL_ERROR' ? getByDataCyError(id) : getByDataCy(id),
	]),
)

export const NEW_PASSWORD_FORM_SELECTORS = Object.fromEntries(
	Object.entries(NEW_PASSWORD_FORM).map(([key, id]) => [
		key,
		key === 'PASSWORD_ERROR' ? getByDataCyError(id) : getByDataCy(id),
	]),
)

export const CHANGE_PASSWORD_FORM_SELECTORS = Object.fromEntries(
	Object.entries(CHANGE_PASSWORD_FORM).map(([key, id]) => [
		key,
		key.endsWith('_ERROR') ? getByDataCyError(id) : getByDataCy(id),
	]),
)

export const CHANGE_EMAIL_FORM_SELECTORS = Object.fromEntries(
	Object.entries(CHANGE_EMAIL_FORM).map(([key, id]) => [
		key,
		key.endsWith('_ERROR') ? getByDataCyError(id) : getByDataCy(id),
	]),
)

export const VERIFIED_CHIP_SELECTORS = Object.fromEntries(
	Object.entries(VERIFIED_CHIP).map(([key, id]) => [key, getByDataCy(id)]),
)

export const CHOICE_CHIP_SELECTORS = {
	ROOT: getByDataCy(CHOICE_CHIP.ROOT),
}

export const FILTER_PILL_SELECTORS = Object.fromEntries(
	Object.entries(FILTER_PILL).map(([key, id]) => [key, getByDataCy(id)]),
)

export const TRIP_TAGS_GROUP_SELECTORS = {
	ROOT: getByDataCy(TRIP_TAGS_GROUP.ROOT),
}

export const AUTH_ACTION_PAGE_SELECTORS = Object.fromEntries(
	Object.entries(AUTH_ACTION_PAGE).map(([key, id]) => [key, getByDataCy(id)]),
)

export const ACCOUNT_PAGE_SELECTORS = Object.fromEntries(
	Object.entries(ACCOUNT_PAGE).map(([key, id]) => [key, getByDataCy(id)]),
)

export const DELETE_ACCOUNT_DIALOG_SELECTORS = Object.fromEntries(
	Object.entries(DELETE_ACCOUNT_DIALOG).map(([key, id]) => [
		key,
		key.endsWith('_ERROR') ? getByDataCyError(id) : getByDataCy(id),
	]),
)

export const DISCARD_CHANGES_DIALOG_SELECTORS = Object.fromEntries(
	Object.entries(DISCARD_CHANGES_DIALOG).map(([key, id]) => [
		key,
		getByDataCy(id),
	]),
)

export const VERIFY_EMAIL_INBOX_SELECTORS = Object.fromEntries(
	Object.entries(VERIFY_EMAIL_INBOX).map(([key, id]) => [
		key,
		getByDataCy(id),
	]),
)

export const VERIFY_EMAIL_STRIP_SELECTORS = Object.fromEntries(
	Object.entries(VERIFY_EMAIL_STRIP).map(([key, id]) => [
		key,
		getByDataCy(id),
	]),
)

export const VERIFY_EMAIL_NOTE_SELECTORS = Object.fromEntries(
	Object.entries(VERIFY_EMAIL_NOTE).map(([key, id]) => [
		key,
		getByDataCy(id),
	]),
)
