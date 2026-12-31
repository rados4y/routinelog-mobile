import { expect, test } from '@playwright/test';
import { openApp } from './helpers';

test('unfinished tasks survive later days with an overdue mark, postpone to tomorrow and retain one original record', async ({
  page,
}) => {
  await openApp(page);
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  const input = page.getByRole('textbox', {
    name: 'Task description',
    exact: true,
  });
  await input.fill('Carry this forward');
  await input.press('Enter');
  const row = page
    .locator('[data-testid^="task-"]')
    .filter({ hasText: 'Carry this forward' });
  const id = (await row.getAttribute('data-testid'))!.slice('task-'.length);
  await page.clock.setSystemTime(new Date('2026-11-05T12:00:00Z'));
  await page.reload();
  await expect(row.getByText('3d late', { exact: true })).toBeVisible();
  await expect(row.getByRole('checkbox')).toBeEnabled();
  await expect(page.getByTestId('strip-task-missed-2026-11-02')).toBeVisible();
  await page.goto(
    `/widget-open?focus=task&date=2026-11-05&taskId=${encodeURIComponent(id)}`,
  );
  await expect(input).toHaveValue('Carry this forward');
  await input.fill('Carried and edited');
  await input.press('Enter');
  const edited = page.getByTestId(`task-${id}`);
  await expect(edited).toContainText('Carried and edited');
  await expect(edited.getByText('3d late', { exact: true })).toBeVisible();
  await edited
    .getByRole('button', { name: 'Edit task: Carried and edited', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Postpone → Fri 6', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: /^Postpone →/ }).click();
  await expect(edited).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Friday 6 November', exact: true })
    .click();
  await expect(edited).toHaveCount(1);
  await expect(edited.getByRole('checkbox')).toBeDisabled();
  await expect(edited.getByText('3d late', { exact: true })).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Undo postpone', exact: true })
    .click();
  await expect(edited.getByText('3d late', { exact: true })).toBeVisible();
  await page.goto('/widget-open?focus=note&date=2026-11-05');
  // Completion removes a carried row from this later-day view.
  await edited.getByRole('checkbox').click();
  await expect(edited).toHaveCount(0);
  await page.reload();
  await expect(edited).toHaveCount(0);
  await page.goto('/widget-open?focus=note&date=2026-11-02');
  await expect(edited.getByRole('checkbox')).toBeChecked();
  await edited.getByRole('checkbox').uncheck();
  await page.goto('/widget-open?focus=note&date=2026-11-05');
  await expect(edited.getByText('3d late', { exact: true })).toBeVisible();
  await expect(page.locator('[data-testid^="task-"]')).toHaveCount(1);
  const records = await page.evaluate(() =>
    Object.keys(localStorage)
      .filter((key) => key.startsWith('@routinelog/v1/task/'))
      .map((key) => JSON.parse(localStorage.getItem(key)!).data),
  );
  expect(records).toHaveLength(1);
  expect(records[0]).toMatchObject({
    id,
    date: '2026-11-02',
    done: false,
    description: 'Carried and edited',
  });
  await page.screenshot({
    path: 'test-results/overdue-tasks-today.png',
    fullPage: true,
  });
  await edited
    .getByRole('button', { name: 'Edit task: Carried and edited', exact: true })
    .click();
  await page.getByRole('button', { name: 'Delete task', exact: true }).click();
  await page
    .getByRole('button', { name: 'Confirm delete task', exact: true })
    .click();
  await page.reload();
  await expect(edited).toHaveCount(0);
});
