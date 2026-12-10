import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import {
	registerTraveller,
	selectUploadProgress,
} from '@/store/slices/travellersSlice'
import { selectEmailVerified } from '@/store/slices/authenticationSlice'
import { VERIFY_EMAIL_PROMPT_CONFIG } from '@/constants/auth'
import { ERROR_MESSAGES } from '@/constants/errors'
import { handleApiError } from '@/utils/errorHandler'
import { ACCESSIBILITY, GLOBAL, PAGE_LAYOUT, PATHS } from '@/constants/ui'
import {
	DISCARD_CHANGES_CONFIG,
	TRAVELLER_REGISTRATION_SUCCESS_MESSAGE,
	TRAVELLER_REGISTRATION_TEXT,
} from '@/constants/travellers'

import BaseCard from '@/components/ui/card/BaseCard'
import BaseDialog from '@/components/ui/dialog/BaseDialog'
import BaseProgress from '@/components/ui/progress/BaseProgress'
import BaseSpinner from '@/components/ui/spinner/BaseSpinner'

import UnsavedChangesGuard from '@/components/forms/unsaved-changes-guard/UnsavedChangesGuard'
import TravellerRegistrationForm from '@/components/forms/traveller-registration/TravellerRegistrationForm'
import VerifyEmailNote from '@/components/forms/verify-email-note/VerifyEmailNote'
import { TEST_IDS } from '@/constants/test'

const TITLE = TRAVELLER_REGISTRATION_TEXT.FORM_TITLE

const Register = () => {
	const dispatch = useDispatch()
	const navigate = useNavigate()
	const uploadProgress = useSelector(selectUploadProgress)
	const emailVerified = useSelector(selectEmailVerified)
	const [isLoading, setIsLoading] = useState(false)
	const [hasNewPhotos, setHasNewPhotos] = useState(false)
	const [error, setError] = useState(null)
	const [isDirty, setIsDirty] = useState(false)

	const handleCloseError = () => setError(null)

	const handleRegistrationSubmit = async (formData) => {
		setIsLoading(true)
		setHasNewPhotos(formData.files?.length > 0)
		setError(null)

		try {
			await dispatch(registerTraveller(formData)).unwrap()

			navigate(PATHS.TRAVELLERS, {
				state: {
					alertMessage: TRAVELLER_REGISTRATION_SUCCESS_MESSAGE,
				},
			})
		} catch (error) {
			setError(
				handleApiError(
					error,
					ERROR_MESSAGES.FAILED_TO_REGISTER_TRAVELLER,
				),
			)
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<main
			id={ACCESSIBILITY.MAIN_CONTENT_ID}
			tabIndex={-1}
			className={'mainContainer cardPage text-left'}
			data-cy={TEST_IDS.MAIN_CONTAINER}
			data-cy-alt={TEST_IDS.REGISTER.CONTAINER}>
			<title>{`${TITLE} · ${GLOBAL.SITE_NAME}`}</title>
			{/* Off while registering, so the move to Travellers after a save goes through */}
			<UnsavedChangesGuard
				when={isDirty && !isLoading}
				message={DISCARD_CHANGES_CONFIG.REGISTER_MESSAGE}
			/>
			{error && (
				<BaseDialog
					show={true}
					isError={true}
					title={GLOBAL.ERROR_DIALOG_TITLE}
					onClose={handleCloseError}
					data-cy={TEST_IDS.REGISTER.ERROR_DIALOG}>
					{error}
				</BaseDialog>
			)}
			{isLoading && (
				<BaseDialog
					show={true}
					title={GLOBAL.SAVING_DIALOG.REGISTERING_TITLE}
					fixed
					data-cy={TEST_IDS.REGISTER.REGISTERING_DIALOG}>
					<div className="flex flex-col gap-4">
						<span>{GLOBAL.SAVING_DIALOG.MESSAGE}</span>
						{/* The record is still saving once the uploads reach 100%, so the spinner comes back for it */}
						{uploadProgress && uploadProgress.percent < 100 ? (
							<BaseProgress
								value={uploadProgress.percent}
								label={GLOBAL.UPLOAD_PROGRESS_LABEL(
									uploadProgress.uploadedFiles,
									uploadProgress.totalFiles,
									uploadProgress.percent,
								)}
							/>
						) : (
							<BaseSpinner
								className="justify-start"
								label={
									hasNewPhotos && !uploadProgress
										? GLOBAL.SAVING_DIALOG.PREPARING_PHOTOS
										: GLOBAL.SAVING_DIALOG.SAVING
								}
							/>
						)}
					</div>
				</BaseDialog>
			)}
			<div
				className={
					emailVerified ? PAGE_LAYOUT.WIDE : PAGE_LAYOUT.NARROW
				}>
				{/* The rules refuse an unverified account's trip and photos, so the note stands in for the form */}
				{emailVerified ? (
					<TravellerRegistrationForm
						title={TITLE}
						isLoading={isLoading}
						onSubmit={handleRegistrationSubmit}
						onDirtyChange={setIsDirty}
					/>
				) : (
					// A card at every width, as the note has no sections to open up into
					<BaseCard>
						<h1 className="mt-0 mb-4 text-title font-bold">
							{TITLE}
						</h1>
						<VerifyEmailNote
							text={VERIFY_EMAIL_PROMPT_CONFIG.REGISTER_NOTE}
						/>
					</BaseCard>
				)}
			</div>
		</main>
	)
}
export default Register
