import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'

import { FILE_UPLOAD } from '@/constants/validation'
import { FILE_DROP, FILE_PREVIEW } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import ErrorMessage from '@/components/ui/error-message/ErrorMessage'
import FileDrop from '@/components/forms/file-uploader/file-drop/FileDrop'
import FilePreview from '@/components/forms/file-uploader/file-preview/FilePreview'
import useFileList from '@/components/forms/file-uploader/hooks/useFileList'

import { cn } from '@/utils/cn'
import { applyOrder } from '@/utils/tripPhotos'

import { fieldErrorClasses } from '@/components/ui/form/fieldClasses'

const { FILE_DROP_TEXT } = GLOBAL

const AddFile = ({
	id = 'file-input',
	onFilesUpdated,
	isInvalid = false,
	describedBy,
	order,
	maxFiles,
	cityOptions,
	cityIds = {},
	onCityChange,
}) => {
	const {
		files: addedFiles,
		errors,
		addFiles,
		removeFile,
		setAlt,
	} = useFileList(maxFiles)
	const files = order
		? applyOrder(addedFiles, order, ({ id: fileId }) => fileId)
		: addedFiles
	const errorId = `${id}-error`
	const listRef = useRef(null)
	const inputRef = useRef(null)
	const focusAfterRemove = useRef(null)

	const onFilesUpdatedRef = useRef(onFilesUpdated)
	useEffect(() => {
		onFilesUpdatedRef.current = onFilesUpdated
	}, [onFilesUpdated])

	const isFirstRender = useRef(true)
	useEffect(() => {
		if (isFirstRender.current) {
			isFirstRender.current = false
			return
		}
		onFilesUpdatedRef.current?.(addedFiles)
	}, [addedFiles])

	// The pressed button goes with its row, so focus moves to the next row's, or the uploader when none is left
	useEffect(() => {
		const index = focusAfterRemove.current
		if (index === null) return
		focusAfterRemove.current = null

		const rows = listRef.current?.children ?? []
		const row = rows[Math.min(index, rows.length - 1)]
		const target = row?.querySelector(
			`[data-cy="${FILE_PREVIEW.REMOVE_BUTTON}"]`,
		)
		;(target ?? inputRef.current)?.focus()
	}, [addedFiles])

	const handleRemove = (file) => {
		focusAfterRemove.current = files.findIndex(
			({ id: fileId }) => fileId === file.id,
		)
		removeFile(file)
	}

	const handleAltChange = (file, alt) => setAlt(file.id, alt)

	const handleInputChange = (event) => {
		addFiles(event.target.files)
		// Reset so choosing the same file again still fires change
		event.target.value = ''
	}

	return (
		<div className="mx-auto flex flex-col gap-4 text-center">
			{errors.length > 0 && (
				<div
					id={errorId}
					role="alert"
					className="flex flex-col gap-1 text-left"
					data-cy={FILE_DROP.ERRORS}>
					{errors.map((error) => (
						<ErrorMessage
							key={error}
							// One alert for the list, so each message is not announced twice
							role={undefined}
							className={cn(fieldErrorClasses, 'm-0')}
							hasIcon>
							{error}
						</ErrorMessage>
					))}
				</div>
			)}
			<FileDrop
				onFilesDropped={addFiles}
				className={cn(
					isInvalid &&
						'border-2 border-danger-text bg-danger-surface',
				)}>
				{({ isActive }) => (
					<>
						<label
							htmlFor={id}
							className="relative mb-2 block cursor-pointer p-12 font-semibold focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-focus [&>span]:block">
							{isActive ? (
								<>
									<span>{FILE_DROP_TEXT.ACTIVE}</span>
									<span>{FILE_DROP_TEXT.ACTIVE_HINT}</span>
								</>
							) : (
								<>
									<span>{FILE_DROP_TEXT.IDLE}</span>
									<span>
										{FILE_DROP_TEXT.IDLE_HINT_PREFIX}{' '}
										<span className="text-accent-text underline underline-offset-4">
											{FILE_DROP_TEXT.IDLE_HINT_ACTION}
										</span>
									</span>
								</>
							)}
							<input
								ref={inputRef}
								id={id}
								type="file"
								multiple
								accept={FILE_UPLOAD.ACCEPTED_TYPES.join(',')}
								className="sr-only"
								aria-invalid={isInvalid || errors.length > 0}
								aria-describedby={
									[describedBy, errors.length > 0 && errorId]
										.filter(Boolean)
										.join(' ') || undefined
								}
								onChange={handleInputChange}
								data-cy={FILE_DROP.INPUT}
							/>
						</label>
						{files.length > 0 && (
							<ul
								ref={listRef}
								className="m-2.5 flex list-none flex-col gap-2.5 p-0"
								aria-label={GLOBAL.FILE_LIST_LABEL}
								data-cy={FILE_DROP.LIST}>
								{files.map((file, index) => (
									<FilePreview
										key={file.id}
										file={file}
										onRemove={handleRemove}
										onAltChange={handleAltChange}
										cityOptions={cityOptions}
										cityId={cityIds[file.id]}
										onCityChange={(item, value) =>
											onCityChange(item.id, value)
										}
										showAltHelp={index === 0}
									/>
								))}
							</ul>
						)}
					</>
				)}
			</FileDrop>
		</div>
	)
}

AddFile.propTypes = {
	id: PropTypes.string,
	onFilesUpdated: PropTypes.func,
	isInvalid: PropTypes.bool,
	describedBy: PropTypes.string,
	order: PropTypes.arrayOf(PropTypes.string),
	maxFiles: PropTypes.number,
	cityOptions: PropTypes.array,
	// A city id per file id
	cityIds: PropTypes.objectOf(PropTypes.string),
	onCityChange: PropTypes.func,
}

export default AddFile
