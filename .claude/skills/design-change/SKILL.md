---
name: design-change
description: Guide a UI design change from brief to build (for new UI, 2–3 options with every state in their own choices artifact, the chosen one drawn into the design system, then the issue, branch, build and /ui-check). Use when asked to redesign, restyle or propose a layout for a page or component, or when work starts from a Claude Design session.
argument-hint: '[page or component]'
---

# Design change

Design first, build second. The design system artifact (https://claude.ai/artifact/AjzwYiSyS7wJZqgKPRBhdC) is the single source of truth: it only ever shows decided designs, never options. The work does not land on `main` directly (see `CLAUDE.md`).

## Brief

Before designing, make sure you have all five. Ask for any that is missing:

1. The problem, not just the fix.
2. Who uses it, and on what device.
3. What must not change: the dark-only theme, the moss accent, existing patterns, British English copy.
4. One to three references, each with a reason. Screenshots show how something looks; a URL gives only text and markup. For the app itself, capture the "before" with `/ui-check` at 390, 768 and 1280px.
5. The size of the change: a one-component tweak or a redesign.

## Does it need a choices artifact?

Decide this first, as a senior product designer would: drawn options are worth their cost only when the user has to see a choice to make it.

- **Choices artifact:** new UI, meaning an element, control, pattern, layout or state the design system does not have yet, with two or more genuinely different viable directions (e.g. a typo hint under email fields, reorder controls on photo tiles).
- **No choices artifact:** a change that reuses what is drawn. That covers applying existing tokens or patterns somewhere else, narrowing or widening a usage rule (which pages use `display`), removing a visual (no ring on script-focused headings), copy, token values and bugs where the code drifted from the design. Give the options in conversation as a short recommendation with 2–3 bullets, with the design system link and section, then write the decision straight into the design system.
- **One viable answer:** when new UI has only one sensible direction (a standard pattern used elsewhere in the app), say so and, once the user agrees, draw it straight into the design system. Never invent straw-man options to fill a page.

## Options

- Draw the options in their own choices artifact, never in the design system: one page per decision, named for it (e.g. "Reduced Motion Spinner Choices 834"), with what is wrong today, each option with its states and For and Against, a recommendation, and a "To decide" block ending in a Decision line. The #650 (city filter) [choices](https://claude.ai/artifact/E5BnwdmwuqyPj2rZ2ZRv2m) is the model. Discuss the options with the user, with both links, before drawing.
- Offer 2–3 options with a recommendation. Check each against the tokens in [styles.instructions.md](../../../.github/instructions/styles.instructions.md) and the artifact's accessibility rules: 4.5:1 text contrast, 44px touch targets, visible focus, no colour-only states.
- Draw every state: empty, loading, error, one item, many items, long text, keyboard focus, mobile.
- Draw dark only (the app has one theme), at the design system's frames: 375, 768 and 1280px. The breakpoints (640, 768/769, 1024) are where layouts change, not draw widths: add a frame at one only where that page's layout changes there.
- Reuse existing tokens and patterns, and flag anything new.
- Sample people get invented names (e.g. Amara Okafor, Jonas Weber). Before publishing, grep the artifact for the repo owner's name and initials, since the design system's sample signed-in traveller is copied into new pages.
- Update the design system for this change only, never all pending changes at once. A section whose final look this change settles carries an "Agreed #N" chip. One a later issue still changes carries "Due #N". When an issue lands, flip its Due tags to Agreed and mark its row Done.
- Issue numbers belong only in the chips, the component guidelines and the Review Status artifact, never in the design system's README.
- Each issue's row lives in the [Trip Fotos Review Status](https://claude.ai/artifact/L5LxdCTJYAoWeoQXhnsyfu) artifact, not in the design system. Change the chips and the row together, every time, then run the review check before reporting the change done. `/finish-pr` flips them when the issue merges. The check:
    - Read every `project/components/*/preview.html` of the design system and the Review Status page.
    - The issue numbers on `Due #N` chips must match the rows marked Due exactly, and every `Agreed #N` chip needs a row marked Done.
    - Every Due row's issue is still open: `gh issue view <N> --json state`. A closed one gets its chips flipped to Agreed and its row marked Done.
    - On any mismatch, fix whichever side is wrong before going on, and name the fix in your reply.

## Build

Once the user picks an option:

1. Record the decision in the choices artifact (its Decision line, and the chosen option marked). Then draw only the chosen design into the design system before the build, tagged "Due #N", with a Due row in the Review Status artifact that links the choices artifact, then run the review check; the tags turn Agreed and the row Done when the issue lands.
2. Create the issue linking the choices artifact and the design system version (or, when the work is already an issue, add both links to it), then run `/start-issue` (a `feature/` or `enhancement/` branch). When the option replaces a component or variant, the issue lists what the old one leaves unused (its tests, `data-cy` selectors, constants, mock data and docs) and removes it ([Writing an issue](../../../docs/ci-cd.md#writing-an-issue)).
3. Build the change. A layout change to a shared component gets a size or position component test first ([testing.instructions.md](../../../.github/instructions/testing.instructions.md#visual-check-for-ui-changes)).
4. Run `/ui-check` and fix what it finds, then `/verify`, commit and `/finish-pr`.
