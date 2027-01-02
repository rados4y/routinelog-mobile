export interface ReferenceCase {
  id: string;
  name: string;
  sections: string[];
  logic: string;
  image?: string;
  status?: 'pending' | 'done' | 'skipped' | 'missed';
  optional?: boolean;
  task?: boolean;
  overdue?: boolean;
}
const c = (
  id: string,
  name: string,
  sections: string[],
  logic: string,
  extra: Partial<ReferenceCase> = {},
): ReferenceCase => ({ id, name, sections, logic, ...extra });
// One state catalogue serves both the offline app guide and the published page.
// A case's logic is authoritative; captures are labelled with their coverage.
export const referenceCases: Record<string, ReferenceCase[]> = {
  T: [
    c(
      'T01',
      'Required pending habit',
      ['T3'],
      'Due today. Solid grey circular outline. The category tile retains its colour.',
      { status: 'pending', image: 'today' },
    ),
    c(
      'T02',
      'Optional pending habit',
      ['T3'],
      'A selected-day target still has spare eligible days. Solid grey circle with purple corner diamond; the category tile does not change.',
      { status: 'pending', optional: true, image: 'today' },
    ),
    c(
      'T03',
      'Done habit',
      ['T3'],
      'Green filled circle with check; name dimmed/struck. Another tap records not done.',
      { status: 'done', image: 'today-results' },
    ),
    c(
      'T04',
      'Skipped habit',
      ['T3'],
      'Amber filled circle with minus. Another tap clears the explicit result.',
      { status: 'skipped', image: 'today-results' },
    ),
    c(
      'T05',
      'Past fixed deadline: not done',
      ['T3'],
      'Red filled circle with cross. A missing log only becomes missed after a fixed deadline closes.',
      { status: 'missed', image: 'today-results' },
    ),
    c(
      'T06',
      'Open weekly target',
      ['T3'],
      'No inferred daily missed while the weekly target is still open. Remaining selected days determine optional vs required.',
      { status: 'pending', optional: true },
    ),
    c(
      'T07',
      'Task pending',
      ['T7'],
      'Square outlined checkbox, separate from the task name. Tap text to expand its one-line editor; Enter saves.',
      { task: true, status: 'pending', image: 'today' },
    ),
    c(
      'T08',
      'Overdue carried task',
      ['T7', 'T2'],
      'An unfinished task appears on later days with its original ID/date and an amber corner clock; open the editor for exact days overdue and original due date. No copies are created.',
      { task: true, overdue: true, status: 'pending', image: 'overdue-task' },
    ),
    c(
      'T09',
      'Task completed',
      ['T7', 'T2'],
      'Green square check. Completion ends later appearances; the completed row remains on its assigned date.',
      { task: true, status: 'done' },
    ),
    c(
      'T10',
      'Empty day / no tasks',
      ['T3', 'T7', 'T5'],
      'Each empty section explains its state and retains its own add action. Past dates cannot create new tasks.',
    ),
    c(
      'T11',
      'Task editing',
      ['T7'],
      'Single-line text and one row of Save, Close, Postpone and Delete controls. Save failures keep the draft. Delete/discard ask for confirmation.',
      { image: 'task-edit' },
    ),
    c(
      'T12',
      'Daily note editing',
      ['T5'],
      'Inline autosave replaces the preview. Keyboard-aware placement reveals the cursor; Done restores preview. Clearing is confirmed.',
      { image: 'note-edit' },
    ),
    c(
      'T13',
      'Date markers and future plan',
      ['T1', 'T2'],
      'Select any day. Note, overdue-task and completed-task markers can coexist. Future results are disabled; tasks and notes can be planned.',
      { image: 'date-picker' },
    ),
    c(
      'T14',
      'Search, filters, loading and errors',
      ['T1', 'T3'],
      'Search/filter scope is routines only. No matches differs from loading or a storage error; errors retain data and offer retry.',
    ),
    c(
      'T15',
      'Row separators: single, multiple and filtered lists',
      ['T3', 'T7'],
      'Dividers are drawn only between visible routines or tasks. A singleton/final item has no trailing divider. Filtering, deletion and expanded editors recalculate the visible list without changing stored data.',
      { image: 'today-single-items' },
    ),
    c(
      'T16',
      'Corner markers and long overdue task names',
      ['T3', 'T7'],
      'Optional pending routines have a purple diamond on a solid grey circle. Overdue tasks have an amber corner clock on a square, leaving the full name area for up to two lines. Open the task for exact delay and original date. Result icons replace pending markers.',
      { image: 'context-markers' },
    ),
  ],
  R: [
    c(
      'R01',
      'Collapsed cards',
      ['R1', 'R2', 'R6'],
      'Search/category/paused filters; direct edit pencil; + creates a routine.',
      { image: 'routines' },
    ),
    c(
      'R02',
      'Expanded routine',
      ['R2', 'R3', 'R4'],
      'Tap the name for recent dates and actions. Date taps cycle results; pause preserves history.',
      { image: 'routine-expanded' },
    ),
    c(
      'R03',
      'Statistics',
      ['R5'],
      '30-day done/skipped/not-done/consistency and 7-day activity. Widget name tap opens this same sheet.',
      { image: 'routine-stats' },
    ),
    c(
      'R04',
      'Paused, deleted or no matches',
      ['R1', 'R2'],
      'Paused filter reveals inactive definitions; retiring keeps past records. Empty search is not an error. Deleted widget links show unavailable.',
    ),
    c(
      'R05',
      'Single filtered routine: no trailing divider',
      ['R1', 'R2'],
      'The final visible routine has no row divider. Filtering a multi-row list down to one removes the internal line; the rounded group outline remains.',
      { image: 'routines-single-item' },
    ),
  ],
  E: [
    c(
      'E01',
      'Create or edit',
      ['E1', 'E2', 'E3', 'E5'],
      'Name, frequency, time and reusable description. Icon/category choices are disclosures. Save validates required values.',
      { image: 'editor' },
    ),
    c(
      'E02',
      'Date range and inactive',
      ['E6'],
      'Inclusive start/end range and active state. Earlier revisions/results remain intact.',
    ),
    c(
      'E03',
      'Invalid, delete and save failure',
      ['E1', 'E2', 'E5'],
      'Invalid name/time/date blocks saving. Retirement needs confirmation; failed persistence retains form input.',
    ),
  ],
  F: [
    c(
      'F01',
      'Daily',
      ['F1', 'F3'],
      'Required every day. Confirm applies to the form; Save routine persists.',
      { image: 'frequency' },
    ),
    c(
      'F02',
      'Selected weekdays',
      ['F2'],
      'Required only on selected weekdays. At least one day must be selected.',
    ),
    c(
      'F03',
      'Times per selected days',
      ['F2'],
      'Count cannot exceed selected weekdays. Optional until remaining eligible days are no greater than missing completions. Goal met hides future suggestions that week.',
    ),
    c(
      'F04',
      'Every X days',
      ['F2'],
      'Done resets rest to its assigned local date + X. Hidden while resting; required from due date onward. Skip/not-done do not reset.',
    ),
    c(
      'F05',
      'Invalid and cancelled',
      ['F2', 'F3'],
      'Positive whole-number interval/count required. Cancel leaves the previous form schedule unchanged. No checklists or other editable frequencies.',
    ),
  ],
  C: [
    c(
      'C01',
      'Past/today results',
      ['C1', 'C2', 'C3'],
      'Routine calendar day taps cycle results, including deliberate backdated/out-of-schedule entries.',
      { image: 'calendar' },
    ),
    c(
      'C02',
      'Future and month navigation',
      ['C1', 'C2'],
      'Future result taps are blocked. Month navigation crosses year boundaries without changing stored dates.',
    ),
    c(
      'C03',
      'Day selection vs result entry',
      ['C3'],
      'The Today/Notes date picker selects a day; the routine calendar edits dated results. They have different actions.',
    ),
  ],
  N: [
    c(
      'N01',
      'Notes list and search',
      ['N1', 'N2', 'N3'],
      'Newest dates first; search content/date. Empty or cleared notes do not appear.',
      { image: 'notes' },
    ),
    c(
      'N02',
      'Edit / keyboard / saving',
      ['N4'],
      'Same dated editor and durable queue as Today. Save failure retains the draft; clear requires confirmation.',
      { image: 'note-edit' },
    ),
    c(
      'N03',
      'No notes and sync conflict',
      ['N3', 'N4'],
      'Empty state offers today note. Incoming sync cannot overwrite an actively edited draft. A conflict requires choosing a version.',
    ),
  ],
  I: [
    c(
      'I01',
      'Activity and consistency',
      ['I1', 'I2', 'I3'],
      'Seven days through today; task/note edits never affect routine metrics.',
      { image: 'insights' },
    ),
    c(
      'I02',
      'No results / flexible goals',
      ['I1', 'I2', 'I3'],
      'Zero activity produces empty bars rather than invented completions. Open weekly targets do not produce daily failures; overdue intervals infer one missed deadline.',
    ),
  ],
  S: [
    c(
      'S01',
      'Disconnected or connected',
      ['S1', 'S2'],
      'Connect using an internal Notion integration; token stays in secure storage. Connected view shows last sync and Sync now.',
      { image: 'notion' },
    ),
    c(
      'S02',
      'Sync / offline / errors',
      ['S2'],
      'App-open, saved changes and one-minute foreground sync. Errors identify the failing stage and keep local records. No background sync is claimed.',
    ),
    c(
      'S03',
      'Concurrent edits',
      ['S2'],
      'Three-way comparison asks which version to keep; deletions retain tombstones and cannot silently recreate deleted routines/tasks.',
    ),
    c(
      'S04',
      'Routines and monthly projection',
      ['S1', 'S3'],
      'Master Routines owns stable IDs, descriptions, date ranges and frequencies. Month columns are generated; removing one never deletes a routine.',
    ),
    c(
      'S05',
      'Tasks and notes',
      ['S3', 'S4'],
      'Tasks are separate Description/Date/Done rows; notes use their marked monthly text property. Description edits preserve task ID/date/Done.',
    ),
  ],
  W: [
    c(
      'W26',
      'Full-height source rendering',
      ['W1', 'W2', 'W3', 'W4', 'W5'],
      'Actual widget component and real native primitive tree rendered in a browser at 360×480. All status variants, tasks and note share one scrolling list. Browser approximation, not an Android screenshot.',
      { image: 'widget-full-source' },
    ),
    c(
      'W27',
      'Compact source rendering',
      ['W1', 'W2', 'W5'],
      'Actual 360×260 widget source. Header remains fixed; overflow content scrolls. No tabs or expanded action bars.',
      { image: 'widget-compact-source' },
    ),
    c(
      'W28',
      'Compact view scrolled to tasks and note',
      ['W3', 'W4', 'W5'],
      'The same 360×260 instance after scrolling: square task controls, amber days-late badge and directly editable note. Browser approximation of Android RemoteViews.',
      { image: 'widget-compact-scrolled-source' },
    ),
    c(
      'W29',
      'Minimum launcher allocation',
      ['W1', 'W5'],
      '180×110 source rendering. Panel height stays fixed and the list scrolls. Narrow date text may truncate while navigation controls remain available. Native launcher metrics still need device confirmation.',
      { image: 'widget-small-source' },
    ),
  ],
  D: [
    c(
      'D01',
      'New task / edit',
      ['D1', 'D2'],
      'One description; Enter saves once. No title, checklist, date picker or recurrence.',
      { image: 'task-edit' },
    ),
    c(
      'D02',
      'Overdue / postpone / undo',
      ['D2'],
      'App-only explicit Postpone moves the same unfinished record to tomorrow (or the day after a future assignment). Undo is guarded against changed records.',
    ),
    c(
      'D03',
      'Discard / delete / save failure',
      ['D2'],
      'Destructive actions need confirmation; failed saves retain text; deleting creates a tombstone for Notion.',
    ),
    c(
      'D04',
      'Overdue task details while editing',
      ['D1', 'D2'],
      'The editor shows exact days overdue and original due date without shortening the collapsed task name. Text entry remains one line and actions stay in one row. Done, moved and deleted records remove stale overdue details.',
      { image: 'task-overdue-edit' },
    ),
  ],
  Q: [
    c(
      'Q01',
      'New widget task',
      ['Q1', 'Q2'],
      'Compact overlay above the launcher keyboard. Enter/Done or send saves once then closes.',
      { image: 'quick-task' },
    ),
    c(
      'Q02',
      'Existing / completed / historical task',
      ['Q1', 'Q2'],
      'Prefilled text. Save changes description only, retaining the ID, original date and latest Done state. There is no Postpone.',
      { image: 'quick-task-edit' },
    ),
    c(
      'Q03',
      'Stale link / deleted / moved',
      ['Q1', 'Q2'],
      'Unavailable message, Save disabled. Never silently create a replacement task. A changed description raises a conflict.',
    ),
    c(
      'Q04',
      'Failed save / close / repeat submit',
      ['Q2'],
      'Input survives errors, close/back/outside asks before discarding, and submit lock prevents duplicates. Expo Go/web overlay is over the app.',
    ),
    c(
      'Q05',
      'Exact overdue timing from widget task text',
      ['Q1', 'Q2'],
      'The prefilled task overlay shows exact days overdue and original due date. It reads the current saved task, so completing, deleting or moving the record cannot leave a stale overdue warning. Saving the description retains the existing date and completion state.',
      { image: 'quick-task-overdue' },
    ),
  ],
  QN: [
    c(
      'QN01',
      'New or existing note',
      ['QN1'],
      'Selected day fixed; existing note/app draft prefilled. Enter adds newlines, Save persists and closes.',
      { image: 'quick-note' },
    ),
    c(
      'QN02',
      'Clear / conflict / offline',
      ['QN1'],
      'Clear is confirmed. Concurrent note edits require a choice; storage failure keeps the draft. Local success does not depend on network.',
    ),
  ],
  P: [
    c(
      'P01',
      'Configuration tools',
      ['P1', 'P2', 'P3'],
      'Notion sync, widget setup/help and this reference/change request page.',
      { image: 'settings' },
    ),
    c(
      'P02',
      'Widget unavailable / pin prompt',
      ['P3'],
      'Expo Go/web explain Android APK requirement. Launcher pin prompt may require manual long-press if unsupported.',
    ),
  ],
  G: [
    c(
      'G01',
      'Browse / prepare changes',
      ['G1', 'G2'],
      'Choose a screen, named section/component and case; add requests across screens. Draft stays on the device.',
    ),
    c(
      'G02',
      'Review / copy / clear',
      ['G2', 'G3'],
      'Edit/remove requests, generate one prompt, copy or select text on clipboard failure. Clear asks confirmation; nothing is sent automatically.',
    ),
  ],
  X: [
    c(
      'X01',
      'New feature',
      ['X1'],
      'Describe expected behavior and where it belongs. A concrete UI proposal must be reviewed before production changes.',
    ),
  ],
};
