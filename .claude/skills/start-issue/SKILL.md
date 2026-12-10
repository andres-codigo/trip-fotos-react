---
name: start-issue
description: Start a GitHub issue end to end (Triage → Backlog → Ready → In progress, branch, draft PR). Use on "start #N", or after creating an issue for work in hand, before changing any file.
argument-hint: '<issue number>'
---

# Start issue

Before the script, check the session model is Opus (design and build run on it). If it is not, tell the user in one line and name `/model`, then go on once they have answered; the script itself never needs Opus. A skill cannot switch the model, and the session's model is what the trailer names.

Run `node scripts/start-issue.mjs $ARGUMENTS --model "<your model name>"`, yourself and without asking, naming the model as your commit attribution does (e.g. `--model "Claude Opus 5.5"`) so the first commit carries the right Co-Authored-By trailer. It reads the Status, stops on blockers, sets Kind and Workstream, adds the labels in order, branches, makes the empty commit, pushes, opens the draft PR and prints one summary line. Recovery and the manual steps are in [Starting an issue](../../../docs/ci-cd.md#starting-an-issue).

- Exit 2 means a choice is needed: the script lists the options. Pick the closest Workstream, Kind and area label and re-run with `--workstream`, `--kind` and `--label`; never ask, and report what you chose.
- Exit 3 means another issue in the workstream is already `ready`: ask which goes first.
- Exit 4 means an open `#N` follows "before" on the `Do after` line. Read the line: if that issue is what this one unblocks, re-run with `--ignore N`; if it is a real blocker, stop and report it.
- Any other stop (Done, In review or In progress, or an open blocker, or a label Issue Intake refused) is reported as is.

Once the script has printed its summary line, read the issue. If it removes, renames or replaces anything, run the search in [Remove what a change leaves unused](../../../.github/copilot-instructions.md) for the old names and add any reference the issue's Scope misses, with a Done-when line that searching for them finds nothing ([Writing an issue](../../../docs/ci-cd.md#writing-an-issue)). If the work creates a new component, page, hook or Redux slice, scaffold it with the matching agent (`create-component`, `create-page`, `create-hook`, `create-redux-slice`), not by hand, then implement on top of the scaffold.

An epic itself is never started with the script, as it would open a branch and draft PR: add `in-progress` to the epic (see [Starting an issue](../../../docs/ci-cd.md#starting-an-issue)), then run this skill on its children one at a time, in the order of the epic body, without asking about or announcing the order.

When the issue is the last child of an epic, finishing it ends with [Closing an epic](../../../docs/ci-cd.md#closing-an-epic).

On an issue that spans several commits, each time a slice is committed with its tests passing and no background run going, tell the user in one line it is a good point to start a new session, with the line to paste ("continue N") and anything they must run first.

When the implementation is done, run `/verify` (never the gates by hand: a `PreToolUse` hook blocks `git commit` without a recorded pass), commit, then run `/finish-pr` straight after.
