import { expect, test, type Locator } from '@playwright/test';
import { openApp } from './helpers';

async function checkSeparators(rows: Locator) {
  const count = await rows.count();
  for (let index = 0; index < count; index++) {
    await expect(rows.nth(index)).toHaveCSS(
      'border-bottom-width',
      index < count - 1 ? '1px' : '0px',
    );
  }
}

test('routine lists recalculate separators after filtering to one or zero visible rows', async ({
  page,
}) => {
  await openApp(page);
  const todayRows = page.locator('[data-testid^="occurrence-"]');
  await expect(todayRows.first()).toBeVisible();
  expect(await todayRows.count()).toBeGreaterThan(1);
  await checkSeparators(todayRows);
  await page
    .getByRole('button', { name: 'Search routines', exact: true })
    .click();
  const search = page.getByRole('textbox', {
    name: 'Search routines',
    exact: true,
  });
  await search.fill('Piotrkiem');
  await expect(todayRows).toHaveCount(1);
  await checkSeparators(todayRows);
  await search.fill('No matching routine');
  await expect(todayRows).toHaveCount(0);
  await search.fill('');
  await checkSeparators(todayRows);
  await page.goto('/routines');
  const routineRows = page.locator('[data-testid^="routine-"]');
  await expect(routineRows).toHaveCount(5);
  await checkSeparators(routineRows);
  await search.fill('Piotrkiem');
  await expect(routineRows).toHaveCount(1);
  await checkSeparators(routineRows);
});

test('task separators handle single, multiple, expanded and deleted rows', async ({
  page,
}) => {
  await openApp(page);
  const rows = page
    .locator('[data-testid^="task-"]')
    .filter({ has: page.getByRole('checkbox') });
  await expect(rows).toHaveCount(0);
  for (const description of ['First task', 'Second task']) {
    await page.getByRole('button', { name: 'Add task', exact: true }).click();
    const input = page.getByRole('textbox', {
      name: 'Task description',
      exact: true,
    });
    await input.fill(description);
    await input.press('Enter');
    await expect(
      page.getByRole('button', {
        name: `Edit task: ${description}`,
        exact: true,
      }),
    ).toBeVisible();
    await checkSeparators(rows);
  }
  await expect(rows).toHaveCount(2);
  await page
    .getByRole('button', { name: 'Edit task: First task', exact: true })
    .click();
  await checkSeparators(rows);
  await page.getByRole('button', { name: 'Delete task', exact: true }).click();
  await page
    .getByRole('button', { name: 'Confirm delete task', exact: true })
    .click();
  await expect(rows).toHaveCount(1);
  await checkSeparators(rows);
  await page.reload();
  await expect(rows).toHaveCount(1);
  await checkSeparators(rows);
});
