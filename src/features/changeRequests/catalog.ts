import { sectionParts } from './reference/parts';
export const guideVersion = '2027-01-02.1';
export const repositoryUrl = 'https://github.com/rados4y/routinelog-mobile';
export interface GuideSection {
  id: string;
  name: string;
  logic: string;
  parts: { id: string; name: string }[];
}
export interface GuideScreen {
  id: string;
  name: string;
  purpose: string;
  logic: string;
  image?: string;
  sections: GuideSection[];
}
const section = (id: string, name: string, logic: string): GuideSection => ({
  id,
  name,
  logic,
  parts: sectionParts[id] ?? [],
});
export const screens: GuideScreen[] = [
  {
    id: 'T',
    name: 'Today',
    image: 'today',
    purpose:
      "The selected day's routines, one-off tasks and editable daily note.",
    logic:
      'The schedule and date range determine the plan. Status cycles unchecked → done → not done → skipped → unchecked. Future results are blocked; future notes are allowed. Category icon colours are permanent. Required pending habits use a solid grey circle, optional pending habits a solid grey circle with a purple corner diamond; results are filled green check / amber minus / red cross. Tasks use squares with an amber corner clock for overdue items; task names use up to two lines without an inline delay badge. Exact days overdue and the original due date are shown when editing. Priority is also spoken for accessibility. Completing an interval habit hides it until its next due date.',
    sections: [
      section(
        'T1',
        'Toolbar',
        'Compact title, full selected date, date picker, marker legend and Settings. Routine search/filter lives in its section; widget setup and Notion are in Settings.',
      ),
      section(
        'T2',
        'Date strip',
        'Select a date to change all three sections; the marker legend opens on demand. Blue note, amber overdue-task and green completed-task markers can coexist in the strip and calendar. An overdue marker stays on the original due date until completion or postponement.',
      ),
      section(
        'T3',
        'Routine rows',
        'Routines section has a heading, done/total count and +. Dense rows and reduced section spacing keep more content visible. Dividers appear only between visible rows, never after the final or only item. Rows expand for quick name editing and additional actions; the separate status control cycles results.',
      ),
      section(
        'T4',
        'Expanded details',
        'Inline name edit, frequency, time, category, period progress and description, with Save/Cancel, Pause and full editor actions.',
      ),
      section(
        'T5',
        'Daily note',
        'Daily note section has a heading and + that edits the same single note. The preview is replaced by the inline autosave editor; Done returns to the preview and clearing needs confirmation. Drafts and save failures remain protected above the keyboard.',
      ),
      section(
        'T6',
        'Add task (+)',
        'Each of Routines, Tasks and Daily note has its own +. Tasks + opens an inline description-only composer for the selected day (today/future); there is no global Today FAB.',
      ),
      section(
        'T7',
        'Daily tasks',
        'Task row dividers appear only between visible tasks, never after the final or only task. Task names use up to two lines. Rows expand into a one-line editor and one action row: Save/Close, confirmed Delete and Postpone. Full descriptions are preserved. Unfinished tasks appear on every later date, oldest due first, without changing their original date or creating copies. An amber corner clock on the checkbox marks overdue tasks without taking space from the name; the editor shows exact days overdue and the original due date. Completing one removes later appearances; the completed record stays on its assigned date. Postpone moves it to the day after the later of today and its assigned date, with guarded Undo and Notion Date sync. Tasks do not change routine statistics. Future completion is blocked.',
      ),
    ],
  },
  {
    id: 'R',
    name: 'Routines',
    image: 'routines',
    purpose: 'All routines, recent results and management.',
    logic:
      'Pausing or retiring a routine preserves recorded results. Manual calendar entries can be outside the schedule without changing future planning.',
    sections: [
      section(
        'R1',
        'Toolbar',
        'Settings, always-visible name search, category filter and paused-only toggle.',
      ),
      section(
        'R2',
        'Routine cards',
        'Grouped compact rows with dividers only between visible items, single-line names, category icons, frequency/time and paused state; direct pencil edit. Tap a row to expand recent results and actions.',
      ),
      section(
        'R3',
        'Week strip',
        'Available after expanding a routine. Seven days through today; tap a date to cycle its result.',
      ),
      section(
        'R4',
        'Card footer',
        'Expanded actions: pause/resume, calendar and routine insights. The direct edit pencil remains visible while collapsed.',
      ),
      section(
        'R5',
        'Routine insights sheet',
        '30-day result counts and consistency, plus seven-day activity.',
      ),
      section(
        'R6',
        'Add routine (+)',
        'Inline Add routine button below the grouped list opens the editor.',
      ),
    ],
  },
  {
    id: 'E',
    name: 'Routine editor',
    image: 'editor',
    purpose: 'Create or edit a routine definition.',
    logic:
      'Save validates and persists the form. Cancel discards form edits. Deletion requires confirmation and keeps past results.',
    sections: [
      section(
        'E1',
        'Identity',
        'Name first, with compact emoji/category disclosures that open their choices on demand.',
      ),
      section(
        'E2',
        'Frequency and time',
        'Frequency picker and HH:MM time. Time orders the plan; reminders are not enabled.',
      ),
      section(
        'E3',
        'Description and active state',
        'Reusable description. The active switch is under Date range and active state.',
      ),
      section(
        'E6',
        'Date range',
        'Advanced disclosure with inclusive start, optional end date and active state. Existing results are kept outside a revised range.',
      ),
      section(
        'E5',
        'Save, cancel and delete',
        'Save and Cancel share one compact row; persist valid edits, discard unsaved edits or confirm retirement.',
      ),
    ],
  },
  {
    id: 'F',
    name: 'Frequency',
    image: 'frequency',
    purpose: 'Choose when a routine is due.',
    logic:
      'Confirm applies to the editor; Save routine persists it. Daily and selected weekdays are Must. Weekly selected-day targets are Should until remaining eligible days equal missing executions, then Must. Every X days rests after completion and is Must from its next due date until completed.',
    sections: [
      section(
        'F1',
        'Frequency mode',
        'Exactly four options: Daily, Selected days, Times per selected days, Every X days.',
      ),
      section(
        'F2',
        'Frequency options',
        'Select weekdays, set a weekly count (no greater than the selected days), or enter X whole calendar days. There are no flexible/calendar-month/yearly options.',
      ),
      section(
        'F3',
        'Confirm and cancel',
        'Apply the choice to the form or leave its previous frequency unchanged.',
      ),
    ],
  },
  {
    id: 'C',
    name: 'Routine calendar',
    image: 'calendar',
    purpose: 'View and edit dated routine results.',
    logic:
      'Tap a day to cycle its result directly. Future results are blocked. Past/today manual entries do not change the schedule. This calendar edits results; the general date picker only selects a day.',
    sections: [
      section('C1', 'Month navigation', 'Previous/next month and title.'),
      section(
        'C2',
        'Day grid',
        'Due dates and result colors; direct status cycling on day taps.',
      ),
      section(
        'C3',
        'Date context',
        'Selected date, result and blocked-entry explanation, if any.',
      ),
    ],
  },
  {
    id: 'N',
    name: 'Notes',
    image: 'notes',
    purpose: 'Browse and edit daily notes.',
    logic:
      'One note per date, including past and future dates, up to 20,000 characters. Clearing text removes it from the list and syncs the clear. Failed saves retain the draft for retry. Notes do not affect statistics.',
    sections: [
      section(
        'N1',
        'Toolbar',
        'Settings, note-date calendar and inline Write today’s note below the list.',
      ),
      section('N2', 'Search', 'Matches note text or date.'),
      section(
        'N3',
        'Note list',
        'Newest dates first in one grouped list. Compact weekday/date heading, up to two muted excerpt lines and a pencil; tap the full row to edit.',
      ),
      section(
        'N4',
        'Note editor sheet',
        'The same date-bound autosave editor as Today, with keyboard-aware placement.',
      ),
    ],
  },
  {
    id: 'I',
    name: 'Insights',
    image: 'insights',
    purpose: 'Overall activity and consistency.',
    logic:
      'Results update statistics immediately. Consistency = done ÷ (done + skipped + missed + today’s pending fixed deadlines). Activity uses the assigned date. Open flexible targets do not create daily failures.',
    sections: [
      section(
        'I1',
        'Your last week',
        'Compact 2×2 metrics for seven days through today: done, skipped, not-done and consistency.',
      ),
      section(
        'I2',
        'Activity',
        'Compact Routine completions chart: seven bars with counts beside their actual heights and weekday labels.',
      ),
      section(
        'I3',
        'Consistency',
        'Percentage metric, with formula and limitations under How consistency works.',
      ),
    ],
  },
  {
    id: 'S',
    name: 'Notion',
    image: 'notion',
    purpose:
      'Connect and synchronize routine definitions, results, daily tasks and notes.',
    logic:
      'Sync runs on app open, after saves and every minute while open. Offline changes stay local. Conflicts ask which version to keep. First sync migrates existing definitions; monthly-column removal never deletes a routine.',
    sections: [
      section(
        'S1',
        'Master Routines database',
        'One row per routine: stable ID, frequency, inclusive dates, full description, active/archive flags and optional target/unit.',
      ),
      section(
        'S2',
        'Connection and sync',
        'Status, last sync, Sync now, errors and conflict choices come first. Connection management and sync explanations are disclosures. Diagnostics distinguish database metadata from routine-column writes; failed sync keeps local data.',
      ),
      section(
        'S3',
        'Monthly tables',
        'Days are rows; routine columns are generated from date ranges. Daily results and Notes sync both ways. Retired/history columns are preserved.',
      ),
      section(
        'S4',
        'Tasks database',
        'One row per one-off task: Description, Date, Done, stable Task ID and Archived. Edits and deletions sync both ways; no task columns are added to monthly tables. New Notion rows default to their creation day when Date is empty.',
      ),
    ],
  },
  {
    id: 'W',
    name: 'Android widget',
    purpose: 'Current-day actions and date browsing from the home screen.',
    logic:
      'The light panel fills its allocated height. Date navigation updates one instance once. Statuses outside today are read-only; the heading returns to today. Adding tasks is allowed for today/future dates. Stale taps refresh without recording an old result. Requires the Android APK.',
    sections: [
      section(
        'W5',
        'Single scrolling view',
        'Routines, Tasks and Daily note are stacked together in one scrolling view at every widget size, without tabs. The date header stays fixed and the panel fills the launcher height. Widget + uses the existing task/note overlay.',
      ),
      section(
        'W1',
        'Header',
        'Compact current-date header with previous/next arrows and Open day; no date strip or legend. Open day preserves the displayed past, current or future date in Today. Tap the title to return to today. Each instance resets after midnight. Each section has its own + action. Tasks + and Daily note + open a keyboard-ready composer above the launcher on Android APK 1.5.0 or newer; Routines + opens the app editor.',
      ),
      section(
        'W2',
        'Routine rows',
        'Routines heading with +. Tap a habit name to open its own statistics in the app, even outside its schedule. The separate circular status control cycles today only; context diamonds appear only while optional and pending. Left rails always retain category colours. Required pending circles have a solid grey outline; optional pending circles have a solid grey outline with a purple corner diamond. Done, skipped and not-done have filled green check, amber minus and red cross circles. Dividers appear only between routines, never after the final or only routine. The rows are compact, and completion works directly in the widget.',
      ),
      section(
        'W3',
        'Daily note',
        'Daily note + opens the translucent composer for the selected date, prefilled from its existing note or unsaved app draft. Tap the preview to open the same prefilled note edit overlay directly. Save updates the same dated note and refreshes the widget; Enter inserts a new line.',
      ),
      section(
        'W4',
        'Task rows',
        'Task dividers appear only between visible tasks, never after the final or only task. Tasks heading + opens a compact translucent composer above the Android launcher. Enter/Done or the send button saves for the displayed day and returns to the widget. No task title, recurrence or checklist is added. Tap task text to open a prefilled edit overlay directly, preserving ID, assigned date and completion state, including completed or historical tasks. There are no expanded widget action bars or Postpone buttons. Unfinished tasks from earlier days appear in the same list with an amber corner clock on the checkbox, with up to two lines for the name and exact delay in the edit overlay. Status icons complete them directly today, removing later appearances. Stale or deleted task links cannot recreate a task; concurrent description edits require a conflict choice.',
      ),
    ],
  },
  {
    id: 'D',
    name: 'Task editor',
    purpose: 'Add or edit one ad-hoc task.',
    logic:
      'One description field, no title, date input, time, recurrence or checklist. The day comes from Today or the widget. Enter/Done or Save persists locally; failed writes keep the draft, and repeated submit presses cannot create duplicates. Notion uses the existing sync policy. Cancel keeps the previous record; discarding typed text requires confirmation.',
    sections: [
      section(
        'D1',
        'Description',
        'Required single-line text field up to 2,000 characters; keyboard-ready on opening, with horizontal scrolling for long descriptions. Enter/Done submits. Existing overdue tasks show exact days overdue and original due date from the live saved record.',
      ),
      section(
        'D2',
        'Save and delete',
        'One compact action row: Save, Close icon, Postpone and Delete icon. Deletion and discarding edits still require confirmation. Unfinished tasks carry into later daily lists while keeping their assigned date. Postpone moves to the day after the later of today and that date, with guarded Undo.',
      ),
    ],
  },
  {
    id: 'Q',
    name: 'Widget quick composer',
    image: 'quick-task',
    purpose:
      'Add or edit a task or the selected day’s note above the launcher.',
    logic:
      'On Android APK 1.5.0+, Task/note + and existing task/note text open an isolated translucent activity: dimmed launcher behind, small rounded card above the keyboard. Tasks use Enter/Done to save; notes allow newlines and use Save. The selected widget day is fixed. Existing task descriptions and notes/drafts are prefilled. Saving task text preserves its original date and latest Done state. Deleted or moved tasks are unavailable, concurrent edits require a choice, and clearing a note is confirmed. Successful local saves close the composer and refresh the widget. Failed saves retain the text. Expo Go/web use the same composer over the app; cached old links retain their prior app editor behavior.',
    sections: [
      section(
        'Q1',
        'Task or note text',
        'Autofocused input: single-line task description or multiline daily note. Repeated submit presses cannot duplicate tasks. No text is written simply by opening the composer.',
      ),
      section(
        'Q2',
        'Save and close',
        'Successful Save returns to the launcher. Close/back/outside taps confirm discarding typed text; after a failed save, the draft can be kept for retry. The main app remains separate, with its inline editing unchanged.',
      ),
    ],
  },
  {
    id: 'QN',
    name: 'Widget note composer',
    image: 'quick-note',
    purpose: 'Edit the selected day’s note in a compact overlay.',
    logic:
      'Daily note + or preview opens the same date-bound note, including an unsaved app draft. Multiline input, explicit Save, confirmed clearing and conflict choice preserve text. Successful local saving closes the overlay; existing app note editing remains available.',
    sections: [
      section(
        'QN1',
        'Note text and Save',
        'Enter inserts a new line. Save persists through the existing note repository and revision-aware draft queue. A note changed elsewhere is never silently overwritten.',
      ),
    ],
  },
  {
    id: 'P',
    name: 'Settings',
    image: 'settings',
    purpose: 'Configuration and application tools.',
    logic:
      'Settings contains Notion sync, widget setup/help and RoutineLog Reference. It is opened using the gear in the main screen toolbar. The four bottom tabs remain Today, Routines, Notes and Insights.',
    sections: [
      section(
        'P1',
        'Request changes',
        'Opens RoutineLog Reference: named screens, sections, cases, technical notes and the persistent change-request draft.',
      ),
      section(
        'P3',
        'Home-screen widget',
        'Add or resize the Android widget, understand its single scrolling view and open the system pin prompt.',
      ),
      section(
        'P2',
        'Notion integration',
        'Opens the existing connection and synchronization page.',
      ),
    ],
  },
  {
    id: 'G',
    name: 'RoutineLog Reference',
    image: 'reference',
    purpose:
      'One interactive reference for screens, sections, use cases, technical notes and change requests.',
    logic:
      'Choose a screen and section, read the current behavior, add/edit/remove requested changes, then generate and copy the prompt into ChatGPT. The draft stays on this device. Nothing is submitted automatically.',
    sections: [
      section(
        'G1',
        'Screen and section guide',
        'Named screens/sections/components, concise logic, reference captures and material state scenarios. Widget cases are interactive mockups with sample data, separate from real device captures.',
      ),
      section(
        'G2',
        'Change editor and list',
        'A desired change per section, persistent draft, edit/remove and optional constraints.',
      ),
      section(
        'G3',
        'Generated prompt',
        'Repository, app/guide version, targets, current behavior, requested changes and implementation workflow. Copy it and paste into ChatGPT.',
      ),
    ],
  },
  {
    id: 'X',
    name: 'Other / new feature',
    purpose: 'Request something that has no existing screen or section.',
    logic:
      'Explain the desired behavior and where it should appear. Codex reviews the existing app before choosing the implementation.',
    sections: [
      section(
        'X1',
        'New screen or behavior',
        'Describe the new capability, expected interactions and any constraints.',
      ),
    ],
  },
];
export const findScreen = (id: string) =>
  screens.find((screen) => screen.id === id);
export const findSection = (id: string) =>
  screens
    .flatMap((screen) => screen.sections)
    .find((section) => section.id === id);
