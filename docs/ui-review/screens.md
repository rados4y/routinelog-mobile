# Screen, section and component names

Reference: preview application commit `e79e397`. This directory preserves the existing
change-request catalog IDs, including screens ahead of `main`. It is a named reference,
not a claim that every screen state already has a current visual capture.

Use **screen → section/component → state**, e.g.
**Android widget → W4.taskRow → W06**. State IDs with leading zeroes refer to the
20-case proposal; section IDs such as W4 refer to regions of a screen.

## T · Today

The selected day's routines, one-off tasks and editable daily note.

| Section | Name             | Named components                                                                                                                                                         |
| ------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| T1      | Toolbar          | `T1.container` — Toolbar container; `T1.title` — Screen title; `T1.dateNavigation` — Date picker and Settings actions                                                    |
| T2      | Date strip       | `T2.container` — Date strip container; `T2.dayCell` — Day cell; `T2.markers` — Date markers                                                                              |
| T3      | Routine rows     | `T3.container` — Routine rows container; `T3.routineRow` — Routine row; `T3.statusIcon` — Routine status icon; `T3.optionalIndicator` — Optional routine diamond         |
| T4      | Expanded details | `T4.container` — Expanded details container                                                                                                                              |
| T5      | Daily note       | `T5.container` — Daily note container; `T5.preview` — Note preview; `T5.textInput` — Note editor; `T5.saveState` — Autosave feedback                                     |
| T6      | Add task (+)     | `T6.container` — Add task (+) container                                                                                                                                  |
| T7      | Daily tasks      | `T7.container` — Daily tasks container; `T7.taskRow` — Task row; `T7.statusIcon` — Task checkbox; `T7.overdueBadge` — Overdue badge; `T7.expandedActions` — Task actions |

Coverage: reference only; affected-state matrix required before next UI change.

## R · Routines

All routines, recent results and management.

| Section | Name                   | Named components                                                                                                         |
| ------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| R1      | Toolbar                | `R1.container` — Toolbar container                                                                                       |
| R2      | Routine cards          | `R2.container` — Routine cards container; `R2.routineRow` — Routine definition row; `R2.editAction` — Direct edit pencil |
| R3      | Week strip             | `R3.container` — Week strip container                                                                                    |
| R4      | Card footer            | `R4.container` — Card footer container                                                                                   |
| R5      | Routine insights sheet | `R5.container` — Routine insights sheet container                                                                        |
| R6      | Add routine (+)        | `R6.container` — Add routine (+) container                                                                               |

Coverage: reference only; affected-state matrix required before next UI change.

## E · Routine editor

Create or edit a routine definition.

| Section | Name                         | Named components                                                         |
| ------- | ---------------------------- | ------------------------------------------------------------------------ |
| E1      | Identity                     | `E1.container` — Identity container; `E1.nameInput` — Routine name input |
| E2      | Frequency and time           | `E2.container` — Frequency and time container                            |
| E3      | Description and active state | `E3.container` — Description and active state container                  |
| E6      | Date range                   | `E6.container` — Date range container                                    |
| E5      | Save, cancel and delete      | `E5.container` — Save, cancel and delete container                       |

Coverage: reference only; affected-state matrix required before next UI change.

## F · Frequency

Choose when a routine is due.

| Section | Name               | Named components                              |
| ------- | ------------------ | --------------------------------------------- |
| F1      | Frequency mode     | `F1.container` — Frequency mode container     |
| F2      | Frequency options  | `F2.container` — Frequency options container  |
| F3      | Confirm and cancel | `F3.container` — Confirm and cancel container |

Coverage: reference only; affected-state matrix required before next UI change.

## C · Routine calendar

View and edit dated routine results.

| Section | Name             | Named components                            |
| ------- | ---------------- | ------------------------------------------- |
| C1      | Month navigation | `C1.container` — Month navigation container |
| C2      | Day grid         | `C2.container` — Day grid container         |
| C3      | Date context     | `C3.container` — Date context container     |

Coverage: reference only; affected-state matrix required before next UI change.

## N · Notes

Browse and edit daily notes.

| Section | Name              | Named components                             |
| ------- | ----------------- | -------------------------------------------- |
| N1      | Toolbar           | `N1.container` — Toolbar container           |
| N2      | Search            | `N2.container` — Search container            |
| N3      | Note list         | `N3.container` — Note list container         |
| N4      | Note editor sheet | `N4.container` — Note editor sheet container |

Coverage: reference only; affected-state matrix required before next UI change.

## I · Insights

Overall activity and consistency.

| Section | Name           | Named components                          |
| ------- | -------------- | ----------------------------------------- |
| I1      | Your last week | `I1.container` — Your last week container |
| I2      | Activity       | `I2.container` — Activity container       |
| I3      | Consistency    | `I3.container` — Consistency container    |

Coverage: reference only; affected-state matrix required before next UI change.

## S · Notion

Connect and synchronize routine definitions, results, daily tasks and notes.

| Section | Name                     | Named components                                    |
| ------- | ------------------------ | --------------------------------------------------- |
| S1      | Master Routines database | `S1.container` — Master Routines database container |
| S2      | Connection and sync      | `S2.container` — Connection and sync container      |
| S3      | Monthly tables           | `S3.container` — Monthly tables container           |
| S4      | Tasks database           | `S4.container` — Tasks database container           |

Coverage: reference only; affected-state matrix required before next UI change.

## W · Android widget

Current-day actions and date browsing from the home screen.

| Section | Name                  | Named components                                                                                                                                                                                                                                                                                                                |
| ------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W5      | Single scrolling view | `W5.container` — Single scrolling view container; `W5.list` — Shared scrolling list; `W5.emptyState` — Compact empty-state text; `W5.feedback` — Loading or error feedback                                                                                                                                                      |
| W1      | Header                | `W1.container` — Header container; `W1.dateTitle` — Date title; `W1.dateNavigation` — Previous/next date actions                                                                                                                                                                                                                |
| W2      | Routine rows          | `W2.container` — Routine rows container; `W2.sectionHeader` — Routines heading; `W2.routineRow` — Habit row; `W2.categoryRail` — Habit category rail; `W2.name` — Habit name; `W2.statusIcon` — Round habit status control; `W2.optionalIndicator` — Optional habit diamond; `W2.expandedActions` — Expanded habit actions      |
| W3      | Daily note            | `W3.container` — Daily note container; `W3.noteRow` — Daily note row; `W3.preview` — Note text preview; `W3.editAction` — Note plus/pencil action; `W3.expandedActions` — Expanded note actions                                                                                                                                 |
| W4      | Task rows             | `W4.container` — Task rows container; `W4.sectionHeader` — Tasks heading; `W4.taskRow` — Task row; `W4.name` — Task description; `W4.statusIcon` — Square task checkbox; `W4.overdueBadge` — Overdue badge; `W4.expandedActions` — Expanded task actions; `W4.addTask` — Tasks plus action; `W4.undo` — Undo postponement strip |

Coverage: 20 proposal states, pending approval.

## D · Task editor

Add or edit one ad-hoc task.

| Section | Name            | Named components                                                                                      |
| ------- | --------------- | ----------------------------------------------------------------------------------------------------- |
| D1      | Description     | `D1.container` — Description container; `D1.textInput` — Task description input                       |
| D2      | Save and delete | `D2.container` — Save and delete container; `D2.actionRow` — Save, close, postpone and delete actions |

Coverage: reference only; affected-state matrix required before next UI change.

## Q · Widget quick composer

Quickly add a task or edit the selected day’s note above the launcher.

| Section | Name              | Named components                                                                                                                                         |
| ------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1      | Task or note text | `Q1.container` — Task or note text container; `Q1.textInput` — Quick task input; `Q1.keyboard` — Software keyboard                                       |
| Q2      | Save and close    | `Q2.container` — Save and close container; `Q2.card` — Quick composer card; `Q2.saveAction` — Task save action; `Q2.closeAction` — Composer close action |

Coverage: reference only; affected-state matrix required before next UI change.

## QN · Widget note composer

Edit the selected day’s note in a compact overlay.

| Section | Name               | Named components                                                                                                                                            |
| ------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| QN1     | Note text and Save | `QN1.container` — Note text and Save container; `QN1.textInput` — Quick note input; `QN1.saveAction` — Note save action; `QN1.keyboard` — Software keyboard |

Coverage: reference only; affected-state matrix required before next UI change.

## P · Settings

Configuration and application tools.

| Section | Name               | Named components                              |
| ------- | ------------------ | --------------------------------------------- |
| P1      | Request changes    | `P1.container` — Request changes container    |
| P3      | Home-screen widget | `P3.container` — Home-screen widget container |
| P2      | Notion integration | `P2.container` — Notion integration container |

Coverage: reference only; affected-state matrix required before next UI change.

## G · Request changes

Collect screen-specific changes and prepare one prompt.

| Section | Name                     | Named components                                    |
| ------- | ------------------------ | --------------------------------------------------- |
| G1      | Screen and section guide | `G1.container` — Screen and section guide container |
| G2      | Change editor and list   | `G2.container` — Change editor and list container   |
| G3      | Generated prompt         | `G3.container` — Generated prompt container         |

Coverage: reference only; affected-state matrix required before next UI change.

## X · Other / new feature

Request something that has no existing screen or section.

| Section | Name                   | Named components                                  |
| ------- | ---------------------- | ------------------------------------------------- |
| X1      | New screen or behavior | `X1.container` — New screen or behavior container |

Coverage: reference only; affected-state matrix required before next UI change.

## Keeping names stable

Update `screens.json` and this directory when adding a section. Preserve IDs from
the app catalog; add descriptive component suffixes instead of renumbering.
A display-label change must not change its reference ID. Regenerate the review
gallery and artifacts when their source, fixtures or names change.
