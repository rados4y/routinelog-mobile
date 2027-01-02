# UI/UX review policy

This policy applies to **all future RoutineLog UI/UX changes**: mobile screens,
Android widgets, sheets, forms, WebViews, navigation, copy, accessibility,
validation, status presentation, loading/errors and visible interaction logic.
It also applies when a domain change alters which items or statuses the user sees.
Root [AGENTS.md](../../AGENTS.md) makes this workflow mandatory for agents.

## Small, local UI requests

For a small change such as an icon, badge, colour, spacing, font size, button or
individual row, use a focused visual of that part with only enough surrounding
context to assess it. Offer alternative treatments when requested or useful.
Show the material states of that part, such as optional/required, overdue/done,
long text or a narrow widget; do not rebuild the full screen or its entire state
matrix just to discuss one control. Reuse existing component names/IDs.

A proposal may remain an image in the conversation or a temporary prototype in
the task workspace. Until a design is approved **and the UI is actually being
implemented**, do not require updates to the product Reference, screen catalog,
state matrix, review registry or published documentation unless the user asks.
Do not create another maintained product document or deploy an app update solely
to present a small draft. This focused path takes precedence over the
pre-implementation documentation requirements below and their repository-record
requirements for small proposals.

Explicit approval or a task-specific waiver is still required before production
UI changes. A preferred option accompanied by “no changes yet” remains a draft.
When implementing an approved change, record the real decision and scope, and
refresh the affected references, cases, catalog and publication in that same task.
Larger UI changes continue to use the full workflow below.

## Required workflow

1. **Inspect reality.** Read the repository and current screen catalog. Record the
   implementation commit, screen/section IDs and existing approvals. The deployed
   preview may be ahead of `main`; never label a proposal as the released UI.
2. **Update the mockups first.** Maintain editable source, realistic synthetic
   fixtures and a state matrix. Cover the affected screen's supported states,
   including relevant combinations and interactions. Expand the matrix when a new
   behavior is introduced. Include the app and widget when they share that behavior.
3. **Present a concrete revision.** Provide phone-readable images or PDF plus an
   interactive gallery when useful. Show screen, section and state names; explain
   the visible changes briefly. The user must not need to edit files or run commands.
4. **Wait for the user's explicit approval.** Do not implement the production UI/UX
   or deploy it before approval of that revision. “Implement this” after reviewing
   that proposal can approve it; a request for a feature before seeing its design
   does not approve an unseen design. Silence, elapsed time, green checks and a
   previous approval for another scope are not consent. Continue independent,
   authorized preparation while waiting.
5. **Record the decision truthfully.** Keep revision, affected state/section IDs,
   the user's approval text or explicit waiver, and scope. Do not invent a quote,
   timestamp, chat identifier or approval. A meaningful departure from the approved
   layout or interaction returns to steps 2–4.
6. **Implement and verify.** Only after approval, implement the approved scope,
   run relevant tests/checks, commit/push, open/update the PR, inspect CI and deploy
   through the existing compatible-runtime workflow when configured. Compare the
   tested implementation against the approved visuals, including keyboard and
   small-widget behavior when relevant.
7. **Keep the review current.** Refresh affected reference captures, fixtures,
   state coverage and the in-app change-request catalog. Record the implementation
   commit and verification method. Keep the approved revision immutable as history;
   a revised proposal gets a new revision. Never silently replace approved artifacts.

### Explicit exception

The user may write, for example, **“Skip mockups and approval for this task.”**
That waives the gate only for the stated task/scope unless the user explicitly
changes the permanent rule. Record the exact instruction. If only approval is waived, still update the mockups and references. If the
prompt also waives mockup work, record the affected coverage gap rather than
labelling stale artifacts as current. Keep section names aligned with the final
implementation. An earlier request
for general technical autonomy does not waive this specific policy.

Non-UI maintenance and documentation/prototype updates do not need a UI approval.
This policy does not require the user to approve technical implementation details.

## Names used in requests

- **Screen:** `W` — Android widget; `T` — Today; `R` — Routines, etc.
- **Section:** reuse catalog IDs, e.g. `W1` — Date header, `W4` — Tasks.
- **Component:** stable descriptive suffix, e.g. `W4.taskRow`,
  `W4.statusIcon`, `W4.overdueBadge`, `W1.dateNavigation`.
- **State:** `W06` — a particular mockup scenario. This is different from `W4`.
- **Revision:** `widget-compact-r1`. An approval applies to a concrete revision.

Example: **“In W06, increase the vertical padding of W4.taskRow and reduce the
font size of W4.overdueBadge.”**

[Screen and section directory](screens.md) lists names for every catalog screen.
The gallery adds review labels and a named-parts key; these annotations are not
text to ship in the app. Preserve IDs after renaming a display label. Do not reuse
retired IDs for a different control. Add a new ID when a new component is introduced.

## Coverage to maintain

For each affected screen, show every applicable material state; use multiple
screens when one frame cannot explain them clearly. This means meaningful states
and combinations, not an infinite Cartesian product of every possible text value.
Record why an inapplicable case is omitted. At minimum consider:

| Area                 | States and interactions                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------- |
| Data                 | normal, zero/one/many items, long text, missing optional values, deleted/paused items                           |
| Dates and habits     | today/past/future; required/optional; pending/done/skipped/missed; open flexible target window vs closed window |
| Tasks                | pending, overdue, completed, carried-forward, original-date history, expanded/collapsed, postpone/Undo, delete  |
| Notes                | absent, existing, editing, long/multiline, clear confirmation, unsaved draft                                    |
| Input                | unfocused/focused, keyboard visible, invalid/empty, saving, saved, failed save/retry, discard confirmation      |
| Sync                 | disconnected, connecting, syncing, success, offline/error, conflict and resolution                              |
| Navigation           | default, filters/search/no results, selected item/date, modal open/closed, back/close, unavailable deep link    |
| Layout/accessibility | narrow display, supported widget sizes, text scaling, scrolling, focus, disabled controls and touch targets     |
| Resilience           | initial loading, unavailable data, stale action, permission/setup limitations where applicable                  |

Do not infer `missed` for an unfinished flexible goal before its window closes.
Do not confuse an overdue task with a missed routine. Do not present an error as
an empty dataset. Keep prototype behavior and captions consistent with the model.

## Repository records

- `screens.json` / [screens.md](screens.md): named screen/section/component directory,
  with the application commit used as reference. Normal screenshots are reference
  coverage, not proof that all states have been captured.
- `registry.json`: proposal revisions, status, scope, source/artifact digests,
  state coverage, and eventual approval/waiver and implementation evidence.
- `proposals/<revision>/source/`: editable fixtures and styles.
- `proposals/<revision>/index.html`, PDF and image sheets: generated review outputs.
- `scripts/ui-review/`: agent-operated generation, rendering and consistency checks.

Current records deliberately distinguish the **preview implementation at
`e79e397`** from the **unapproved compact widget proposal**. The widget proposal
covers 20 states; the screen directory also names the other app screens. Those
other screens' complete state matrices must be filled out when they are next
changed; existing happy-path reference images are not labelled as full coverage.

## Agent commands

The user never needs to run these. From the repository root:

```sh
node scripts/ui-review/build-widget.mjs
node scripts/ui-review/render.mjs
node scripts/ui-review/check.mjs
```

The renderer uses the project's installed Playwright Chromium, writes the PDF and
PNG sheets and refreshes the artifact digests. The build/check commands are
browser-independent. CI checks the registry, names, generated HTML and digests;
it cannot verify or grant the user's chat approval. Root agent instructions enforce
that human review step. Quality checks still run for documentation/mockup commits;
automatic EAS publication is skipped when only review/documentation/CI files change.
