import { useRef } from 'react'

import * as RadixDialog from '@radix-ui/react-dialog'
import PropTypes from 'prop-types'

import { DIALOG } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import BaseButton from '@/components/ui/button/BaseButton'
import { cn } from '@/utils/cn'

const CloseIcon = () => (
	<svg
		aria-hidden="true"
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round">
		<path d="M18 6 6 18" />
		<path d="m6 6 12 12" />
	</svg>
)

const BaseDialog = ({
	container = document.body,
	show,
	header,
	title = null,
	fixed = false,
	onClose,
	actions,
	sectionClasses = false,
	isError = false,
	panel = false,
	description,
	closeLabel = GLOBAL.CLOSE_LABEL,
	className,
	bodyClassName,
	'data-cy': dataCy,
	children,
}) => {
	// Radix only returns focus to its own Trigger, so the dialog remembers whatever opened it
	const openerRef = useRef(null)

	const tryClose = () => {
		if (!fixed) {
			onClose()
		}
	}

	return (
		<RadixDialog.Root
			open={show}
			onOpenChange={(open) => {
				if (!open) onClose?.()
			}}>
			<RadixDialog.Portal container={container}>
				<RadixDialog.Overlay
					className="fixed inset-0 z-overlay bg-overlay data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in"
					onClick={tryClose}
					data-cy={DIALOG.BACKDROP}
				/>
				<RadixDialog.Content
					className={cn(
						'fixed inset-0 z-modal m-auto h-fit w-4/5 overflow-hidden rounded-lg border border-border-card bg-surface shadow-overlay outline-none data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in md:w-1/2',
						panel && 'flex max-h-[85dvh] flex-col',
						className,
					)}
					data-cy={dataCy}
					aria-modal="true"
					role={
						isError ? DIALOG.ROLE_ALERTDIALOG : DIALOG.ROLE_DIALOG
					}
					{...(panel && !description
						? { 'aria-describedby': undefined }
						: {})}
					// Runs before focus moves into the dialog, so the opener is still focused
					onOpenAutoFocus={() => {
						openerRef.current = document.activeElement
					}}
					onCloseAutoFocus={(e) => {
						e.preventDefault()
						openerRef.current?.focus()
					}}
					// The backdrop's own click handler decides whether to close
					onPointerDownOutside={(e) => e.preventDefault()}
					onInteractOutside={(e) => e.preventDefault()}>
					{panel ? (
						<>
							<div className="flex flex-none items-center justify-between gap-2 pt-3 pr-2 pb-1 pl-4">
								<RadixDialog.Title
									className="m-0 text-xl leading-tight font-bold"
									data-cy={DIALOG.TITLE}>
									{title}
								</RadixDialog.Title>
								<RadixDialog.Close
									type="button"
									aria-label={closeLabel}
									className="inline-flex size-11 flex-none cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-text hover:bg-surface-accent"
									data-cy={DIALOG.CLOSE}>
									<CloseIcon />
								</RadixDialog.Close>
							</div>
							{description && (
								<RadixDialog.Description className="m-0 px-4 text-sm text-text-muted">
									{description}
								</RadixDialog.Description>
							)}
							{/* The body scrolls, so the title and the actions stay in view */}
							<div
								className="min-h-0 flex-1 overflow-y-auto px-4 py-2"
								data-cy={DIALOG.TEXT_CONTENT}>
								{children}
							</div>
							{actions && (
								<div className="flex flex-none justify-end gap-2 border-t border-border px-4 pt-3 pb-4">
									{actions}
								</div>
							)}
						</>
					) : (
						<>
							<div className="w-full bg-surface-accent p-4 text-text">
								{header ? (
									<RadixDialog.Title asChild>
										<div>{header}</div>
									</RadixDialog.Title>
								) : (
									<RadixDialog.Title
										className="m-0 text-[length:1.5em] font-bold"
										data-cy={DIALOG.TITLE}>
										{title}
									</RadixDialog.Title>
								)}
							</div>
							<div
								className={cn(
									sectionClasses
										? 'flex items-center pt-10 pb-4 *:w-full'
										: 'p-4 [&_img]:mx-auto [&_img]:block [&_img]:object-cover [&_img]:p-2.5 [&_p]:text-center',
									bodyClassName,
								)}
								data-cy={DIALOG.TEXT_CONTENT}>
								<RadixDialog.Description asChild>
									<div>{children}</div>
								</RadixDialog.Description>
							</div>
							{!fixed && (
								<div className="m-0 flex justify-end gap-2 p-4">
									{actions ? (
										actions
									) : (
										<BaseButton
											isError={isError}
											onClick={tryClose}
											data-cy={DIALOG.BUTTON}>
											Close
										</BaseButton>
									)}
								</div>
							)}
						</>
					)}
				</RadixDialog.Content>
			</RadixDialog.Portal>
		</RadixDialog.Root>
	)
}

BaseDialog.propTypes = {
	container: PropTypes.instanceOf(Element),
	show: PropTypes.bool.isRequired,
	header: PropTypes.node,
	title: PropTypes.string,
	fixed: PropTypes.bool,
	onClose: PropTypes.func.isRequired,
	actions: PropTypes.node,
	sectionClasses: PropTypes.bool,
	isError: PropTypes.bool,
	panel: PropTypes.bool,
	description: PropTypes.string,
	closeLabel: PropTypes.string,
	className: PropTypes.string,
	bodyClassName: PropTypes.string,
	'data-cy': PropTypes.string,
	children: PropTypes.node,
}

export default BaseDialog
