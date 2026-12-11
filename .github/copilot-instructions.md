# GitHub Copilot Instructions for trip-fotos-react

## Language & Tone

- **Spelling**: Use British English (`en-GB`) for all comments, documentation, and strings (e.g., `colour`, `behaviour`, `optimise`).
- **Commit Messages**: Follow `en-GB` spelling conventions.

## Quick Architecture Reference

- **Entry Point**: `src/app/App.jsx` handles routing, auth checks, and global layout.
- **Routing**: Lazy-loaded routes defined in `App.jsx`. Protected routes redirect to `PATHS.AUTHENTICATION`.
- **Services**: Firebase initialisation in `src/services/firebase`.

## Coding Conventions

- **Imports**: Use `@` alias for `src` (e.g., `import { ... } from '@/components/...'`) — never parent-relative (`../`) paths — and import constants from the subdirectory barrel (e.g., `'@/constants/ui'`). Enforced by ESLint (`config/eslint.config.mjs`); `src/constants/**` and `src/testUtils/cypress/**` are exempt because the Cypress E2E bundle loads them and cannot resolve `@/`.
- **Naming**:
    - Components: PascalCase (e.g., `UserAuthenticationForm.jsx`).
    - Hooks/Utils: camelCase (e.g., `useViewport.js`).
    - Constants: UPPER_SNAKE_CASE.
- **Type Safety**: Use `prop-types` for all component props.
- **Constants**: Strictly use centralised constants from `src/constants`. Do not hardcode strings for paths, API URLs, or error messages. Realtime Database paths come from `DATABASE_PATHS` (`src/constants/api/databasePaths.js`, no leading slash) everywhere: thunks, root-update keys, tests, Cypress specs, the capture script and `scripts/`; a new path is added there first. Details per area are in the store, testing, ui-check and CI instruction files.
- **Validation**: Use `src/utils/validation` for common checks (email, password).
- **Error Handling**: Use `src/utils/errorHandler` for API error extraction.
- **Data**: Server data goes through store thunks only (no RTK Query; database calls go through `databaseRequest`, never from components or hooks); session data is read through the authentication selectors, never `localStorage`.
- **One pattern per concern**: before adding a new way to do something (errors, loading, hooks, spacing, test selectors), find the existing one in the matching instruction file and use it. If the instruction file is wrong, fix it in the same change.
- **Remove what a change leaves unused**: when a change removes, renames or replaces something, search `src`, `cypress`, `scripts`, `config`, `.github` and `docs` for every reference to it, following aliases and destructures of the object it sits in (`const INBOX = VERIFY_EMAIL_INBOX_SELECTORS`, then `INBOX.ROOT`, which a search for the full name misses), and in the same change delete what has no users left: exports, constants and their keys, selectors and `data-cy` hooks, action types, persisted keys, test helpers, mock data and docs. A component's `className` prop stays even when no caller passes it ([components.instructions.md](instructions/components.instructions.md#styling)). Deleting a test counts too: an export, mock or test-data file it was the last user of goes with it. ESLint only sees unused names inside one file, and knip does not see constant keys, so run `npm run knip` and the search before `/verify` rather than leaving it to fail there.
- **Read the instruction file before editing**: before the first edit to a component, page, hook, slice, style, test or CI file, read its whole instruction file (listed under Domain-Specific Guidance), not a search of it. Asked whether a check was done, report what was checked and its result; change code only when something is actually wrong.
- **Read the whole message first**: before acting on a message, read all of it, every sentence and question, and list everything it asks; act only once that list is complete, and answer every part.
- **Finish what you check**: before calling a check, review or test pass complete, list everything the change can touch (every consumer, prop, mode, state and width) and cover each one. Report a gap only when it is impossible to close (live writes, unseedable data, a missing tool), with the reason; do the reachable ones instead of listing them.
- **Raise findings as they are found**: a finding (a bug, flake, gap or anything outside the asked scope met while working) is raised at once, as its own short message headed "Finding:", with a Problem line (what it is and where) and a Fix line (what would change, in which file, and its visible effect), then the choice to fix it in this change or file it for later. Never fold it silently into the work, and never first report it after the merge; `/finish-pr` lists every finding again in the merge question.
- **Linting and Formatting**: Ensure every edited or newly created file is ESLint-clean and Prettier-formatted before finishing work.

## Domain-Specific Guidance

For detailed guidance, refer to the following instruction files:

- **Components**: `.github/instructions/components.instructions.md` — Folder structure, reusability, testing, accessibility.
- **Pages**: `.github/instructions/pages.instructions.md` — Route-level composition, data loading orchestration, and page testing.
- **Redux Store**: `.github/instructions/store.instructions.md` — Slices, thunks, error handling, persistence, testing.
- **Styling**: `.github/instructions/styles.instructions.md` — Tailwind utilities, `cn()`, semantic tokens, layers and state variants.
- **Testing**: `.github/instructions/testing.instructions.md` — Vitest/Cypress standards, shared test data paths, and anti-flakiness practices.
- **UI check**: `.github/instructions/ui-check.instructions.md` — The screenshot check for UI-affecting changes.
- **CI and scripts**: `.github/instructions/ci.instructions.md` — Workflows, trigger paths, `pull_request_target`, script tests and data-script safety.
- **Constants**: `src/constants/README.md` — Barrel imports and where each kind of constant belongs.

## Workflow Automation

Use the following agents for common tasks:

- **Create Component**: Use the `create-component` agent to scaffold new components with folder structure and tests.
- **Create Page**: Use the `create-page` agent to scaffold new pages with route integration and tests.
- **Create Redux Slice**: Use the `create-redux-slice` agent to scaffold new Redux slices with thunks and tests.
- **Create Hook**: Use the `create-hook` agent to scaffold new custom hooks with tests.
