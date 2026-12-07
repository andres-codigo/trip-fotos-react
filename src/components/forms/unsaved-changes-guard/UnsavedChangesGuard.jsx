import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useBlocker } from 'react-router-dom'
import PropTypes from 'prop-types'

import { DISCARD_CHANGES_DIALOG } from '@/constants/test'
import { DISCARD_CHANGES_CONFIG } from '@/constants/travellers'

import { selectIsAuthenticated } from '@/store/slices/authenticationSlice'

import BaseButton from '@/components/ui/button/BaseButton'
import BaseDialog from '@/components/ui/dialog/BaseDialog'

const UnsavedChangesGuard = ({ when, message }) => {
	const isAuthenticated = useSelector(selectIsAuthenticated)

	// Signing out leaves the page on purpose, and a hash or search change stays on it
	const blocker = useBlocker(
		({ currentLocation, nextLocation }) =>
			when &&
			isAuthenticated &&
			currentLocation.pathname !== nextLocation.pathname,
	)

	useEffect(() => {
		if (!when) return undefined

		// Reload, tab close and outside links get the browser's own prompt; returnValue is for browsers that ignore preventDefault
		const handleBeforeUnload = (event) => {
			event.preventDefault()
			event.returnValue = ''
		}

		window.addEventListener('beforeunload', handleBeforeUnload)
		return () =>
			window.removeEventListener('beforeunload', handleBeforeUnload)
	}, [when])

	if (blocker.state !== 'blocked') return null

	return (
		<BaseDialog
			show={true}
			title={DISCARD_CHANGES_CONFIG.TITLE}
			onClose={blocker.reset}
			data-cy={DISCARD_CHANGES_DIALOG.ROOT}
			actions={
				<>
					{/* Keep editing takes focus so a stray Enter cannot throw the changes away */}
					<BaseButton
						type="button"
						modeType="outline"
						autoFocus
						onClick={blocker.reset}
						data-cy={DISCARD_CHANGES_DIALOG.KEEP}>
						{DISCARD_CHANGES_CONFIG.KEEP_LABEL}
					</BaseButton>
					<BaseButton
						type="button"
						modeType="danger"
						onClick={blocker.proceed}
						data-cy={DISCARD_CHANGES_DIALOG.DISCARD}>
						{DISCARD_CHANGES_CONFIG.DISCARD_LABEL}
					</BaseButton>
				</>
			}>
			{message}
		</BaseDialog>
	)
}

UnsavedChangesGuard.propTypes = {
	when: PropTypes.bool.isRequired,
	message: PropTypes.string.isRequired,
}

export default UnsavedChangesGuard
