import { Suspense } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import lazyPage from '@/utils/lazyPage'

const Page = () => <p>Loaded page</p>

const renderLazy = (load) => {
	const LazyPage = lazyPage(load)
	return render(
		<Suspense fallback={<p>Loading</p>}>
			<LazyPage />
		</Suspense>,
	)
}

describe('lazyPage', () => {
	it('renders the page once its file has loaded', async () => {
		renderLazy(() => Promise.resolve({ default: Page }))

		expect(await screen.findByText('Loaded page')).toBeInTheDocument()
	})

	it('stays on the fallback, without an error, while a stale page file reloads', async () => {
		renderLazy(() => Promise.resolve(undefined))

		await new Promise((resolve) => setTimeout(resolve, 20))
		expect(screen.getByText('Loading')).toBeInTheDocument()
	})
})
