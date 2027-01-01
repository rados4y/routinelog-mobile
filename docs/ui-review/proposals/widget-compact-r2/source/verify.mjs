import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import prettier from 'prettier';
import {
  fileDigest,
  sourceDigest,
} from '../../../../../scripts/ui-review/files.mjs';
const root = fileURLToPath(new URL('../../../../../', import.meta.url));
const folder = path.join(root, 'docs/ui-review/proposals/widget-compact-r2');
const registryPath = path.join(root, 'docs/ui-review/registry.json');
const registry = JSON.parse(readFileSync(registryPath, 'utf8'));
const proposal = registry.proposals.find((p) => p.id === 'widget-compact-r2');
if (proposal.status !== 'pending-approval')
  throw new Error('Review revision is not pending');
const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox'],
});
try {
  const page = await browser.newPage({
    viewport: { width: 980, height: 1200 },
    deviceScaleFactor: 2,
  });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  const url = 'file://' + path.join(folder, 'index.html');
  await page.goto(url);
  assert.equal(await page.locator('.case').count(), 24);
  assert.equal(await page.locator('#W09').count(), 0);
  assert.equal(await page.locator('.expanded-actions').count(), 0);
  assert.equal(await page.getByRole('button', { name: /Postpone/ }).count(), 0);
  const t = page.locator('#W05 .task').first();
  const id = await t.getAttribute('data-task-id');
  const due = await t.getAttribute('data-due-date');
  await page
    .locator('#W05')
    .getByRole('button', { name: 'Edit task: Call the garage', exact: true })
    .click();
  const input = page
    .locator('#W05')
    .getByRole('textbox', { name: 'Task description', exact: true });
  assert.equal(await input.inputValue(), 'Call the garage');
  await input.fill('Garage task edited');
  await input.press('Enter');
  assert.equal(await page.locator('#W05 .composer-card').count(), 0);
  assert.equal(await page.locator('#W05 .task').count(), 3);
  assert.equal(
    await page.locator('#W05 .task').first().getAttribute('data-task-id'),
    id,
  );
  assert.equal(
    await page.locator('#W05 .task').first().getAttribute('data-due-date'),
    due,
  );
  await page
    .locator('#W05')
    .getByRole('button', { name: 'Garage task edited: pending', exact: true })
    .click();
  assert.equal(await page.locator('#W05 .task').count(), 2);
  assert.equal(await page.locator('#W05 .composer-card').count(), 0);
  await page
    .locator('#W07')
    .getByRole('textbox', { name: 'Task description', exact: true })
    .fill('Completed task edited');
  await page
    .locator('#W07')
    .getByRole('button', { name: 'Save task', exact: true })
    .click();
  assert.equal(await page.locator('#W07 .task.done').count(), 1);
  await page
    .locator('#W11')
    .getByRole('textbox', { name: 'Task description', exact: true })
    .fill('Past task edited');
  await page
    .locator('#W11')
    .getByRole('button', { name: 'Save task', exact: true })
    .click();
  assert.equal(
    await page.locator('#W11 .task').getAttribute('data-due-date'),
    '2026-12-29',
  );
  assert(await page.locator('#W11 .task .status').isDisabled());
  await page
    .locator('#W01')
    .getByRole('button', { name: 'Habit statistics: Daily rehub', exact: true })
    .click();
  assert(
    (await page.locator('#W01 .app-preview').textContent()).includes(
      'Last 30 days',
    ),
  );
  assert.equal(
    await page
      .locator('#W01 .habit')
      .first()
      .locator('.status')
      .getAttribute('data-state'),
    'pending',
  );
  await page
    .locator('#W01')
    .getByRole('button', { name: 'Back to widget preview', exact: true })
    .click();
  await page
    .locator('#W03')
    .getByRole('button', { name: 'Open Wed 30 Dec in app', exact: true })
    .click();
  assert.equal(
    await page.locator('#W03 .app-preview').getAttribute('data-app-date'),
    'Wed 30 Dec',
  );
  await page
    .locator('#W04')
    .getByRole('button', { name: 'Open Fri 1 Jan in app', exact: true })
    .click();
  assert.equal(
    await page.locator('#W04 .app-preview').getAttribute('data-app-date'),
    'Fri 1 Jan',
  );
  assert.equal(
    await page
      .locator('#W03 .status:not([disabled]),#W04 .status:not([disabled])')
      .count(),
    0,
  );
  await page
    .locator('#W14')
    .getByRole('textbox', { name: 'Note text', exact: true })
    .fill('Line one');
  await page
    .locator('#W14')
    .getByRole('textbox', { name: 'Note text', exact: true })
    .press('End');
  await page
    .locator('#W14')
    .getByRole('textbox', { name: 'Note text', exact: true })
    .press('Enter');
  assert(
    (
      await page
        .locator('#W14')
        .getByRole('textbox', { name: 'Note text', exact: true })
        .inputValue()
    ).includes('\n'),
  );
  await page
    .locator('#W14')
    .getByRole('button', { name: 'Save note', exact: true })
    .click();
  assert.equal(await page.locator('#W14 .composer-card').count(), 0);
  await page
    .locator('#W08')
    .getByRole('button', { name: 'Edit daily note', exact: true })
    .click();
  assert.equal(await page.locator('#W08 .composer-card').count(), 1);
  await page
    .locator('#W22')
    .getByRole('textbox', { name: 'Task description', exact: true })
    .fill('Retained draft');
  await page
    .locator('#W22')
    .getByRole('button', { name: 'Save task', exact: true })
    .click();
  assert.equal(
    await page
      .locator('#W22')
      .getByRole('textbox', { name: 'Task description', exact: true })
      .inputValue(),
    'Retained draft',
  );
  await page
    .locator('#W22')
    .getByRole('button', { name: 'Save task', exact: true })
    .click();
  assert.equal(await page.locator('#W22 .task').count(), 1);
  assert(
    (await page.locator('#W22 .task').textContent()).includes('Retained draft'),
  );
  assert(
    await page
      .locator('#W23')
      .getByRole('button', { name: 'Save task', exact: true })
      .isDisabled(),
  );
  await page
    .locator('#W24')
    .getByRole('textbox', { name: 'Note text', exact: true })
    .fill('My preserved note draft');
  await page
    .locator('#W24')
    .getByRole('button', { name: 'Save note', exact: true })
    .click();
  assert.equal(await page.locator('#W24 .composer-card').count(), 1);
  await page
    .locator('#W24')
    .getByRole('button', { name: 'Use my draft', exact: true })
    .click();
  assert.equal(
    await page.locator('#W24 .note-preview').textContent(),
    'My preserved note draft',
  );
  assert(
    (await page.locator('#W25 .app-preview').textContent()).includes(
      'no longer available',
    ),
  );
  await page.goto(url);
  // Four changed destinations, rendered from the single canonical review page.
  await page.addStyleTag({
    content:
      'main{max-width:none;padding:0}.sheet{margin:0;width:900px;border-radius:0;padding:22px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}',
  });
  await page.evaluate(() => {
    const summary = document.createElement('section');
    summary.className = 'sheet';
    summary.id = 'review-summary';
    summary.innerHTML =
      '<h2 class="sheet-title">Widget R2 · four direct destinations</h2><div class="grid"></div>';
    for (const id of ['W06', 'W14', 'W02', 'W21'])
      summary
        .querySelector('.grid')
        .appendChild(document.getElementById(id).cloneNode(true));
    document.querySelector('main').appendChild(summary);
  });
  const scratch = path.join(root, '..', 'work', 'widget-direct-actions-r2');
  mkdirSync(scratch, { recursive: true });
  await page
    .locator('#review-summary')
    .screenshot({ path: path.join(scratch, 'preview.png') });
  await page.goto(url);
  await page.setViewportSize({ width: 393, height: 851 });
  for (const id of ['W01', 'W03', 'W06', 'W14', 'W18', 'W22', 'W24']) {
    const dimensions = await page
      .locator('#' + id + ' .stage')
      .evaluate((el) => ({
        width: el.clientWidth,
        scrollWidth: el.scrollWidth,
      }));
    assert(dimensions.scrollWidth <= dimensions.width + 1, id + ' overflow');
  }
  assert.deepEqual(errors, []);
  proposal.sourceDigest = sourceDigest(root, proposal.sourceFiles);
  for (const artifact of proposal.artifacts)
    artifact.sha256 = fileDigest(root, artifact.path);
  writeFileSync(
    registryPath,
    await prettier.format(JSON.stringify(registry), { parser: 'json' }),
  );
  console.log(
    'Verified 24 R2 cases: direct edit overlays, statistics, selected-day navigation, status isolation, original task ID/date, retry/conflict handling and phone geometry.',
  );
} finally {
  await browser.close();
}
