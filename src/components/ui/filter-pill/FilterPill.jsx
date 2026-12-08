import { useEffect, useId, useRef, useState } from 'react'

import PropTypes from 'prop-types'

import { cn } from '@/utils/cn'
import { FILTER_PILL } from '@/constants/test'
import { FILTER_PILL_CONFIG } from '@/constants/ui'

import BaseButton from '@/components/ui/button/BaseButton'

const FOCUSABLE =
	'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'

// Link-styled, with a 44px target; aria-disabled rather than disabled, so focus stays on it after a clear
const CLEAR_BUTTON_CLASSES =
	'min-h-11 px-1.5 text-accent-text underline hover:text-accent-hover active:text-accent-hover aria-disabled:cursor-default aria-disabled:text-text-muted aria-disabled:no-underline'

const ChevronIcon = () => (
	<svg
		aria-hidden="true"
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		className="shrink-0 text-text-muted transition-transform duration-200 ease-out group-aria-expanded:rotate-180 motion-reduce:transition-none">
		<path d="m6 9 6 6 6-6" />
	</svg>
)

const FilterPill = ({
	label,
	count = 0,
	onClear,
	hint,
	panelClassName,
	className,
	'data-cy': dataCy = FILTER_PILL.ROOT,
	children,
}) => {
	const [isOpen, setIsOpen] = useState(false)
	const rootRef = useRef(null)
	const buttonRef = useRef(null)
	const panelRef = useRef(null)
	const panelId = useId()

	const hasPicks = count > 0

	useEffect(() => {
		if (!isOpen) return undefined

		// The first field (a search box or chip) before any other stop, such as a scroll box's tabindex
		const panel = panelRef.current
		;(
			panel?.querySelector('input:not([disabled])') ??
			panel?.querySelector(FOCUSABLE)
		)?.focus()

		const handlePointerDown = (event) => {
			if (!rootRef.current?.contains(event.target)) {
				setIsOpen(false)
			}
		}

		document.addEventListener('pointerdown', handlePointerDown)
		return () =>
			document.removeEventListener('pointerdown', handlePointerDown)
	}, [isOpen])

	const handleKeyDown = (event) => {
		if (isOpen && event.key === 'Escape') {
			event.stopPropagation()
			setIsOpen(false)
			buttonRef.current?.focus()
		}
	}

	return (
		<div
			ref={rootRef}
			className={cn('relative', className)}
			onKeyDown={handleKeyDown}
			data-cy={dataCy}>
			<button
				ref={buttonRef}
				type="button"
				className={cn(
					'group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border border-border-strong bg-surface pr-3 pl-4 text-[0.9375rem] font-medium whitespace-nowrap text-text aria-expanded:border-accent-text',
					hasPicks && 'border-accent-text bg-surface-accent',
				)}
				aria-expanded={isOpen}
				aria-controls={panelId}
				onClick={() => setIsOpen((previous) => !previous)}
				data-cy={FILTER_PILL.BUTTON}>
				{label}
				{hasPicks && (
					<>
						<span className="sr-only">
							, {FILTER_PILL_CONFIG.SELECTED(count)}
						</span>
						<span
							aria-hidden="true"
							className="inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-accent px-1.5 text-[0.8125rem] font-bold text-on-accent">
							{count}
						</span>
					</>
				)}
				<ChevronIcon />
			</button>
			{isOpen && (
				<div
					ref={panelRef}
					id={panelId}
					role="group"
					aria-label={label}
					className={cn(
						'absolute top-full left-0 z-popover mt-2 flex w-[21.25rem] flex-col gap-1 rounded-lg border border-border-card bg-surface px-2.5 pt-3 pb-2.5 shadow-overlay',
						panelClassName,
					)}
					data-cy={FILTER_PILL.PANEL}>
					{hint && (
						<p className="m-0 px-1.5 text-[0.8125rem] text-text-muted">
							{hint}
						</p>
					)}
					{children}
					<div className="mt-1 flex items-center justify-between border-t border-border pt-0.5">
						<BaseButton
							type="button"
							modeType="text"
							className={CLEAR_BUTTON_CLASSES}
							aria-disabled={!hasPicks}
							onClick={() => hasPicks && onClear()}
							data-cy={FILTER_PILL.CLEAR}>
							{FILTER_PILL_CONFIG.CLEAR}
						</BaseButton>
						{hasPicks && (
							<span className="px-1.5 text-[0.8125rem] text-text-muted">
								{FILTER_PILL_CONFIG.SELECTED(count)}
							</span>
						)}
					</div>
				</div>
			)}
		</div>
	)
}

FilterPill.propTypes = {
	label: PropTypes.string.isRequired,
	count: PropTypes.number,
	onClear: PropTypes.func.isRequired,
	hint: PropTypes.string,
	panelClassName: PropTypes.string,
	className: PropTypes.string,
	'data-cy': PropTypes.string,
	children: PropTypes.node.isRequired,
}

export default FilterPill
