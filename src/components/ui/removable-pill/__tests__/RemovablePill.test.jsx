import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

import { MOCK_CITY_OPTIONS } from '@/constants/test'
import { GLOBAL } from '@/constants/ui'

import RemovablePill from '@/components/ui/removable-pill/RemovablePill'

const NAME = MOCK_CITY_OPTIONS[0].label
const REMOVE_LABEL = GLOBAL.REMOVE_CITY_LABEL(NAME)

const renderPill = (props = {}) => {
	const onRemove = vi.fn()
	render(
		<ul>
			<RemovablePill
				name={NAME}
				removeLabel={REMOVE_LABEL}
				onRemove={onRemove}
				{...props}
			/>
		</ul>,
	)
	return { onRemove }
}

const removeButton = () => screen.getByRole('button', { name: REMOVE_LABEL })

describe('<RemovablePill />', () => {
	it('shows the name and calls onRemove from the named remove button', () => {
		const { onRemove } = renderPill()

		expect(screen.getByRole('listitem')).toHaveTextContent(NAME)
		fireEvent.click(removeButton())

		expect(onRemove).toHaveBeenCalledTimes(1)
	})

	it('disables the remove button', () => {
		renderPill({ disabled: true })

		expect(removeButton()).toBeDisabled()
	})
})
