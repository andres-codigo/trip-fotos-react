import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

import FilterSkeleton from '@/components/travellers/filter-skeleton/FilterSkeleton'
import { FILTER_SKELETON } from '@/constants/test'

describe('FilterSkeleton', () => {
	it('renders a root hidden from assistive technology', () => {
		render(<FilterSkeleton />)
		expect(screen.getByTestId(FILTER_SKELETON.ROOT)).toHaveAttribute(
			'aria-hidden',
			'true',
		)
	})

	it.each([
		[false, true],
		[true, false],
	])('isPublic %s: tag pill shapes shown %s', (isPublic, shown) => {
		render(<FilterSkeleton isPublic={isPublic} />)
		expect(screen.queryByTestId(FILTER_SKELETON.TAGS) !== null).toBe(shown)
	})
})
