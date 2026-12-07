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

- Draw the options in their own choices artifact, never in the design system: one plain web page per decision, named "<Thing> Choices <N>" (e.g. "Reduced Motion Spinner Choices 834"). [Drag Reorder Choices 845](https://claude.ai/artifact/9gNDQMRz1eGUtfCT4e7vEU) is the model, in this order: a lede; What is wrong today, with Must hold; the options as cards with app frames for every state (375 first, then 768 and 1280), each with For and Against and the recommended one carrying a Recommended pill; a references table; What the build touches; and To decide, ending in a Decision line. Never a Design-type canvas, from any session (phone, claude.ai or Claude Design); another format only when the user asks for one. Discuss the options with the user, with both links, before drawing.
- On publishing a choices artifact, add a Choosing row for it to the Review Status artifact (below), dated that day.
- Offer 2–3 options with a recommendation. Check each against the tokens in [styles.instructions.md](../../../.github/instructions/styles.instructions.md) and the artifact's accessibility rules: 4.5:1 text contrast, 44px touch targets, visible focus, no colour-only states.
- Draw every state: empty, loading, error, one item, many items, long text, keyboard focus, mobile.
- Draw dark only (the app has one theme), at the design system's frames: 375, 768 and 1280px. The breakpoints (640, 768/769, 1024) are where layouts change, not draw widths: add a frame at one only where that page's layout changes there.
- Reuse existing tokens and patterns, and flag anything new.
- A new design-system section links `project/doc.css` and takes its text sizes and colours from its variables, never values of its own.
- In the design system, every app frame is laid out at 375, 768 or 1280px, even one scaled down for display, and a section with a row of phone states is wide enough for three (1165px of content). Name a frame's width once, in its row's label, not on every frame.
- A section's description sits above its drawings at the section's full width, and each state's note under its frame. Past a few sentences, split the description into short paragraphs, each led by a bold topic.
- Sample people get invented names (e.g. Amara Okafor, Jonas Weber). Before publishing, grep the artifact for the repo owner's name and initials, since the design system's sample signed-in traveller is copied into new pages.
- Update the design system for this change only, never all pending changes at once. A section whose final look this change settles carries an "Agreed #N" chip. One a later issue still changes carries "Due #N". When an issue lands, flip its Due tags to Agreed and mark its row Done.
- Issue numbers belong only in the chips, the component guidelines and the Review Status artifact, never in the design system's README.
- Each issue's row lives in the [Trip Fotos Review Status](https://claude.ai/artifact/L5LxdCTJYAoWeoQXhnsyfu) artifact, not in the design system. A row is Choosing (a choices artifact awaiting a decision, linked in the row), Due (decided, a `Due #N` chip drawn) or Done (the issue closed). Change the chips and the row together, every time, then run the review check before reporting the change done. `/finish-pr` flips them when the issue merges.
- Every row carries a Date that follows its state: Choosing, the day the choices artifact was published; Due, the day the user decided; Done, the issue's close date from `gh issue view <N> --json closedAt`, in local time, never from memory. Set it whenever a row is added or changes state.
- Rows run open first (Choosing, then Due), then Done newest first by close date; the strip of tiles follows the table. Place a row by this order whenever it is added or moved.
- The review check:
    - Read every `project/components/*/preview.html` of the design system and the Review Status page.
    - The issue numbers on `Due #N` chips must match the rows marked Due exactly, and every `Agreed #N` chip needs a row marked Done.
    - Every choices artifact still awaiting a decision (`list_artifacts` with query "choices", then its Decision line) has a Choosing row, and every Choosing row's artifact is still undecided.
    - Every row has a Date, and the rows are in the order above.
    - Every app frame's layout width is 375, 768 or 1280px, and every row of phone states fits three, as the drawing rules above say.
    - Every Due row's issue is still open: `gh issue view <N> --json state`. A closed one gets its chips flipped to Agreed and its row marked Done.
    - On any mismatch, fix whichever side is wrong before going on, and name the fix in your reply.

## Build

Once the user picks an option:

1. Record the decision in the choices artifact (its Decision line, and the chosen option marked), and fill in its What the build touches table, naming the [Trip Fotos showcase](https://claude.ai/artifact/1SoJQeivwXpHnf4J5LMimT) shots the change makes out of date. Then draw only the chosen design into the design system before the build, tagged "Due #N", turn its Choosing row into a Due row (dated the day of the decision, still linking the choices artifact), then run the review check; the tags turn Agreed and the row Done when the issue lands.
2. Create the issue linking the choices artifact and the design system version (or, when the work is already an issue, add both links to it), with a Showcase scope item naming the shots from What the build touches, retaken after the merge by `/finish-pr`; then run `/start-issue` (a `feature/` or `enhancement/` branch). When the option replaces a component or variant, the issue lists what the old one leaves unused (its tests, `data-cy` selectors, constants, mock data and docs) and removes it ([Writing an issue](../../../docs/ci-cd.md#writing-an-issue)).
3. Build the change. A layout change to a shared component gets a size or position component test first ([testing.instructions.md](../../../.github/instructions/testing.instructions.md#visual-check-for-ui-changes)).
4. Run `/ui-check` and fix what it finds, then `/verify`, commit and `/finish-pr`.
