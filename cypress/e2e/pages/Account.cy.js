import {
	ACCOUNT_MENU_SELECTORS,
	ACCOUNT_PAGE_SELECTORS,
	AUTH_ACTION_PAGE_SELECTORS,
	CHANGE_EMAIL_FORM_SELECTORS,
	CHANGE_PASSWORD_FORM_SELECTORS,
	CONVERSATION_ROW_SELECTORS,
	DELETE_ACCOUNT_DIALOG_SELECTORS,
	MESSAGE_BUBBLE_SELECTORS,
	REPLY_BOX_SELECTORS,
	THREAD_NOTE_SELECTORS,
} from '../../../src/constants/test/selectors/components'
import { PAGE_SELECTORS } from '../../../src/constants/test/selectors/pages'
import { ERROR_MESSAGES } from '../../../src/constants/errors'
import { API_DATABASE, DATABASE_PATHS } from '../../../src/constants/api'
import {
	ACCOUNT_SETTINGS_CONFIG,
	AUTH_ACTION_CONFIG,
	AUTH_ACTION_MODES,
	DELETE_ACCOUNT_CONFIG,
	VERIFIED_CHIP_CONFIG,
} from '../../../src/constants/auth'
import { MESSAGES_CONFIG } from '../../../src/constants/travellers'
import { conversationId } from '../../../src/utils/conversationId'
import { TEST_USERS } from '../../../src/constants/config/users'
import { BASE_URL_CYPRESS, PATHS } from '../../../src/constants/ui/paths'

import { performLogin, sdkSessionOf } from '../../support/utils/authHelpers'
import { MOCK_USER } from '../../../src/constants/test/mock-data/mock-user'
import { EMULATOR_OWNER_AUTH } from '../../../src/constants/test/mock-data/mock-api'

describe('Not logged in > Account settings page', () => {
	it('sends a signed-out visitor to log in and back', () => {
		cy.visit(PATHS.ACCOUNT)

		cy.url().should(
			'eq',
			`${BASE_URL_CYPRESS}${PATHS.AUTHENTICATION}?redirect=${encodeURIComponent(PATHS.ACCOUNT)}`,
		)
	})
})

describe('Logged in > Account settings page', () => {
	beforeEach(() => {
		cy.resetEmulators()
		cy.stubTravellerCheck()
		performLogin()
	})

	it('opens from the account menu and shows the verified email', () => {
		cy.visit(PATHS.TRAVELLERS)
		cy.get(ACCOUNT_MENU_SELECTORS.BUTTON).click()
		cy.get(ACCOUNT_MENU_SELECTORS.EMAIL).should(
			'have.text',
			TEST_USERS.STANDARD.EMAIL,
		)
		cy.get(ACCOUNT_MENU_SELECTORS.ACCOUNT_SETTINGS).click()

		cy.url().should('eq', BASE_URL_CYPRESS + PATHS.ACCOUNT)
		cy.get(ACCOUNT_PAGE_SELECTORS.TITLE).should(
			'have.text',
			ACCOUNT_SETTINGS_CONFIG.TITLE,
		)
		cy.get(ACCOUNT_PAGE_SELECTORS.EMAIL).should(
			'have.text',
			TEST_USERS.STANDARD.EMAIL,
		)
		cy.get(ACCOUNT_PAGE_SELECTORS.EMAIL_SECTION).should(
			'contain.text',
			VERIFIED_CHIP_CONFIG.VERIFIED,
		)
	})

	it('has no axe violations, with the form open too', () => {
		cy.visit(PATHS.ACCOUNT)
		cy.get(PAGE_SELECTORS.ACCOUNT_MAIN_CONTAINER).should('be.visible')
		cy.checkA11y()

		cy.get(ACCOUNT_PAGE_SELECTORS.CHANGE_PASSWORD).click()
		cy.get(CHANGE_PASSWORD_FORM_SELECTORS.ROOT).should('be.visible')
		cy.checkA11y()
	})

	it('refuses a wrong current password and keeps the form open', () => {
		cy.visit(PATHS.ACCOUNT)
		cy.get(ACCOUNT_PAGE_SELECTORS.CHANGE_PASSWORD).click()
		// Focus goes to the heading on open, so a phone keeps its keyboard down
		cy.get(`${CHANGE_PASSWORD_FORM_SELECTORS.ROOT} h3`).should('have.focus')
		cy.get(CHANGE_PASSWORD_FORM_SELECTORS.CURRENT_PASSWORD_INPUT).type(
			'not-the-password',
		)
		cy.get(CHANGE_PASSWORD_FORM_SELECTORS.NEW_PASSWORD_INPUT).type(
			'another-password',
		)
		cy.get(CHANGE_PASSWORD_FORM_SELECTORS.SAVE_PASSWORD).click()

		cy.get(CHANGE_PASSWORD_FORM_SELECTORS.CURRENT_PASSWORD_ERROR).should(
			'contain.text',
			ERROR_MESSAGES.WRONG_CURRENT_PASSWORD,
		)
		cy.get(CHANGE_PASSWORD_FORM_SELECTORS.CURRENT_PASSWORD_INPUT).should(
			'have.focus',
		)
	})
})

describe('Logged in > Account settings > Change email', () => {
	const REQUEST_TIMEOUT = 10000
	const PASSWORD = 'change-email-password'

	// The auth emulator keeps every email link it would have sent
	const visitEmailLink = (requestType, mode) =>
		cy
			.request(
				`${new URL(API_DATABASE.URL).origin}/emulator/v1/projects/${Cypress.expose('FIREBASE_PROJECT_ID')}/oobCodes`,
			)
			.then(({ body }) => {
				const { oobCode } = body.oobCodes.findLast(
					(code) => code.requestType === requestType,
				)
				cy.visit(`${PATHS.AUTH_ACTION}?mode=${mode}&oobCode=${oobCode}`)
			})

	// A throwaway account, so the change leaves every seeded login as it was
	it('sends a link to the new address, changes the email when it is opened and lets the old address undo it', () => {
		const email = `change-email-${Date.now()}@example.com`
		const newEmail = `changed-${Date.now()}@example.org`
		cy.resetEmulators()
		cy.stubTravellerCheck()
		cy.request(
			'POST',
			`${Cypress.expose('API_URL')}signUp?key=${Cypress.expose('API_KEY')}`,
			{ email, password: PASSWORD, returnSecureToken: true },
		)
		performLogin(email, PASSWORD)

		cy.visit(PATHS.ACCOUNT)
		cy.get(ACCOUNT_PAGE_SELECTORS.CHANGE_EMAIL).click()
		cy.get(`${CHANGE_EMAIL_FORM_SELECTORS.ROOT} h3`).should('have.focus')
		cy.get(CHANGE_EMAIL_FORM_SELECTORS.NEW_EMAIL_INPUT).type(newEmail)
		cy.get(CHANGE_EMAIL_FORM_SELECTORS.CURRENT_PASSWORD_INPUT).type(
			PASSWORD,
			{
				log: false,
			},
		)
		cy.checkA11y()
		cy.get(CHANGE_EMAIL_FORM_SELECTORS.SEND_LINK).click()

		cy.get(ACCOUNT_PAGE_SELECTORS.EMAIL_SENT, { timeout: REQUEST_TIMEOUT })
			.should('contain.text', newEmail)
			.and('contain.text', email)
			.and('have.focus')
		cy.get(ACCOUNT_PAGE_SELECTORS.EMAIL).should('have.text', email)
		cy.checkA11y()

		visitEmailLink(
			'VERIFY_AND_CHANGE_EMAIL',
			AUTH_ACTION_MODES.VERIFY_AND_CHANGE_EMAIL,
		)
		cy.get(AUTH_ACTION_PAGE_SELECTORS.TITLE, { timeout: REQUEST_TIMEOUT })
			.should('have.text', AUTH_ACTION_CONFIG.EMAIL_CHANGED_TITLE)
			.and('have.focus')
		cy.get(AUTH_ACTION_PAGE_SELECTORS.EMAIL).should('have.text', newEmail)
		cy.get(ACCOUNT_MENU_SELECTORS.BUTTON).should('not.exist')
		cy.location('pathname').should('eq', PATHS.AUTH_ACTION)

		// The Auth emulator changes the email but never sends the old address its recover link, so that link's two answers are stubbed
		cy.intercept('POST', '**/accounts:resetPassword*', {
			email,
			newEmail,
			requestType: 'RECOVER_EMAIL',
		})
		cy.intercept('POST', '**/accounts:update*', { email })
		cy.visit(
			`${PATHS.AUTH_ACTION}?mode=${AUTH_ACTION_MODES.RECOVER_EMAIL}&oobCode=recover-code`,
		)
		cy.get(AUTH_ACTION_PAGE_SELECTORS.TITLE, {
			timeout: REQUEST_TIMEOUT,
		}).should('have.text', AUTH_ACTION_CONFIG.EMAIL_RECOVERED_TITLE)
		cy.get(AUTH_ACTION_PAGE_SELECTORS.EMAIL).should('have.text', email)
		cy.checkA11y()
	})
})

// The seeded traveller has a trip with photos and a two-sided thread with the other traveller
describe('Logged in > Account settings > Delete account', () => {
	const REQUEST_TIMEOUT = 20000
	const ME = () => TEST_USERS.TRAVELLER.ID
	const OTHER = () => TEST_USERS.OTHER_TRAVELLER.ID
	const CID = () => conversationId(ME(), OTHER())
	const ME_NAME = MOCK_USER.FULL_NAME
	const PUSH_ID = '-ODeleteAccount00001'
	const REPLY = 'Are you still there?'

	const database = (path) =>
		`${Cypress.expose('VITE_DATABASE_URL')}/${path}.json`
	const ns = () => Cypress.expose('VITE_DATABASE_NAMESPACE')
	// The emulator's owner token reads past the rules
	const readAsOwner = (path) =>
		cy
			.request({
				url: database(path),
				qs: { ns: ns() },
				headers: { Authorization: EMULATOR_OWNER_AUTH },
			})
			.its('body')
	const requestAs = (method, path, token, body) =>
		cy.request({
			method,
			url: database(path),
			qs: { ns: ns(), auth: token },
			body,
			failOnStatusCode: false,
		})
	const signedInToken = () =>
		cy.window().then((win) => sdkSessionOf(win).token)

	// The message and both summaries in one update, as the app sends them, so only the missing traveller can refuse it
	const replyBody = () => {
		const summary = {
			lastId: PUSH_ID,
			lastMessage: REPLY,
			lastSenderId: OTHER(),
			lastAt: API_DATABASE.SERVER_TIMESTAMP,
		}
		const fieldsOf = (uid, fields) =>
			Object.fromEntries(
				Object.entries(fields).map(([key, value]) => [
					DATABASE_PATHS.USER_CONVERSATION_FIELD(uid, CID(), key),
					value,
				]),
			)
		return {
			[DATABASE_PATHS.CONVERSATION_MESSAGE(CID(), PUSH_ID)]: {
				senderId: OTHER(),
				message: REPLY,
				createdAt: API_DATABASE.SERVER_TIMESTAMP,
			},
			...fieldsOf(OTHER(), { otherId: ME(), ...summary }),
			...fieldsOf(ME(), { otherId: OTHER(), ...summary }),
		}
	}

	const openDialog = () => {
		cy.visit(PATHS.ACCOUNT)
		cy.get(ACCOUNT_PAGE_SELECTORS.DELETE, {
			timeout: REQUEST_TIMEOUT,
		}).click()
		cy.get(DELETE_ACCOUNT_DIALOG_SELECTORS.CANCEL).should('have.focus')
	}

	beforeEach(() => {
		cy.resetEmulators()
	})

	it('refuses a wrong password and deletes nothing', () => {
		performLogin(TEST_USERS.TRAVELLER.EMAIL, TEST_USERS.TRAVELLER.PASSWORD)
		openDialog()
		cy.get(DELETE_ACCOUNT_DIALOG_SELECTORS.PASSWORD_INPUT).type(
			'not-the-password',
		)
		cy.get(DELETE_ACCOUNT_DIALOG_SELECTORS.CONFIRM).click()

		cy.get(DELETE_ACCOUNT_DIALOG_SELECTORS.PASSWORD_ERROR, {
			timeout: REQUEST_TIMEOUT,
		}).should('contain.text', ERROR_MESSAGES.WRONG_CURRENT_PASSWORD)
		readAsOwner(DATABASE_PATHS.TRAVELLER(ME())).should('not.be.null')
		cy.checkA11y()
	})

	it('deletes the trip, photos, inbox and account, and keeps the messages for the other traveller', () => {
		readAsOwner(DATABASE_PATHS.TRAVELLER_FIELD(ME(), 'files')).then(
			(files) => {
				cy.wrap(Object.values(files)).as('photoUrls')
			},
		)

		performLogin(TEST_USERS.TRAVELLER.EMAIL, TEST_USERS.TRAVELLER.PASSWORD)
		openDialog()
		cy.get('@photoUrls').then((urls) =>
			cy
				.get(DELETE_ACCOUNT_DIALOG_SELECTORS.ITEMS)
				.should(
					'contain.text',
					DELETE_ACCOUNT_CONFIG.TRIP_ITEM(urls.length),
				)
				.and('contain.text', TEST_USERS.TRAVELLER.EMAIL),
		)
		cy.get(DELETE_ACCOUNT_DIALOG_SELECTORS.PASSWORD_INPUT).type(
			`${TEST_USERS.TRAVELLER.PASSWORD}{enter}`,
		)

		cy.location('pathname', { timeout: REQUEST_TIMEOUT }).should(
			'eq',
			PATHS.TRAVELLERS,
		)
		cy.contains(ACCOUNT_SETTINGS_CONFIG.ACCOUNT_DELETED).should(
			'be.visible',
		)
		cy.get(ACCOUNT_MENU_SELECTORS.BUTTON).should('not.exist')

		readAsOwner(DATABASE_PATHS.TRAVELLER(ME())).should('be.null')
		readAsOwner(DATABASE_PATHS.PUBLIC_TRIP(ME())).should('be.null')
		readAsOwner(DATABASE_PATHS.USER_CONVERSATIONS(ME())).should('be.null')
		readAsOwner(DATABASE_PATHS.CONVERSATION_MESSAGES(CID())).should(
			'not.be.null',
		)
		readAsOwner(DATABASE_PATHS.USER_CONVERSATION(OTHER(), CID())).should(
			'not.be.null',
		)
		cy.get('@photoUrls').each((url) =>
			cy
				// Without the download token the rules refuse a stranger, so only the owner token tells gone (404) from refused
				.request({
					url,
					headers: { Authorization: EMULATOR_OWNER_AUTH },
					failOnStatusCode: false,
				})
				.its('status')
				.should('eq', 404),
		)
		cy.request({
			method: 'POST',
			url: `${new URL(Cypress.expose('API_URL')).origin}/identitytoolkit.googleapis.com/v1/projects/${Cypress.expose('FIREBASE_PROJECT_ID')}/accounts:lookup`,
			headers: { Authorization: EMULATOR_OWNER_AUTH },
			body: { localId: [ME()] },
		})
			.its('body.users')
			.should('be.undefined')

		// The other traveller still reads the thread, from a former traveller, and cannot reply
		performLogin(
			TEST_USERS.OTHER_TRAVELLER.EMAIL,
			TEST_USERS.OTHER_TRAVELLER.PASSWORD,
			PATHS.TRAVELLERS,
		)
		cy.visit(PATHS.MESSAGES)
		cy.contains(
			CONVERSATION_ROW_SELECTORS.LINK,
			MESSAGES_CONFIG.FORMER_TRAVELLER,
			{ timeout: REQUEST_TIMEOUT },
		).click()
		cy.get(MESSAGE_BUBBLE_SELECTORS.ROOT).should('have.length.at.least', 1)
		cy.get(THREAD_NOTE_SELECTORS.ROOT).should('be.visible')
		cy.get(REPLY_BOX_SELECTORS.ROOT).should('not.exist')
		cy.contains(ME_NAME).should('not.exist')

		signedInToken().then((token) =>
			requestAs(API_DATABASE.PATCH, '', token, replyBody())
				.its('status')
				.should('be.oneOf', [401, 403]),
		)
	})

	// Talks to the emulator directly, as a script could, so a pass proves the rules and not just the UI
	it("refuses another traveller removing the account's data", () => {
		performLogin(
			TEST_USERS.OTHER_TRAVELLER.EMAIL,
			TEST_USERS.OTHER_TRAVELLER.PASSWORD,
			PATHS.TRAVELLERS,
		)
		cy.visit(PATHS.TRAVELLERS)
		signedInToken().then((token) => {
			;[
				DATABASE_PATHS.TRAVELLER(ME()),
				DATABASE_PATHS.PUBLIC_TRIP(ME()),
				DATABASE_PATHS.USER_CONVERSATIONS(ME()),
				DATABASE_PATHS.LEGACY_MESSAGES(ME()),
				DATABASE_PATHS.CONVERSATION(CID()),
			].forEach((path) =>
				requestAs('DELETE', path, token)
					.its('status')
					.should('be.oneOf', [401, 403]),
			)
		})
		readAsOwner(`${DATABASE_PATHS.TRAVELLER_FIELD(ME(), 'files')}/0`).then(
			(url) => {
				const { origin, pathname } = new URL(url)
				cy.window().then((win) =>
					cy
						.request({
							method: 'DELETE',
							url: `${origin}${pathname}`,
							headers: {
								Authorization: `Firebase ${sdkSessionOf(win).token}`,
							},
							failOnStatusCode: false,
						})
						.its('status')
						.should('eq', 403),
				)
			},
		)
		readAsOwner(DATABASE_PATHS.TRAVELLER(ME())).should('not.be.null')
	})
})
