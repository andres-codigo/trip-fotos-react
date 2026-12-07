import { Provider } from 'react-redux'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'

// A data router, as the app uses, so useBlocker works; a ui with its own <Routes> renders them as descendant routes
export function mountWithProviders(ui, store, { initialEntries = ['/'] } = {}) {
	const router = createMemoryRouter([{ path: '*', element: ui }], {
		initialEntries,
	})

	return (
		<Provider store={store}>
			<RouterProvider router={router} />
		</Provider>
	)
}
