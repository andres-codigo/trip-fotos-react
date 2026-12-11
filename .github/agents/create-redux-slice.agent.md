---
name: create-redux-slice
description: Use when creating a new Redux slice. Automates slice structure, reducer and thunk generation with proper error handling, test file setup, and store configuration updates.
---

# Redux Slice Scaffolding Workflow

Use this agent when you need to create a new Redux slice with reducers, async logic, and corresponding tests.

## Workflow Steps

1. **Slice Details**
    - Get the slice name (e.g., `travellers`, `messages`)
    - Determine what state this slice will manage (e.g., list of items, loading status, error state)
    - Identify async operations (fetching data, creating items, updating items)

2. **Async Pattern**
    - Thunks (`createAsyncThunk`) are the only pattern; there is no RTK Query in this app
    - Realtime Database calls use `databaseRequest` inside the thunk, Auth and Storage calls use the Firebase SDK
    - Follow `.github/instructions/store.instructions.md` → Data Fetching Strategy

3. **Slice File Creation** (`src/store/slices/{sliceName}Slice.js`)
    - Create the slice using `createSlice` from Redux Toolkit
    - Define the initial state (items, `status`, `error`)
    - Generate reducer functions for state updates
    - Export selectors (`select{Thing}`) from the slice file; components and thunks read state through them, not `localStorage`

4. **Async Logic Implementation**
    - Create thunks using `createAsyncThunk`, reading `token`/`userId` via the authentication selectors
    - Call the Realtime Database through `databaseRequest` (`src/store/databaseRequest.js`), never a raw `fetch`; copy the `loadConversations` shape in `messagesSlice.js`
    - Take every path, and every root-update key, from `DATABASE_PATHS` (`@/constants/api`), adding a new one to `src/constants/api/databasePaths.js` first with no leading slash; ESLint refuses a typed path and `databaseRequest` throws on a leading slash
    - `databaseRequest` throws `ERROR_MESSAGES.REQUEST_ERROR` on `!response.ok`; reject with `rejectWithValue(handleApiError(error, ...))`
    - Do NOT perform granular status code checks (e.g., 404, 500) unless specific UI behaviour depends on them
    - Add extra reducers for pending, fulfilled, and rejected states
    - If the slice holds private data, clear it on `logout.fulfilled` and `logout.rejected` and keep it out of redux-persist

5. **Constants**
    - Use centralised constants from `src/constants` for:
        - API endpoints (`API_DATABASE`)
        - Database paths (`DATABASE_PATHS`)
        - Paths (`PATHS`)
        - Error messages (`API_ERROR_MESSAGE` technical, `ERROR_MESSAGES` user-facing)
    - Do not hardcode strings
    - A user-facing message says what failed and what to do next, has no ids or codes, and ends in a full stop
    - A new database field or write limit also updates `firebase/database.rules.json` (and `firebase/storage.rules` for Storage); deploy with `npm run firebase:rules`
    - A new external origin goes in the CSP `connect-src` in `vercel.json`

6. **Export Actions & Reducer**
    - Export auto-generated actions from the slice (e.g., `actions.setTravellers`)
    - Export the default reducer
    - Export thunks and selectors for use in components

7. **Test File Setup** (`src/store/slices/{sliceName}Slice.test.js`)
    - Create a Vitest test file
    - Import the reducer, actions, and async logic
    - Write test cases for:
        - Initial state shape
        - Reducers the thunk tests do not already reach (no bare setter or selector tests)
        - Thunk success and error paths
        - Error message handling, as one `it.each` table of error codes
    - Mock `fetch` responses with the shared `okJson` and `failing` helpers (`@/testUtils/fetchResponses`)
    - Use `src/testUtils` and `src/constants/test` for mocks and test data
    - Follow [testing.instructions.md](../instructions/testing.instructions.md), including its "Strings in tests" sorting

8. **Store Configuration Update** (`src/store/store.js`)
    - Add the new slice's reducer to the store's `combineReducers` or rootReducer
    - If the slice should be persisted, update the `redux-persist` configuration
    - A thunk argument that is not serialisable (e.g. `files`) is added to `ignoredActionPaths` in the serialisable check, not disabled
    - The session is mirrored to `localStorage`: read it through the authentication selectors, never `localStorage.getItem` (see `store.instructions.md`)
    - There is no store index; components import from the slice file directly

9. **Output**
    - Summarise the created slice structure
    - Link to `.github/instructions/store.instructions.md` for ongoing conventions
    - Provide next steps: use the thunks in components, write integration tests, and verify persistence

## Notes

- Update the README Folder Structure tree for a new `src/` folder, and Features for a user-facing feature

- Thunks are the only async pattern; do not introduce `createApi`
- Error handling comes from `databaseRequest` (generic `REQUEST_ERROR`) plus `handleApiError`; do not re-check `response.ok`
- Slice tests must be created immediately when the slice is created
- Persist configuration must be updated if the slice's state should survive page reloads
- All generated files must end with a trailing newline at EOF to satisfy linting rules
- Linting and formatting must be checked for every generated or edited file; keep them ESLint-clean and Prettier-formatted before handoff.
- When the new slice replaces an old one, remove the old slice with its tests, action types, selectors, constants, persist entries and mock data, after `git grep` shows nothing else uses them
