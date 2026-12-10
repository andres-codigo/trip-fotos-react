// Viewport sizes for component, E2E and capture tests. A breakpoint edge comes from GLOBAL.BREAKPOINT instead
export const VIEWPORTS = {
	// The narrowest phone the layout supports, for wrapping and overflow checks
	NARROW_PHONE: {
		WIDTH: 320,
		HEIGHT: 640,
	},
	// An iPhone 12 to 14, the phone every test uses
	PHONE: {
		WIDTH: 390,
		HEIGHT: 844,
	},
	// The same phone held sideways, under the 480px height of the phone variant
	PHONE_LANDSCAPE: {
		WIDTH: 844,
		HEIGHT: 390,
	},
	// An iPhone Pro Max held sideways, the widest screen still in the phone layout
	LARGE_PHONE_LANDSCAPE: {
		WIDTH: 932,
		HEIGHT: 430,
	},
	// An iPhone SE held sideways, the shortest screen the lightbox has to fit
	SMALL_PHONE_LANDSCAPE: {
		WIDTH: 667,
		HEIGHT: 375,
	},
	// An iPad held upright, still in the mobile layout at 768px
	TABLET: {
		WIDTH: 768,
		HEIGHT: 1024,
	},
	// An iPad held sideways, the narrowest desktop layout at 1024px
	LAPTOP: {
		WIDTH: 1024,
		HEIGHT: 768,
	},
	DESKTOP: {
		WIDTH: 1280,
		HEIGHT: 800,
	},
}
