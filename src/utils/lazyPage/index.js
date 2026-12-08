import { lazy } from 'react'

// React.lazy for a page file. Once reloadOnStalePage has started a reload, Vite resolves the failed import with nothing: stay suspended until the reload replaces the page, rather than flash the error screen
const lazyPage = (load) =>
	lazy(() => load().then((module) => module ?? new Promise(() => {})))

export default lazyPage
