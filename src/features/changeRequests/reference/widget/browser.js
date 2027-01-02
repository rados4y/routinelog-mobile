import { categoryColors } from '../../../../theme/colors';
import { statusSvg } from '../../../../theme/habitStatus';
import cases from './cases.json';

const svg = (content, className = '') =>
  `<svg class="${className}" viewBox="0 0 24 24">${content}</svg>`;
const icons = {
  repeat: svg(
    '<path d="M4 10V5h5m-5 5a8 8 0 0 1 14-4M20 14v5h-5m5-5a8 8 0 0 1-14 4"/>',
  ),
  task: svg(
    '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
  ),
  note: svg('<path d="M5 3h14v18H5Zm3 5h8m-8 4h8m-8 4h5"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  edit: svg('<path d="m16 3 5 5-12 12-6 1 1-6L16 3m-3 3 5 5"/>'),
  check: svg('<path d="m5 12 4 4L19 6"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  diamond: svg('<path d="m12 3 9 9-9 9-9-9Z"/>', 'diamond'),
  lock: svg(
    '<rect x="6" y="10" width="12" height="11" rx="2"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    'lock',
  ),
  left: svg('<path d="m14 5-7 7 7 7"/>'),
  right: svg('<path d="m10 5 7 7-7 7"/>'),
  open: svg('<path d="M14 3h7v7m0-7L10 14M10 4H4v16h16v-6"/>'),
};
const groups = [
  'Habits and dates',
  'Tasks and editing',
  'Carry-forward and history',
  'Notes and quick entry',
  'Long content and resilience',
  'App navigation and save protection',
];
const esc = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('"', '&quot;');
const tag = (id) => `<span class="section-tag">${id}</span>`;
for (const c of cases) {
  c.tasks ??= [];
  c.routines ??= [];
  c.tasks.forEach((t, i) => {
    t.id ??= `${c.id}-task-${i}`;
    t.date ??= t.late
      ? '2026-12-29'
      : c.period === 'past'
        ? '2026-12-29'
        : c.period === 'future'
          ? '2027-01-01'
          : '2026-12-31';
  });
}
function head(kind, c) {
  const rows = kind === 'routines' ? c.routines : c.tasks;
  const done = rows.filter((r) =>
    kind === 'routines' ? r[1] === 'done' : r.done,
  ).length;
  return `<div class="section-head ${kind}">${icons[kind === 'routines' ? 'repeat' : 'task']}<h2>${kind === 'routines' ? 'Routines' : 'Tasks'}${tag(kind === 'routines' ? 'W2' : 'W4')}</h2><span class="count">${done}/${rows.length}</span><button class="iconbutton" data-action="add-${kind}" aria-label="Add ${kind === 'routines' ? 'routine' : 'task'}" ${c.period === 'past' ? 'disabled' : ''}>${icons.plus}</button></div>`;
}
function habit(row, i, c) {
  const [name, status = 'pending', priority, , long, category = 'Sport'] = row;
  const optional = priority === 'optional' && status === 'pending';
  return `<div class="row habit ${i === c.routines.length - 1 ? 'last-row' : ''} ${status === 'done' ? 'done' : ''} ${long ? 'long' : ''}"><button class="row-body" data-action="stats" data-index="${i}" aria-label="Habit statistics: ${esc(name)}"><span class="rail" style="--category:${categoryColors[category]}"></span><span class="name">${esc(name)}</span></button><button class="status" data-state="${status}" data-action="habit-status" data-index="${i}" aria-label="${esc(name)}: ${status}${optional ? '. Optional' : ''}" ${c.period ? 'disabled' : ''}><span class="shared-status">${statusSvg(status, { optional, background: '#f9fafb' })}</span></button></div>`;
}
function task(t, i, c) {
  return `<div class="row task ${i === c.tasks.length - 1 ? 'last-row' : ''} ${t.done ? 'done' : ''} ${t.long ? 'long' : ''}" data-task-id="${esc(t.id)}" data-due-date="${t.date}"><button class="row-body" data-action="edit-task" data-index="${i}" aria-label="Edit task: ${esc(t.name)}"><span class="name">${esc(t.name)}</span></button><button class="status" data-action="task-status" data-index="${i}" aria-label="${esc(t.name)}: ${t.done ? 'done' : 'pending'}${t.late && !t.done ? `. Overdue by ${t.late} days` : ''}" ${c.period ? 'disabled' : ''}><span class="shared-status">${statusSvg(t.done ? 'done' : 'pending', { task: true, overdue: t.late > 0, background: '#f9fafb' })}</span></button></div>`;
}
function note(c) {
  return `<div class="note">${icons.note}<button class="row-body" data-action="note" aria-label="Edit daily note"><span class="note-text"><span class="note-label" style="display:block">Daily note${tag('W3')}</span><span class="note-preview ${!c.note ? 'note-empty' : ''}" style="display:block">${esc(c.note || 'Tap to add a note')}</span></span></button><button class="iconbutton" data-action="note" aria-label="${c.note ? 'Edit note' : 'Add note'}">${c.note ? icons.edit : icons.plus}</button></div>`;
}
function keyboard() {
  return `<div class="keyboard" aria-label="Illustrative keyboard">${[
    'QWERTYUIOP',
    'ASDFGHJKL',
    'ZXCVBNM',
  ]
    .map(
      (row) =>
        `<div class="keys">${row
          .split('')
          .map((k) => `<span>${k}</span>`)
          .join('')}</div>`,
    )
    .join(
      '',
    )}<div class="keys"><span>123</span><span class="space">space</span><span class="enter">↵</span></div></div>`;
}
function draftValue(c) {
  return (
    c.draft ??
    (c.composer === 'note'
      ? c.note || ''
      : c.composer === 'edit-task'
        ? c.tasks[c.editIndex ?? 0]?.name || ''
        : 'Send the documents')
  );
}
function composer(c) {
  const n = c.composer === 'note';
  const text = draftValue(c);
  const editedTask =
    c.composer === 'edit-task' ? c.tasks[c.editIndex ?? 0] : null;
  const timing =
    editedTask?.late && !editedTask.done
      ? `<p class="inline-error">${editedTask.late} days overdue · Due ${esc(editedTask.date)}</p>`
      : '';
  const error = c.staleTask
    ? 'Task is unavailable or changed. Your draft is preserved.'
    : c.noteConflict
      ? 'The saved note changed elsewhere. Choose the version to keep.'
      : c.errorText || c.saveError
        ? 'Could not save. Your text is still here. Try again.'
        : '';
  return `<div class="composer-dim"><div class="composer-card"><div class="handle"></div><div class="composer-top"><span>${n ? 'Daily note' : c.composer === 'edit-task' ? 'Edit task' : 'New task'} · ${esc(c.date || 'Thu 31 Dec')}</span><button data-action="close-composer" aria-label="Close composer">×</button></div>${timing}${error ? `<p class="inline-error" role="alert">${error}</p>` : ''}${n ? `<textarea aria-label="Note text">${esc(text)}</textarea><div class="note-save"><span>Enter adds a new line</span><button class="send" data-action="save" aria-label="Save note">${icons.check}</button></div>${c.noteConflict ? '<div class="conflict-actions"><button data-action="keep-mine">Use my draft</button><button data-action="load-newer">Load newer note</button></div>' : ''}` : `<div class="composer-input-row"><input aria-label="Task description" placeholder="Task description" value="${esc(text)}"><button class="send" data-action="save" aria-label="${c.composer === 'edit-task' ? 'Save task' : 'Add task'}" ${!text.trim() || c.staleTask ? 'disabled' : ''}>${icons.check}</button></div>`}</div></div>${keyboard()}`;
}
function app(c) {
  const name = c.routines[c.statsIndex ?? 0]?.[0] || 'Daily rehub';
  const back = `<button data-action="back" aria-label="Back to widget preview">${icons.left}</button>`;
  if (c.appScreen === 'unavailable')
    return `<div class="app-preview"><div class="app-top">${back}<strong>Routine statistics</strong></div><div class="app-card"><h4>Routine unavailable</h4><p>This routine is no longer available.</p><p class="app-note">An old link does not change any routine result.</p></div></div>`;
  if (c.appScreen === 'today')
    return `<div class="app-preview" data-app-date="${esc(c.date || 'Thu 31 Dec')}"><div class="app-top">${back}<strong>Today</strong></div><div class="app-date">${esc(c.date || 'Thu 31 Dec')} · selected from widget</div><div class="app-strip">${['27', '28', '29', '30', '31', '1', '2'].map((d) => `<span class="${d === (c.date?.includes('30') ? '30' : c.date?.includes('1 Jan') ? '1' : '31') ? 'active' : ''}">${d}</span>`).join('')}</div><div class="app-card"><h4>Routines</h4>${c.routines.length ? c.routines.map((r) => `<p><span class="app-status">${statusSvg(r[1] || 'pending', { optional: r[2] === 'optional', background: '#fff' })}</span> ${esc(r[0])}</p>`).join('') : '<p>No routines</p>'}</div><div class="app-card"><h4>Tasks</h4>${c.tasks.length ? c.tasks.map((t) => `<p><span class="app-status">${statusSvg(t.done ? 'done' : 'pending', { task: true, overdue: t.late > 0, background: '#fff' })}</span> ${esc(t.name)}</p>`).join('') : '<p>No tasks</p>'}</div><div class="app-card"><h4>Daily note</h4><p>${esc(c.note || 'No note')}</p></div><div class="app-tabs"><b>Today</b><span>Routines</span><span>Notes</span><span>Insights</span></div></div>`;
  return `<div class="app-preview"><div class="app-top">${back}<strong>${esc(name)}</strong></div><div class="app-eyebrow">Last 30 days · existing habit statistics</div><div class="metrics">${[
    ['Done', '18'],
    ['Skipped', '2'],
    ['Not done', '3'],
    ['Consistency', '78%'],
  ]
    .map(
      ([label, value]) =>
        `<div class="metric"><small>${label}</small><strong>${value}</strong></div>`,
    )
    .join(
      '',
    )}</div><p class="app-date" style="margin-top:12px">Activity · last 7 days</p><div class="app-chart">${[1, 1, 1, 0, 1, 1, 0].map((v, i) => `<span class="bar"><span>${v}</span><i style="height:${v ? 45 : 3}px"></i><span>${['F', 'S', 'S', 'M', 'T', 'W', 'T'][i]}</span></span>`).join('')}</div><p class="app-note">Routine-specific statistics, not the editor. Open flexible targets do not create daily failures. Counts are illustrative.</p></div>`;
}
function widget(c) {
  let body;
  if (c.loading)
    body =
      '<div class="loading-view">Loading saved items…<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>';
  else if (c.error)
    body =
      '<div class="error-view"><strong>Could not refresh</strong><p>Your saved data is safe.<br>Open RoutineLog to try again.</p><button data-action="open-day">Open RoutineLog</button></div>';
  else
    body =
      head('routines', c) +
      c.routines.map((r, i) => habit(r, i, c)).join('') +
      (!c.routines.length
        ? '<div class="empty">No routines scheduled</div>'
        : '') +
      head('tasks', c) +
      c.tasks.map((t, i) => task(t, i, c)).join('') +
      (!c.tasks.length ? '<div class="empty">No tasks</div>' : '') +
      note(c);
  return `<div class="widget"><div class="datebar"><div class="date">${esc(c.date || 'Thu 31 Dec')}${c.period ? icons.lock : ''}${tag('W1')}</div><button class="iconbutton" data-action="previous" aria-label="Previous day">${icons.left}</button><button class="iconbutton" data-action="next" aria-label="Next day">${icons.right}</button><button class="iconbutton open-day" data-action="open-day" aria-label="Open ${esc(c.date || 'Thu 31 Dec')} in app" title="W1.openDay">${icons.open}</button></div><div class="content">${body}</div></div>${c.composer ? composer(c) : ''}${c.appScreen ? app(c) : ''}`;
}
function render() {
  document.getElementById('nav').innerHTML = groups
    .map((g, i) => `<a href="#sheet-${i}">${g}</a>`)
    .join('');
  document.getElementById('sheets').innerHTML = groups
    .map(
      (g, i) =>
        `<section class="sheet" id="sheet-${i}"><h2 class="sheet-title">${g}</h2><div class="grid">${cases
          .filter((c) => c.group === i)
          .map(
            (c) =>
              `<article class="case" id="${c.id}"><h3><span class="case-id">${c.id}</span>${c.title}</h3><div class="stage">${widget(c)}</div><p class="case-caption">${c.caption}</p><p class="small-note">Current reference · mockup only · W1 header / W2 habits / W4 tasks / W3 note</p></article>`,
          )
          .join('')}</div></section>`,
    )
    .join('');
}
function update(c) {
  const card = document.getElementById(c.id),
    top = card.querySelector('.content')?.scrollTop || 0;
  card.querySelector('.stage').innerHTML = widget(c);
  card.querySelector('.content').scrollTop = top;
}
function toast(text) {
  document.getElementById('toast').textContent =
    `${text} · Prototype only; app data is unchanged.`;
}
function save(c, card) {
  const text = card.querySelector('input,textarea').value;
  c.draft = text;
  if (c.composer !== 'note' && !text.trim()) {
    toast('Task description is required');
    return;
  }
  if (c.staleTask || c.noteConflict) {
    update(c);
    return;
  }
  if (c.saveError) {
    c.saveError = false;
    c.errorText = true;
    update(c);
    return;
  }
  c.errorText = false;
  if (c.composer === 'note') {
    if (!text.trim() && c.note && !confirm('Clear this date’s note?')) return;
    c.note = text;
  } else if (c.composer === 'edit-task') {
    const task = c.tasks[c.editIndex ?? 0];
    if (!task) {
      c.staleTask = true;
      update(c);
      return;
    }
    task.name = text.trim();
  } else
    c.tasks.push({
      id: `${c.id}-new-${c.tasks.length}`,
      name: text.trim(),
      date: c.period === 'future' ? '2027-01-01' : '2026-12-31',
    });
  c.composer = null;
  c.draft = undefined;
  update(c);
  toast('Saved in the mockup');
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.matches('.composer-card input')) {
    e.preventDefault();
    const card = e.target.closest('.case');
    save(
      cases.find((c) => c.id === card.id),
      card,
    );
  }
});
document.addEventListener('input', (e) => {
  if (!e.target.matches('.composer-card input,.composer-card textarea')) return;
  const c = cases.find((c) => c.id === e.target.closest('.case').id);
  c.draft = e.target.value;
  const saveButton = e.target.closest('.composer-card').querySelector('.send');
  if (c.composer !== 'note')
    saveButton.disabled = !c.draft.trim() || c.staleTask;
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-action]');
  if (!b || b.disabled) return;
  const card = b.closest('.case'),
    c = cases.find((c) => c.id === card.id),
    a = b.dataset.action,
    i = Number(b.dataset.index || 0);
  if (a === 'stats') {
    c.statsIndex = i;
    c.appScreen = 'stats';
  } else if (a === 'open-day') c.appScreen = 'today';
  else if (a === 'back') c.appScreen = null;
  else if (a === 'edit-task') {
    c.editIndex = i;
    c.composer = 'edit-task';
    c.draft = c.tasks[i].name;
  } else if (a === 'note') {
    c.composer = 'note';
    c.draft = c.note || '';
  } else if (a === 'add-tasks') {
    c.composer = 'task';
    c.draft = '';
  } else if (a === 'habit-status') {
    const states = ['pending', 'done', 'missed', 'skipped'];
    c.routines[i][1] = states[(states.indexOf(c.routines[i][1]) + 1) % 4];
  } else if (a === 'task-status') {
    if (c.tasks[i].late && !c.tasks[i].done) c.tasks.splice(i, 1);
    else c.tasks[i].done = !c.tasks[i].done;
  } else if (a === 'save') {
    save(c, card);
    return;
  } else if (a === 'close-composer') {
    const baseline =
      c.composer === 'note'
        ? c.note || ''
        : c.composer === 'edit-task'
          ? c.tasks[c.editIndex ?? 0]?.name || ''
          : '';
    if (draftValue(c) !== baseline && !confirm('Discard unsaved text?')) return;
    c.composer = null;
    c.draft = undefined;
  } else if (a === 'keep-mine') {
    c.noteConflict = false;
    c.note = c.draft ?? c.note;
    c.composer = null;
    c.draft = undefined;
  } else if (a === 'load-newer') {
    c.noteConflict = false;
    c.note = 'Newer note from sync';
    c.draft = c.note;
  } else {
    toast(
      a === 'add-routines'
        ? 'Opens the routine editor in the app'
        : 'Past and future date examples are in W03 and W04',
    );
    return;
  }
  update(c);
});
document.getElementById('labels').onclick = () => {
  document.body.classList.toggle('show-parts');
  document.getElementById('labels').textContent =
    document.body.classList.contains('show-parts')
      ? 'Hide labels'
      : 'Show labels';
};
render();
