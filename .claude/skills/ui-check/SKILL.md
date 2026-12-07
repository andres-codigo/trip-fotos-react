---
name: ui-check
description: Check a UI-affecting change (styling, layout, spacing, markup) in a real browser with full-page screenshots compared with main, logged-in pages and states included. Use before marking a UI change ready, or when someone reports a visual problem.
argument-hint: '[pages or components affected]'
---

# UI check

Follow [ui-check.instructions.md](../../../.github/instructions/ui-check.instructions.md) for `$ARGUMENTS` (or the pages the diff can affect), yourself and without asking. It is the single source of truth, shared with Copilot, including the dev container commands and the status line; do not restate it here. Run it in the main session, so the screenshots are looked at, not summarised by a subagent.

Run it before `/verify`, which refuses a UI change until this records `pass`: build, targeted tests, `/ui-check` and fixes (each with a test), `/verify` once, commit.
