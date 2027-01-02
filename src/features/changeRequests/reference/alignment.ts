// Review evidence belongs to the single reference, not a separate deck/report.
export const alignmentReview = {
  title: 'Visual alignment review',
  method:
    'All app views were reviewed against the agreed compact layouts, the R2 widget actions and the approved R2 corner-marker proposal. Synthetic data values are illustrative. Browser captures verify app layout; real widget primitives were serialized and rendered at 180×110, 260×145, 360×260, 360×480 and 400×500. This is not a physical Android launcher test.',
  corrections:
    'Corrected four remaining density differences: grouped routine rows with inline Add; grouped weekday/date-led note entries; a flatter routine form with Save/Cancel together; left-aligned Insights metrics and a shorter chart. The permanent category colours and circular habit/square task status controls remain as approved. Routine/task dividers are now shown only between visible rows, with none after a singleton or final row; section outlines remain. Optional pending routines now use a purple corner diamond instead of a dashed circle; overdue tasks use an amber corner clock. App and widget share the SVG renderer. Task names have two lines, with exact delay moved to the task editor.',
  views: [
    [
      'T · Today',
      'Required/optional/results, dates, routine details, task editing and note preview/editor.',
    ],
    [
      'R · Routines',
      'Grouped rows, search/filters, direct edit, expanded recent dates, pause and statistics.',
    ],
    [
      'E · Routine editor',
      'Identity disclosures, frequency/time, description, date range and Save/Cancel.',
    ],
    [
      'F · Frequency',
      'All four modes, selected days/counts, validation, Confirm and Cancel.',
    ],
    [
      'C · Calendars',
      'General date selection and routine result entry; past/today/future behavior.',
    ],
    [
      'N · Notes',
      'Grouped date-led excerpts, search, empty state and dated editor.',
    ],
    [
      'I · Insights',
      'Counts, consistency, zero/mixed activity and explanatory disclosure.',
    ],
    [
      'S · Notion',
      'Disconnected browser screen; connected/error/conflict hierarchy reviewed in code. No live Notion account was modified.',
    ],
    [
      'D · Task editor',
      'New/edit/completed/overdue, one-line entry, Enter, delete, failures and guarded Undo in the app.',
    ],
    [
      'Q / QN · Quick composers',
      'Web fallback for task/note overlays, prefill, Save/Enter, clear/conflict and stale/deleted targets.',
    ],
    ['P · Settings', 'Notion, widget setup/help and the single reference.'],
    [
      'G / X · Reference & requests',
      'Screen/section/component/case navigation, persistent drafts, copy, validation and new-feature requests.',
    ],
    [
      'W · Android widget',
      'Source-rendered five-size layout review plus native serializer/action tests. One scrolling list, fixed header, direct destinations and status-only controls.',
    ],
  ],
  limits:
    'Android launcher font metrics, translucent overlay placement above the launcher, IME placement and system pin prompts still need an Android device/emulator check. Browser/source rendering cannot certify these. Completed widget names are dimmed; the app can also strike them through. Native sheets, tab styling and accessible controls follow the platform presentation rather than a pixel-identical HTML frame. No claim of physical-device verification is made.',
};
