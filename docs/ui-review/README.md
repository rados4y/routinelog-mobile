# UI/UX review policy

This agent policy applies to all future app/widget UI/UX changes, including
visible interaction logic, forms, errors, WebViews, text, navigation and state.
The single product reference is **RoutineLog Reference** (`docs/index.html`),
reused offline in the app. Do not create parallel decks, Markdown product specs,
PDF/PPT exports or independent galleries.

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

1. Inspect the active preview, main, current diff, reference and recorded decisions.
   Do not confuse an ahead-of-main preview with main/released code.
2. Update the affected reference mockups and material case matrix **before**
   production UI/UX. Sources: `src/features/changeRequests/reference/`; screen and
   section names: `catalog.ts`; component names: `reference/parts.ts`; app cases:
   `reference/scenarios.ts`; interactive widget cases: `reference/widget/`.
3. Present a concrete revision. Keep stable screen, section, component and state
   IDs (e.g. W → W4.taskRow → W06). Include relevant empty/long-content, required/
   optional, pending/done/skipped/missed, today/past/future, editing/keyboard,
   saving/error/retry, deleted/stale, conflict and navigation cases. Fill missing
   affected visual coverage; a baseline capture is not proof of all state coverage.
4. **Wait for explicit user approval of that revision before production UI/UX
   changes or deployment.** “Implement this” after seeing the proposal can approve
   it. Silence, elapsed time, green checks or prior unrelated approval cannot.
   A material departure requires a new proposal/approval.
5. Record the actual quote, scope and revision in `docs/ui-review/registry.json`.
   Never invent a date, chat ID or consent. A prompt explicitly waiving review
   applies only to its stated scope; record the exact instruction.
6. Implement, test, commit/push/PR, inspect/fix CI, and publish only to a compatible
   runtime. Compare the final implementation to the approved revision. Refresh
   reference captures/cases and record implementation commit and verification.
7. Build with `npm run guide:build`; verify with `node scripts/ui-review/check.mjs`
   and `npm run guide:check`. These checks validate names/coverage/generation and
   decision records; they cannot grant human approval.

Documentation and prototypes can be prepared without production approval.
Non-UI maintenance does not require the UI gate. Core technical rules remain in
AGENTS.md; README is an entry point, not another product specification.

Historical R1/R2 galleries and review exports are preserved at commit
`2b2b402ac223aaa226a21611c459a3ed4b6a98a2`. The current page incorporates approved
R2 direct actions and the later approved consistent category/status presentation.
App captures are real browser captures; widget cases are explicitly labelled
interactive sample-data mockups. Do not claim physical-device verification without
performing it. Future proposals belong in the reference as clearly proposed states,
kept separate from implemented states; preserve previous approval versions in Git.
