import { chromium } from '@playwright/test';
import fs from 'node:fs';
import prettier from 'prettier';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sourceDigest, fileDigest } from './files.mjs';
import assert from 'node:assert/strict';
const root = fileURLToPath(new URL('../../../../../', import.meta.url));
const folder = path.join(root, 'docs/ui-review/proposals/widget-compact-r1/');
const registryPath = path.join(root, 'docs/ui-review/registry.json');
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const proposal = registry.proposals.find((p) => p.id === 'widget-compact-r1');
if (proposal.status !== 'pending-approval')
  throw new Error(
    'Approved artifacts are immutable. Create a new revision before rendering.',
  );
(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage({
    viewport: { width: 980, height: 1200 },
    deviceScaleFactor: 2,
  });
  const failures = [];
  page.on('pageerror', (err) => failures.push(err.message));
  await page.goto('file://' + folder + 'index.html');
  assert.equal(await page.locator('.case').count(), 20);
  await page.pdf({
    path: folder + 'RoutineLog-widget-use-cases.pdf',
    printBackground: true,
    preferCSSPageSize: true,
  });
  await page.emulateMedia({ media: 'screen' });
  await page.addStyleTag({
    content:
      'main{max-width:none;padding:0}.sheet{margin:0;width:900px;border-radius:0;padding:22px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}',
  });
  const names = [
    '01-habits-and-dates',
    '02-tasks-and-expanded-actions',
    '03-carry-forward-and-postpone',
    '04-notes-and-entry',
    '05-content-and-errors',
  ];
  for (let i = 0; i < names.length; i++)
    await page
      .locator('#sheet-' + (i + 1))
      .screenshot({ path: folder + names[i] + '.png' });
  await page.evaluate(() => {
    const summary = document.createElement('section');
    summary.className = 'sheet';
    summary.id = 'requested-examples';
    summary.innerHTML =
      '<h2 class="sheet-title">Your requested examples</h2><p class="sheet-description">Required / optional habits · missed past habit · no tasks · tapped task</p><div class="grid"></div>';
    for (const id of ['W01', 'W03', 'W08', 'W06'])
      summary
        .querySelector('.grid')
        .appendChild(document.getElementById(id).cloneNode(true));
    document.querySelector('main').appendChild(summary);
  });
  await page
    .locator('#requested-examples')
    .screenshot({ path: folder + 'requested-examples.png' });
  await page.goto('file://' + folder + 'index.html');
  // Priority and result cues.
  assert.equal(await page.locator('#W01 .habit').count(), 4);
  assert.equal(
    await page.locator('#W01 .habit').nth(0).locator('.diamond').count(),
    0,
  );
  assert.equal(
    await page.locator('#W01 .habit').nth(1).locator('.diamond').count(),
    1,
  );
  await page
    .locator('#W01')
    .getByRole('button', { name: 'Mobility 15 min: pending', exact: true })
    .click();
  assert.equal(
    await page.locator('#W01 .habit').nth(1).locator('.diamond').count(),
    0,
  );
  assert.equal(
    await page.locator('#W01 .section-head.routines .count').textContent(),
    '2/4',
  );
  for (const state of ['pending', 'done', 'missed', 'skipped'])
    await page
      .locator('#W01')
      .getByRole('button', { name: 'Daily rehub: ' + state, exact: true })
      .click();
  assert.equal(
    await page
      .locator('#W01 .habit')
      .nth(0)
      .locator('.status')
      .getAttribute('data-state'),
    'pending',
  );
  // Historical/future controls never mutate results.
  for (const id of ['W03', 'W04'])
    assert.equal(
      await page.locator('#' + id + ' .status:not([disabled])').count(),
      0,
    );
  assert.equal(
    await page.locator('#W03 .status[data-state="missed"]').count(),
    1,
  );
  assert.equal(
    await page.locator('#W03 .habit').nth(1).locator('.diamond').count(),
    1,
  );
  assert(
    await page
      .locator('#W03')
      .getByRole('button', { name: 'Add task', exact: true })
      .isDisabled(),
  );
  assert(
    await page
      .locator('#W04')
      .getByRole('button', { name: 'Add task', exact: true })
      .isEnabled(),
  );
  // Expansion is separate from task completion.
  assert.equal(await page.locator('#W06 .expanded-actions button').count(), 2);
  await page
    .locator('#W06')
    .getByRole('button', { name: 'Open task: Call the garage', exact: true })
    .click();
  assert.equal(await page.locator('#W06 .expanded-actions').count(), 0);
  await page
    .locator('#W06')
    .getByRole('button', { name: 'Open task: Call the garage', exact: true })
    .click();
  await page
    .locator('#W06')
    .getByRole('button', { name: 'Call the garage: pending', exact: true })
    .click();
  assert.equal(await page.locator('#W06 .task').count(), 1);
  assert.equal(await page.locator('#W07 .expanded-actions button').count(), 1);
  assert.equal(await page.locator('#W08 .task').count(), 0);
  assert.equal(await page.locator('#W08 .empty').textContent(), 'No tasks');
  // Undo restores the one carried row, keeping its late marker.
  await page
    .locator('#W09')
    .getByRole('button', { name: 'Undo', exact: true })
    .click();
  assert.equal(await page.locator('#W09 .task').count(), 1);
  assert.equal(await page.locator('#W09 .late').textContent(), '2d late');
  assert.equal(await page.locator('#W10 .task').count(), 0);
  assert.equal(await page.locator('#W11 .task.done').count(), 1);
  assert.equal(await page.locator('#W11 .late').count(), 0);
  assert.equal(await page.locator('#W12 .habit').count(), 0);
  assert.equal(await page.locator('#W13 .row').count(), 0);
  // Task Enter saves once; note Enter is a newline and Save commits it.
  await page
    .locator('#W15')
    .getByRole('textbox', { name: 'Task description', exact: true })
    .fill('Preview task');
  await page
    .locator('#W15')
    .getByRole('textbox', { name: 'Task description', exact: true })
    .press('Enter');
  assert.equal(await page.locator('#W15 .task').count(), 1);
  assert.equal(await page.locator('#W15 .composer-card').count(), 0);
  const note = page
    .locator('#W16')
    .getByRole('textbox', { name: 'Note text', exact: true });
  await note.fill('Line one');
  await note.press('End');
  await note.press('Enter');
  await note.press('L');
  assert((await note.inputValue()).includes('\n'));
  await page
    .locator('#W16')
    .getByRole('button', { name: 'Save note', exact: true })
    .click();
  assert.equal(await page.locator('#W16 .composer-card').count(), 0);
  assert(
    (await page.locator('#W16 .note-preview').textContent()).includes(
      'Line one',
    ),
  );
  // A long list scrolls without moving the date bar.
  const bar = await page.locator('#W17 .datebar').boundingBox();
  await page.locator('#W17 .content').evaluate((el) => {
    if (el.scrollHeight <= el.clientHeight)
      throw new Error('Expected overflow');
    el.scrollTop = el.scrollHeight;
  });
  const after = await page.locator('#W17 .datebar').boundingBox();
  assert.equal(after.y, bar.y);
  assert(
    await page.locator('#W17 .content').evaluate((el) => el.scrollTop > 0),
  );
  assert.equal(await page.locator('#W19 .row').count(), 0);
  assert.equal(await page.locator('#W20 .empty').count(), 0);
  assert(
    await page
      .locator('#W20')
      .getByRole('button', { name: 'Open RoutineLog', exact: true })
      .isVisible(),
  );
  // Phone geometry: content must stay within the widget's horizontal bounds.
  await page.setViewportSize({ width: 393, height: 851 });
  for (const id of ['W01', 'W03', 'W06', 'W08', 'W15', 'W18', 'W20']) {
    const measure = await page.locator('#' + id + ' .stage').evaluate((el) => ({
      width: el.clientWidth,
      scrollWidth: el.scrollWidth,
      height: el.clientHeight,
    }));
    assert.equal(measure.height, 360);
    assert(
      measure.scrollWidth <= measure.width + 1,
      id + ' horizontal overflow',
    );
  }
  assert.deepEqual(failures, []);
  proposal.sourceDigest = sourceDigest(root, proposal.sourceFiles);
  for (const artifact of proposal.artifacts)
    artifact.sha256 = fileDigest(root, artifact.path);
  fs.writeFileSync(
    registryPath,
    await prettier.format(JSON.stringify(registry), { parser: 'json' }),
  );
  console.log(
    'Verified 20 mockups; priority/results, date guards, task expansion/completion, Undo, task Enter, note Save, fixed-header scrolling and phone geometry. No browser errors.',
  );
  await browser.close();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
