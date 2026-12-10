import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import PropTypes from 'prop-types'

import { REQUEST_STATUS } from '@/constants/api'
import { DELETE_ACCOUNT_CONFIG, DELETE_ACCOUNT_STEPS } from '@/constants/auth'
import { ERROR_MESSAGES } from '@/constants/errors'
import { DELETE_ACCOUNT_DIALOG } from '@/constants/test'

import { cn } from '@/utils/cn'

import BaseButton from '@/components/ui/button/BaseButton'
import BaseDialog from '@/components/ui/dialog/BaseDialog'
import Input from '@/components/ui/form/input/Input'
import InlineAlert from '@/components/ui/inline-alert/InlineAlert'
import LoadingAnnouncement from '@/components/ui/loading-announcement/LoadingAnnouncement'

import {
	confirmPassword,
	deleteAccount,
	selectUserEmail,
	selectUserId,
} from '@/store/slices/authenticationSlice'
import { deleteTravellerMessages } from '@/store/slices/messagesSlice'
import { deleteAccountTrip } from '@/store/slices/travellersSlice'

const FORM_ID = 'delete-account-form'
const PASSWORD_ID = 'delete-account-password'
const CONFIRM_ID = 'delete-account-confirm'
const TRY_AGAIN_ID = 'delete-account-try-again'
const CLOSE_ID = 'delete-account-close'
const STEPS_ID = 'delete-account-steps'

const ORDER = [
	DELETE_ACCOUNT_STEPS.TRIP,
	DELETE_ACCOUNT_STEPS.INBOX,
	DELETE_ACCOUNT_STEPS.ACCOUNT,
]

const PHASE = Object.freeze({
	CONFIRM: 'confirm',
	CHECKING: 'checking',
	DELETING: 'deleting',
	FAILED: REQUEST_STATUS.FAILED,
})

const STEP_THUNKS = {
	[DELETE_ACCOUNT_STEPS.TRIP]: deleteAccountTrip,
	[DELETE_ACCOUNT_STEPS.INBOX]: deleteTravellerMessages,
	[DELETE_ACCOUNT_STEPS.ACCOUNT]: deleteAccount,
}

const EMPTY_PASSWORD = { value: '', isValid: true, message: '' }

const INITIAL = {
	phase: PHASE.CONFIRM,
	password: EMPTY_PASSWORD,
	alert: '',
	step: null,
	focusId: null,
}

const dotClasses = 'inline-block size-4.5 flex-none rounded-full border-2'

const StepItem = ({ step, status }) => {
	const label = DELETE_ACCOUNT_CONFIG.STEP_LABELS[step]
	return (
		<li className="flex items-center gap-3">
			<span
				aria-hidden="true"
				className={cn(
					dotClasses,
					status === 'done' && 'border-accent bg-accent',
					(status === 'now' || status === REQUEST_STATUS.FAILED) &&
						'border-accent-text',
					status === 'now' &&
						'animate-spin border-r-transparent motion-reduce:animate-none',
					status === 'waiting' && 'border-border-strong',
				)}
			/>
			<span className={cn(status === 'waiting' && 'text-text-muted')}>
				{status === 'done'
					? DELETE_ACCOUNT_CONFIG.STEP_DONE(label)
					: status === 'now'
						? DELETE_ACCOUNT_CONFIG.STEP_NOW(label)
						: label}
			</span>
		</li>
	)
}

StepItem.propTypes = {
	step: PropTypes.oneOf(ORDER).isRequired,
	status: PropTypes.oneOf(['done', 'now', REQUEST_STATUS.FAILED, 'waiting'])
		.isRequired,
}

const stepStatus = (step, current, phase) => {
	const index = ORDER.indexOf(step)
	const currentIndex = ORDER.indexOf(current)
	if (index < currentIndex) return 'done'
	if (index > currentIndex) return 'waiting'
	return phase === PHASE.FAILED ? REQUEST_STATUS.FAILED : 'now'
}

const DeleteAccountDialog = ({
	show,
	onClose,
	onDeleted,
	hasTrip = false,
	tripPhotoCount = null,
	conversationCount = 0,
}) => {
	const dispatch = useDispatch()
	const userId = useSelector(selectUserId)
	const email = useSelector(selectUserEmail)

	const [state, setState] = useState(INITIAL)
	const [wasShown, setWasShown] = useState(show)
	const { phase, password, alert, step, focusId } = state

	// Reopening starts again from the confirm step with an empty field
	if (show !== wasShown) {
		setWasShown(show)
		if (show) setState(INITIAL)
	}

	// Focus waits for the render, as the target is still disabled while a request is out
	useEffect(() => {
		if (focusId) document.getElementById(focusId.id)?.focus()
	}, [focusId])

	const update = (changes) => setState((prev) => ({ ...prev, ...changes }))

	const isBusy = phase === PHASE.CHECKING || phase === PHASE.DELETING
	const isFailed = phase === PHASE.FAILED
	const showsSteps = phase === PHASE.DELETING || isFailed
	const mustSignInAgain =
		isFailed && alert === ERROR_MESSAGES.ACCOUNT_DELETE_SIGN_IN_AGAIN

	const runSteps = async (from) => {
		// The busy buttons are disabled, so focus waits on the steps rather than dropping to the page
		update({ focusId: { id: STEPS_ID } })
		for (const current of ORDER.slice(ORDER.indexOf(from))) {
			update({ phase: PHASE.DELETING, step: current, alert: '' })
			const thunk = STEP_THUNKS[current]
			const result = await dispatch(
				current === DELETE_ACCOUNT_STEPS.INBOX
					? thunk(userId)
					: thunk(),
			)
			if (thunk.rejected.match(result)) {
				const signInAgain =
					result.payload ===
					ERROR_MESSAGES.ACCOUNT_DELETE_SIGN_IN_AGAIN
				update({
					phase: PHASE.FAILED,
					alert: signInAgain
						? result.payload
						: DELETE_ACCOUNT_CONFIG.FAILED_PART_WAY(
								ORDER.slice(0, ORDER.indexOf(current)),
								current,
							),
					focusId: { id: signInAgain ? CLOSE_ID : TRY_AGAIN_ID },
				})
				return
			}
		}
		onDeleted()
	}

	const handleSubmit = async (e) => {
		e.preventDefault()
		if (!password.value) {
			update({
				password: {
					...password,
					isValid: false,
					message: DELETE_ACCOUNT_CONFIG.PASSWORD_REQUIRED,
				},
				alert: '',
				focusId: { id: PASSWORD_ID },
			})
			return
		}

		update({ phase: PHASE.CHECKING, alert: '' })
		const result = await dispatch(confirmPassword(password.value))
		if (!confirmPassword.rejected.match(result)) {
			await runSteps(ORDER[0])
			return
		}

		if (result.payload === ERROR_MESSAGES.WRONG_CURRENT_PASSWORD) {
			update({
				phase: PHASE.CONFIRM,
				password: {
					...password,
					isValid: false,
					message: result.payload,
				},
				focusId: { id: PASSWORD_ID },
			})
		} else {
			update({
				phase: PHASE.CONFIRM,
				alert: result.payload,
				focusId: { id: CONFIRM_ID },
			})
		}
	}

	// Nothing can stop the steps half-way, so the dialog stays open while they run
	const handleClose = () => {
		if (!isBusy) onClose()
	}

	// Typing never raises a new error; it only clears the one the field shows
	const handleType = (e) =>
		update({ password: { ...EMPTY_PASSWORD, value: e.target.value } })

	const actions = (
		<div className="flex w-full flex-col-reverse gap-2 md:w-auto md:flex-row md:justify-end">
			{isFailed ? (
				<>
					<BaseButton
						id={CLOSE_ID}
						type="button"
						modeType="outline"
						onClick={handleClose}
						data-cy={DELETE_ACCOUNT_DIALOG.CLOSE}>
						{DELETE_ACCOUNT_CONFIG.CLOSE}
					</BaseButton>
					{!mustSignInAgain && (
						<BaseButton
							id={TRY_AGAIN_ID}
							type="button"
							modeType="danger"
							onClick={() => runSteps(step)}
							data-cy={DELETE_ACCOUNT_DIALOG.TRY_AGAIN}>
							{DELETE_ACCOUNT_CONFIG.TRY_AGAIN}
						</BaseButton>
					)}
				</>
			) : (
				<>
					{/* Cancel takes focus so a stray Enter cannot delete the account */}
					<BaseButton
						type="button"
						modeType="outline"
						autoFocus
						onClick={handleClose}
						isDisabled={isBusy}
						data-cy={DELETE_ACCOUNT_DIALOG.CANCEL}>
						{DELETE_ACCOUNT_CONFIG.CANCEL}
					</BaseButton>
					<BaseButton
						id={CONFIRM_ID}
						type="submit"
						form={FORM_ID}
						modeType="danger"
						busyLabel={isBusy ? DELETE_ACCOUNT_CONFIG.DELETING : ''}
						data-cy={DELETE_ACCOUNT_DIALOG.CONFIRM}>
						{DELETE_ACCOUNT_CONFIG.DELETE}
					</BaseButton>
				</>
			)}
		</div>
	)

	return (
		<BaseDialog
			show={show}
			title={
				isFailed
					? DELETE_ACCOUNT_CONFIG.FAILED_TITLE
					: DELETE_ACCOUNT_CONFIG.TITLE
			}
			onClose={handleClose}
			actions={actions}
			bodyClassName="[&_p]:text-left"
			data-cy={DELETE_ACCOUNT_DIALOG.ROOT}>
			<div className="flex flex-col gap-4">
				<LoadingAnnouncement isLoading={phase === PHASE.CHECKING} />
				{alert && (
					<InlineAlert data-cy={DELETE_ACCOUNT_DIALOG.ALERT}>
						{alert}
					</InlineAlert>
				)}
				{showsSteps ? (
					<ul
						id={STEPS_ID}
						tabIndex={-1}
						role="status"
						className="m-0 flex list-none flex-col gap-3 p-0"
						data-cy={DELETE_ACCOUNT_DIALOG.STEPS}>
						{ORDER.map((item) => (
							<StepItem
								key={item}
								step={item}
								status={stepStatus(item, step, phase)}
							/>
						))}
					</ul>
				) : (
					<>
						<div className="flex flex-col gap-2">
							<p className="m-0">
								{DELETE_ACCOUNT_CONFIG.REMOVES}
							</p>
							<ul
								className="m-0 flex flex-col gap-1 pl-5"
								data-cy={DELETE_ACCOUNT_DIALOG.ITEMS}>
								{hasTrip && (
									<li className="list-disc">
										{tripPhotoCount === null
											? DELETE_ACCOUNT_CONFIG.TRIP_ITEM_LOADING
											: DELETE_ACCOUNT_CONFIG.TRIP_ITEM(
													tripPhotoCount,
												)}
									</li>
								)}
								{conversationCount > 0 && (
									<li className="list-disc">
										{DELETE_ACCOUNT_CONFIG.INBOX_ITEM(
											conversationCount,
										)}
									</li>
								)}
								<li className="list-disc">
									{DELETE_ACCOUNT_CONFIG.ACCOUNT_ITEM}
									<span className="wrap-anywhere">
										{email}
									</span>
								</li>
							</ul>
						</div>
						{(hasTrip || conversationCount > 0) && (
							<p className="m-0 text-sm text-text-muted">
								{DELETE_ACCOUNT_CONFIG.MESSAGES_STAY}
							</p>
						)}
						<form
							id={FORM_ID}
							onSubmit={handleSubmit}
							noValidate
							aria-busy={isBusy}>
							<Input
								id={PASSWORD_ID}
								label={DELETE_ACCOUNT_CONFIG.PASSWORD_LABEL}
								type="password"
								autoComplete="current-password"
								helpText={DELETE_ACCOUNT_CONFIG.PASSWORD_HELP}
								value={password.value}
								onChange={handleType}
								isValid={password.isValid}
								message={password.message}
								disabled={isBusy}
								required
								data-cy={DELETE_ACCOUNT_DIALOG.PASSWORD_INPUT}
								data-cy-error={
									DELETE_ACCOUNT_DIALOG.PASSWORD_ERROR
								}
							/>
						</form>
					</>
				)}
			</div>
		</BaseDialog>
	)
}

DeleteAccountDialog.propTypes = {
	show: PropTypes.bool.isRequired,
	onClose: PropTypes.func.isRequired,
	// Called once the account itself is gone; the page then navigates away
	onDeleted: PropTypes.func.isRequired,
	hasTrip: PropTypes.bool,
	// null while the trip's photos are still being counted
	tripPhotoCount: PropTypes.number,
	conversationCount: PropTypes.number,
}

export default DeleteAccountDialog
