---
name: testing-guidance
description: Use when writing or modifying tests. Covers Vitest and Cypress patterns, test data sources, helper usage, and anti-flakiness practices.
applyTo: '{**/__tests__/**/*,cypress/e2e/**/*.cy.js}'
---

# Testing Guidance

## Test Organisation

- **Vitest tests**: `*.test.jsx` for components and pages, `*.test.js` for hooks, utils and store slices, colocated in `__tests__` folders (slice tests sit beside the slice). A `.test.js` file other than a hook's `use*.test.js` runs in Node, not jsdom (the `node` project in `vite.config.js`), so it has no `document` or `window`.
- **Cypress component tests**: `*.cy.jsx` colocated in component/page `__tests__` folders.
- **Cypress E2E tests**: `cypress/e2e/{pages,app,components}/[Name].cy.js` with no further suffix: the folder says what it covers (`pages` per route, `app` for app-wide flows, `components` for shared components). Adding, removing or renaming one means recording its CI time in `SPEC_SECONDS` in [`scripts/e2e-groups.mjs`](../../scripts/e2e-groups.mjs), which splits the specs across the parallel CI jobs; its test fails until you do. Name its areas in `E2E_SPECS` in [`cypress/impact.js`](../../cypress/impact.js) too, which picks the specs a PR runs; its test also fails until you do.

### Which layer owns a check

Each check is written once, in the layer that owns it. Before adding a test, look for the same check in the other layers.

- **Vitest** owns logic, state and branches, the text and ARIA a user relies on, focus moves and timers.
- **Component tests** own what needs a real browser: layout, size and position, computed styles, hover and keyboard-focus styles, scrolling, real file selection and drag-drop, and `cy.checkA11y()`. They do not repeat Vitest's rendering, prop or callback checks.
- **Dialogs, menus and popovers** are Radix (`BaseDialog`, `BaseSheet`, `ImageGallery`), not native `<dialog>`, so Escape and outside click are JavaScript. Vitest owns Escape, outside click, focus moving in and out, and the focus trap. Component tests own the overlay covering the viewport, panel position and size per width, scroll lock, the end state of the open animation, and `checkA11y` on the open dialog.
- **One integration component test** may run the real store or hooks with the network intercepted, where Vitest mocks that path. Name it as the integration check (`AuthAction.cy.jsx` and `TravellerRegistrationForm.cy.jsx` each keep one); everything else it would repeat stays in Vitest.
- **A component gets a `.cy.jsx` only when a real browser shows something about it**: layout, a computed style, a hover or focus style, scrolling, a real file input, or `checkA11y` for a form or `ui` component. Otherwise it gets none.
- **Responsive checks test the breakpoint edges** (for example 639/640 and 1023/1024), not every width.
- **E2E** owns user flows across routes, Firebase and the persisted store.
- No layer tests class names for their own sake, `data-cy` values alone, the props a child receives, which wrapper component is used, or code written inside the test itself. A page's `<main>` structure (skip-link target, class, `data-cy`) is one test, not one per attribute.

## Test Data & Utilities

Use existing project paths for shared testing assets:

- **Test constants and mock data**: `src/constants/test` (`mock-data/` for data, `selectors/` for `getByDataCy` selectors). A colocated `*TestData.js` is acceptable only for data used by that one test folder.
- **Strings in tests**: before handing off, read every string literal in the test file, not only the lines you wrote, and sort each one:
    - **Copy the app shows** (labels, help text, placeholders, error and status messages): import the constant the component renders, so a wording change is one edit and no test breaks over copy.
    - **Viewport sizes**: `VIEWPORTS` from `@/constants/config`, adding a size there when a test needs a new one; a breakpoint edge comes from `GLOBAL.BREAKPOINT` (the breakpoint and one pixel below it), and a position worked out from the viewport (its centre) is derived from the constant, never typed.
    - **Inputs used by more than one test** (city fixtures, names, ids, URLs): take them from `src/constants/test/mock-data` when another test file needs them too, and from one constant at the top of the file when only that file does; keep the same kind of data from one source. A file that takes Prague from mock data while typing Tokyo inline is the slip this rule exists for.
    - **Database paths** (a mocked request's path, a root-update key, a Cypress intercept glob, an emulator read or write): from `DATABASE_PATHS`, as `` `**/${DATABASE_PATHS.CONVERSATION_MESSAGES('*')}.json*` `` for a glob. A whole URL a test expects (`` `/travellers/${id}.json?auth=…` ``) is the result of a transform, so it stays literal. A name that only matches a collection (an `.as('travellers')` alias, a shot name, an impact area) is not a path.
    - **Sample labels in generic `ui` tests** ("Road trip" for `ChoiceChip`): an input the test passes in and reads back, so one constant at the top of the file when typed more than once, never an app copy constant, as a `ui` component knows nothing of the app.
    - **Deliberately invalid inputs** (a bad email, a too-short password): a literal beside the test, or mock data when another test file uses it too.
    - **Data field keys** (`firstName`, `cities`, `tags`): literal, as in the mock data. They are the record's shape, and a constant per key would only turn fixtures into computed keys.
    - **The expected result of a transform** (`formatCity` giving `'Paris, France'`, a counter reading `'1 of 3'`): leave it a literal. A constant built the way the code builds it would pass with the code broken. Take the input from mock data where it can.
- **Naming test ids and selector keys**: name each key after what it labels and keep it in step with the config key for the same thing (`CONTACT_TRAVELLER.BACK_TO_MESSAGES` for the link whose text is `CONTACT_TRAVELLER_CONFIG.BACK_TO_MESSAGES`, not `BACK_LINK`). Follow the existing group shape: the outer element is `ROOT`, and the test-id key and the selector key match. Check new keys against their siblings before handing off, so no rename is needed later.
- **Cypress helper utilities**: `cypress/support/utils`
- **Cypress provider mounts**: a component test that needs the store or a router mounts with `cy.mountWithProviders(ui, store, { initialEntries })` (`cypress/support/commands-support-files/mountWithProviders.jsx`, a data router as the app uses, so `useBlocker` works), passing `initialEntries` for a route page and wrapping it in `<Routes>` when it reads params; never a hand-built `Provider` + `MemoryRouter`. A component that only needs a router mounts in a plain `MemoryRouter`.
- **General test helpers**: `src/testUtils` (`vitest/` polyfills, setup; `cypress/` `selectors.js`). Put a helper used by more than one test folder here rather than beside a single test; `vitest/mockReactRedux.js` is the shared `react-redux` mock (real `Provider`, `useSelector` and `useDispatch` as spies), used as `vi.mock('react-redux', async () => (await import('@/testUtils/vitest/mockReactRedux')).createReactReduxMock())` rather than hand-mocking it per test. A test that needs a real store builds it with `configureTestStore` (`@/testUtils/configureTestStore`), `configureStore` with the app's middleware options (`src/store/middleware.js`, both development checks warning only past 128ms), never `configureStore` itself: ESLint enforces it, so a busy run does not fail on a timing warning the app's store would not log.

Do not introduce `cypress/support/constants` unless explicitly adopted in a future refactor.

## Vitest Rules

- Test behaviour and outcomes, not implementation details.
- Use `src/testUtils` to reduce repeated setup.
- Validate success, loading, and error states for async logic.
- Keep mocks deterministic and local to each test scope when possible.
- A test fails on any unexpected `console.error` or `console.warn` (`src/testUtils/vitest/failOnConsole.js`, and `cypress/support/utils/failOnConsole.js`, used by both the component and E2E support files), so React warnings such as an unknown DOM prop or an update outside `act()` are fixed, not ignored. A test that expects a message spies on `console` itself. Add a pattern to `ALLOWED_MESSAGES` (Vitest) or `ALLOWED_CONSOLE_MESSAGES` (Cypress component and E2E) only for noise we cannot fix, with a one-line reason.
- A mocked child component must not spread props meant for the real one onto a DOM element (map `ariaLabel` to `aria-label`, drop `isLink`, `to` and the like).
- No class-name, `data-cy`-only, child-prop or wrapper checks: the component test proves the styles, and a check that only finds an element proves nothing on its own.
- Find by `data-cy` with `screen.getByTestId` (`testIdAttribute` is `data-cy`), with the id from `src/constants/test`. No local `byDataCy` or `querySelector('[data-cy=…]')` helpers.
- Cases that differ only in input and expected output are one `it.each` table.
- A page test checks how the page wires its children (what it passes in and what happens next), not the child's own states, which the child's test owns.
- Reuse a file's own fill, submit and render helpers rather than inlining their steps.
- Every `vi.mock` path resolves to a real module.
- Slice tests that mock `fetch` build responses with `okJson(data)` and `failing(status)` from `@/testUtils/fetchResponses`, not inline `{ ok, json }` objects.
- Do not test library behaviour (clsx, module caching), constant values, or bare setters and selectors that the thunk tests already reach.

## Cypress Rules

- Select with `data-cy` through the `getByDataCy` constants in `src/constants/test/selectors`, or semantic roles; never an inline `[data-cy="…"]` string or a class selector. If a needed constant is missing, add it.
- Avoid arbitrary waits; rely on Cypress retry behaviour and explicit route aliases when needed.
- Keep E2E flows user-centred and scenario-driven.
- Reset or isolate state in `beforeEach` to prevent cross-test leakage.
- E2E tests that upload to Storage must delete their uploads afterwards.
- After logging in, wait for the stored session before reloading — the Auth SDK persists it asynchronously.
- Run `cy.checkA11y()` once per route in the E2E page specs (signed in where the spec signs in) and in component tests for forms and shared UI (`src/components/ui`, e.g. `BaseBadge`, `BaseImage`). It runs the WCAG 2.2 AA axe rules only.
- Fix axe violations rather than excluding them; if a rule must be disabled, pass `{ rules: { 'rule-id': { enabled: false } } }` for that call with a one-line reason.
- If an E2E spec fails in a full run, re-run it on its own before treating it as a regression; specs can flake under load.
- E2E does not assert an error or loading state it forces with an intercept when Vitest or a component test already covers it. Use an intercept to steer a flow, not to re-test a state.
- Each flow (sign-up, login, logout, contact) is written in one spec. Other specs reach their start state through the shared helpers in `cypress/support/utils/authHelpers` (`performLogin`, `signUp`, `verifyByLink`) rather than re-writing it.
- Shared chrome (the brand link and the header actions) is checked in `Navigation.cy.js` only.

## When to Run E2E Locally

CI runs the full E2E suite on every pull request, so a local run is for earlier feedback, not the safety net. It runs against the local Firebase emulators (`/verify e2e`), which need Java and add start-up time, so it stays opt-in. Run it before pushing when:

- An E2E spec or `cypress/support/` file is added or changed — otherwise its first run is in CI
- Routing, route guards or redirects change (`src/app/`, `src/pages/`, `PATHS`)
- Store logic or persisted state changes (`src/store/`) — Vitest and component tests build their own store without redux-persist, so only E2E sees rehydration
- Firebase services or API constants change

`/verify` runs E2E by itself for these paths (and notes why). For other changes, leave E2E to CI, or pass `e2e` to force it. It runs the specs `cypress/impact.js` maps to the changed pages first and stops on their first failure, then the rest; the whole suite still has to pass before commit. In CI a PR runs only the specs `cypress/impact.js` maps its change to (every spec for shared files) and `main` runs them all after each merge ([details](../../docs/ci-cd.md#2-cypress-e2e-tests)), so give a new area or spec its entry there. The runner stops within a second when the emulator log shows a crash (`Unexpected rules runtime error`, an exited emulator), rather than letting later calls hang. Wait on a save, send, register or delete with `cy.waitForSuccess(atPath(path))` or `shows(selector)` (`cypress/support/utils/waitForSuccess.js`), which fails as soon as an error dialog shows. To run one spec, start `npm run emulators` and `npm run emulators:seed` in another terminal, then run `E2E_EMULATORS=true node .claude/skills/verify/run-e2e.mjs --spec <path>`. The runner uses its own port, 5190 (`E2E_PORT` overrides it), never the dev server's 3000. It builds the app and serves the build with `vite preview`, so an app change shows only on the next run. In live mode it reuses a server already on that port, so a Vite error overlay left from an earlier compile failure there will fail every spec; restart that server first.

## Visual Check For UI Changes

A change to the layout of a shared component or form section (flex or grid wrappers, column counts, widths, overlays inside tiles) gets a component test of the size or position first, failing on the broken layout: it finds the regression in seconds where a capture takes minutes. It does not replace the screenshot check in [ui-check.instructions.md](ui-check.instructions.md), and every fix that check finds gets a test here in the same change.

## Required Updates

Whenever components, pages, or store logic are modified, update the related tests in the same change.

- Cover every new behaviour path, not only the headline one: for each changed path, name the test that fails without it.
- Before deleting a test as a duplicate, name the test that still covers it (in the PR). If that test mocks the path, keep the check or move it into a test that runs the real path first, in the same change.
- When behaviour is replaced or removed, rewrite or delete the tests that covered it, so none keeps passing against behaviour that is gone. Grep tests, Cypress specs and docs for the old behaviour.
- Delete the test assets that removal leaves unused in the same change: mock data no test imports, Cypress helpers and commands no spec calls, and selector constants and `data-cy` hooks no spec or component uses.
- Add a `data-cy` hook, or a test constant key, only with the test that selects it, in the same change. One no test selects is unused code from the start.

## Run Commands

- Vitest: `npm run vitest:run` or `npm run vitest:watch`
- Cypress E2E: `npm run cy:run:e2e`
- Cypress auto-targeting: `npm run cy:run:auto {path/to/test-file}`

## Linting And Formatting

- Before handing off test-related changes, ensure every edited or newly created test file is ESLint-clean and Prettier-formatted.
