import { SpeedInsights } from '@vercel/speed-insights/react'
import { Analytics } from '@vercel/analytics/react'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import store from '@/store/store'
import { startAppCheck } from '@/services/firebase/firebase'
import reloadOnStalePage from '@/utils/reloadOnStalePage'

import App from '@/app/App.jsx'

import '@/styles/tailwind.css'

// From the first page, so reCAPTCHA scores the whole visit and the first database request already has a token
startAppCheck()

// A tab left open across a deploy asks for page files the new build no longer serves
window.addEventListener('vite:preloadError', (event) =>
	reloadOnStalePage(event),
)

createRoot(document.getElementById('app')).render(
	<StrictMode>
		<Provider store={store}>
			<App />
			<Analytics />
			<SpeedInsights />
		</Provider>
	</StrictMode>,
)
