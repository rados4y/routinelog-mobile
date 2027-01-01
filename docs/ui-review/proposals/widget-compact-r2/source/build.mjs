import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildSync } from 'esbuild';

const root = fileURLToPath(new URL('../../../../../', import.meta.url));
const folder = path.join(root, 'docs/ui-review/proposals/widget-compact-r2');
const registry = JSON.parse(
  readFileSync(path.join(root, 'docs/ui-review/registry.json'), 'utf8'),
);
if (
  !process.argv.includes('--check') &&
  registry.proposals.find((p) => p.id === 'widget-compact-r2')?.status !==
    'pending-approval'
)
  throw new Error('Review revision is not pending. Create a new revision.');
const css = ['base.css', 'styles.css']
  .map((name) => readFileSync(path.join(folder, 'source', name), 'utf8'))
  .join('\n');
const script = buildSync({
  entryPoints: [path.join(folder, 'source/browser.js')],
  bundle: true,
  write: false,
  platform: 'browser',
  format: 'iife',
  target: 'es2020',
  minify: true,
}).outputFiles[0].text.replaceAll('</script', '<\\/script');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RoutineLog · Widget direct actions · R2</title><style>${css}</style></head><body class="show-parts"><main><div class="eyebrow">RoutineLog · widget-compact-r2 · design proposal</div><h1>Tap the item. Go straight there.</h1><p class="intro">Tasks → prefilled edit overlay. Notes → note edit overlay. Habits → their statistics in the app. New header button → the displayed day in the app. Status controls stay separate. No widget Postpone or expanded action bars.</p><div class="legend-box">Review labels: <b>W1.openDay</b> open displayed day · <b>W2.routineRow</b> habit → statistics · <b>W4.taskRow</b> task → edit overlay · <b>W3.noteRow</b> note → edit overlay. <button id="labels">Hide labels</button><p>Click a name, checkbox, note or header button in any case. Sample data only; the app is unchanged. Keyboard and app destinations are illustrative. This is one interactive review page, without new PDF/deck exports.</p></div><nav class="review-nav" id="nav"></nav><p class="prototype-toast" id="toast" role="status"></p><div id="sheets"></div><p class="small-note">24 states · widget-compact-r2. W09 (widget Postpone/Undo) is retired; R1 remains history. Approval and implementation status are tracked in the review registry. Documentation consolidation is a separate recommendation and has not been applied.</p></main><script>${script}</script></body></html>`;
const output = path.join(folder, 'index.html');
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== html)
    throw new Error('R2 review is stale. Rebuild widget-compact-r2.');
} else writeFileSync(output, html);
console.log(
  'R2 interactive review is current: 24 scenarios, single HTML artifact.',
);
