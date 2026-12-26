import { expect, test } from '@playwright/test';
import { openApp } from './helpers';

test('Today + accepts Enter, ignores empty input, persists once, and edits with Enter', async ({
  page,
}) => {
  await openApp(page);
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  const input = page.getByRole('textbox', {
    name: 'Task description',
    exact: true,
  });
  await expect(input).toBeFocused();
  await input.fill('   ');
  await input.press('Enter');
  await expect(input).toBeVisible();
  await expect(page.locator('[data-testid^="task-task-"]')).toHaveCount(0);
  await input.fill('Keyboard task');
  await input.press('Enter');
  await page.keyboard.press('Enter');
  const task = page.getByRole('button', {
    name: 'Edit task: Keyboard task',
    exact: true,
  });
  await expect(task).toHaveCount(1);
  await page.reload();
  await expect(task).toBeVisible();
  await task.click();
  await input.fill('Edited with Enter');
  await input.press('Enter');
  await expect(
    page.getByRole('button', {
      name: 'Edit task: Edited with Enter',
      exact: true,
    }),
  ).toBeVisible();
  await expect(task).toHaveCount(0);
});

test('widget + opens Daily with its task field focused; Enter saves there on the displayed date', async ({
  page,
}) => {
  await openApp(page, '/widget-open?focus=new-task&date=2026-11-03');
  const input = page.getByRole('textbox', {
    name: 'Task description',
    exact: true,
  });
  await expect(input).toBeFocused();
  await expect(
    page.getByRole('heading', { name: 'Today', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('tab', { name: 'Today', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Add task', exact: true }),
  ).toHaveCount(0);
  await page.screenshot({ path: 'test-results/widget-task-entry-daily.png' });
  await input.fill('Task from widget');
  await input.press('Enter');
  await expect(input).toHaveCount(0);
  const task = page.getByRole('button', {
    name: 'Edit task: Task from widget',
    exact: true,
  });
  await expect(task).toHaveCount(1);
  await expect(
    page.getByRole('checkbox', {
      name: 'Task status: Task from widget',
      exact: true,
    }),
  ).toBeDisabled();
  await page.reload();
  await page.goto('/widget-open?focus=note&date=2026-11-03');
  await expect(task).toBeVisible();
  // An old rendered widget URI must also focus the inline Daily editor.
  await page.goto('/widget-add-task?date=2026-11-02');
  await expect(input).toBeFocused();
  await expect(
    page.getByRole('heading', { name: 'Today', exact: true }),
  ).toBeVisible();
  await input.fill('Second quick entry');
  await input.press('Enter');
  await expect(
    page.getByRole('button', {
      name: 'Edit task: Second quick entry',
      exact: true,
    }),
  ).toBeVisible();
  await page.goto('/widget-add-task?date=2026-11-01');
  await expect(input).toHaveCount(0);
  await expect(page.getByRole('alert')).toContainText(
    'Select today or a future day',
  );
  await page.goto('/widget-add-task?date=bad');
  await expect(input).toHaveCount(0);
  await page.goto('/widget-open?focus=new-task&date=2026-11-01');
  await expect(
    page.getByRole('heading', { name: 'Today', exact: true }),
  ).toBeVisible();
  await expect(input).toHaveCount(0);
  await expect(page.getByRole('alert')).toContainText(
    'Select today or a future day',
  );
});

test('a failed Enter save retains the quick-entry draft and can be retried without duplicates', async ({
  page,
}) => {
  await openApp(page, '/widget-add-task?date=2026-11-02');
  const input = page.getByRole('textbox', {
    name: 'Task description',
    exact: true,
  });
  await input.fill('Preserve this draft');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith('@routinelog/v1/task/'))
        throw new Error('Simulated disk failure');
      original.call(this, key, value);
    };
    Object.defineProperty(window, 'restoreTaskStorage', {
      value: () => {
        Storage.prototype.setItem = original;
      },
      configurable: true,
    });
  });
  await input.press('Enter');
  await expect(
    page.getByText(
      'Could not save this task. Your text is still here. Try again.',
      { exact: true },
    ),
  ).toBeVisible();
  await expect(input).toHaveValue('Preserve this draft');
  await page.evaluate(() => {
    (
      window as Window & { restoreTaskStorage?: () => void }
    ).restoreTaskStorage?.();
  });
  await input.press('Enter');
  await expect(input).toHaveCount(0);
  await expect(
    page.getByRole('button', {
      name: 'Edit task: Preserve this draft',
      exact: true,
    }),
  ).toHaveCount(1);
});
