import { describe, it, expect } from 'vitest'

import {
	suggestEmail,
	validateEmail,
	validatePassword,
} from '@/utils/validation/index'

import { VALIDATION_MESSAGES } from '@/constants/validation'
import {
	VALID_EMAILS,
	INVALID_EMAILS,
	VALID_PASSWORDS,
	SHORT_PASSWORDS,
} from './validationTestData'

describe('validation utils', () => {
	describe('validateEmail', () => {
		it('should validate correct email formats', () => {
			VALID_EMAILS.forEach((email) => {
				const result = validateEmail(email)
				expect(result.isValid).toBe(true)
				expect(result.message).toBe('')
			})
		})

		it('should reject invalid email formats', () => {
			INVALID_EMAILS.forEach((email) => {
				const result = validateEmail(email)
				expect(result.isValid).toBe(false)
				expect(result.message).toBe(VALIDATION_MESSAGES.EMAIL_INVALID)
			})
		})
	})

	describe('validatePassword', () => {
		it('should validate passwords with 6 or more characters', () => {
			VALID_PASSWORDS.forEach((password) => {
				const result = validatePassword(password)
				expect(result.isValid).toBe(true)
				expect(result.message).toBe('')
			})
		})

		it('asks for a password when there is none', () => {
			expect(validatePassword('')).toEqual({
				isValid: false,
				message: VALIDATION_MESSAGES.PASSWORD_REQUIRED,
			})
		})

		it('gives one too-short message with no countdown', () => {
			SHORT_PASSWORDS.forEach((password) => {
				expect(validatePassword(password)).toEqual({
					isValid: false,
					message: VALIDATION_MESSAGES.PASSWORD_TOO_SHORT,
				})
			})
		})
	})

	describe('suggestEmail', () => {
		it.each([
			['amara.okafor@icloud.co', 'amara.okafor@icloud.c', 'om'],
			['amara.okafor@icloud.con', 'amara.okafor@icloud.c', 'om'],
			['jonas.weber@gmial.com', 'jonas.weber@g', 'mail.com'],
			['Jo@Hotmal.com', 'Jo@hotm', 'ail.com'],
			['jo@yahooo.com', 'jo@yaho', 'o.com'],
			['jo@outlok.co', 'jo@outl', 'ook.com'],
			['jo@me.co', 'jo@me.c', 'om'],
			[' jo@gmail.co ', 'jo@gmail.c', 'om'],
		])('suggests a fix for %s', (typed, kept, fix) => {
			expect(suggestEmail(typed)).toEqual({
				address: kept + fix,
				kept,
				fix,
			})
		})

		it.each([
			['a listed provider', 'jo@icloud.com'],
			['a listed provider in capitals', 'jo@GMAIL.COM'],
			['an unknown domain', 'jo@example.com'],
			['a two-letter slip on a short provider', 'jo@mx.co'],
			['three slips', 'jo@hotmail.co.uk'],
			['a format error', 'jo@icloud'],
			['an empty field', ''],
		])('gives no hint for %s', (_, typed) => {
			expect(suggestEmail(typed)).toBeNull()
		})
	})
})
