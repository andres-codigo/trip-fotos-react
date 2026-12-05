import { useCallback, useEffect, useRef, useState } from 'react'

import {
	FILE_UPLOAD,
	TRIP_LIMITS,
	VALIDATION_MESSAGES,
} from '@/constants/validation'

const MAX_SIZE_BYTES = FILE_UPLOAD.MAX_SIZE_MEGABYTES * 1024 * 1024

const getFileId = (file) =>
	`${file.name}-${file.size}-${file.lastModified}-${file.type}`

const validateFile = (file) => {
	if (!FILE_UPLOAD.ACCEPTED_TYPES.includes(file.type)) {
		return VALIDATION_MESSAGES.FILE_TYPE_INVALID(file.name)
	}
	if (file.size > MAX_SIZE_BYTES) {
		return VALIDATION_MESSAGES.FILE_TOO_LARGE(
			file.name,
			FILE_UPLOAD.MAX_SIZE_MEGABYTES,
		)
	}
	return null
}

// maxFiles is the room left on the trip, so saved photos count towards the limit too
const useFileList = (maxFiles = TRIP_LIMITS.MAX_PHOTOS) => {
	const [files, setFiles] = useState([])
	const [errors, setErrors] = useState([])
	const maxFilesRef = useRef(maxFiles)

	useEffect(() => {
		maxFilesRef.current = maxFiles
	}, [maxFiles])

	// Ref keeps actions stable and keeps object-URL side effects out of state updaters
	const filesRef = useRef(files)

	useEffect(() => {
		filesRef.current = files
	}, [files])

	useEffect(
		() => () => {
			filesRef.current.forEach(({ url }) => URL.revokeObjectURL(url))
		},
		[],
	)

	const addFiles = useCallback((newFiles) => {
		const nextErrors = []
		const seen = new Set(filesRef.current.map(({ id }) => id))
		const additions = []
		const room = maxFilesRef.current - filesRef.current.length
		let overLimit = 0

		;[...(newFiles ?? [])].forEach((file) => {
			const error = validateFile(file)
			if (error) {
				nextErrors.push(error)
				return
			}
			const id = getFileId(file)
			if (seen.has(id)) return
			if (additions.length >= room) {
				overLimit += 1
				return
			}
			seen.add(id)
			additions.push({
				id,
				file,
				name: file.name,
				size: file.size,
				type: file.type,
				url: URL.createObjectURL(file),
				alt: '',
			})
		})

		if (overLimit > 0) {
			nextErrors.push(
				VALIDATION_MESSAGES.PHOTOS_NOT_ADDED(
					TRIP_LIMITS.MAX_PHOTOS,
					overLimit,
				),
			)
		}
		setErrors(nextErrors)
		if (additions.length) {
			const next = [...filesRef.current, ...additions]
			filesRef.current = next
			setFiles(next)
		}
	}, [])

	const removeFile = useCallback((fileToRemove) => {
		const target = filesRef.current.find(({ id }) => id === fileToRemove.id)
		if (!target) return
		URL.revokeObjectURL(target.url)
		const next = filesRef.current.filter(({ id }) => id !== target.id)
		filesRef.current = next
		setFiles(next)
	}, [])

	const setAlt = useCallback((fileId, alt) => {
		const next = filesRef.current.map((entry) =>
			entry.id === fileId ? { ...entry, alt } : entry,
		)
		filesRef.current = next
		setFiles(next)
	}, [])

	const clearFiles = useCallback(() => {
		filesRef.current.forEach(({ url }) => URL.revokeObjectURL(url))
		filesRef.current = []
		setFiles([])
		setErrors([])
	}, [])

	return { files, errors, addFiles, removeFile, setAlt, clearFiles }
}

export default useFileList
