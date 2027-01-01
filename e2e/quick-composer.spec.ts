import { expect, test } from '@playwright/test';
import { openApp } from './helpers';

test('widget task composer focuses, saves once with Enter, and closes over the app fallback', async ({
  page,
}) => {
  await openApp(page, '/compose?kind=task&date=2026-11-02');
  const composer = page.getByTestId('quick-composer');
  const input = composer.getByRole('textbox', {
    name: 'Task description',
    exact: true,
  });
  await expect(input).toBeFocused();
  await expect(composer).toBeInViewport();
  await input.fill('Composer task');
  await page.screenshot({ path: 'test-results/quick-task-overlay.png' });
  await input.press('Enter');
  await page.keyboard.press('Enter');
  await expect(composer).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Edit task: Composer task', exact: true }),
  ).toHaveCount(1);
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Edit task: Composer task', exact: true }),
  ).toBeVisible();
});
test('note composer edits the same dated note, supports newlines, and requires Save', async ({
  page,
}) => {
  await openApp(page, '/compose?kind=note&date=2026-11-01');
  const composer = page.getByTestId('quick-composer');
  const input = composer.getByRole('textbox', {
    name: 'Daily note for 2026-11-01',
    exact: true,
  });
  await expect(input).toBeFocused();
  await expect(
    composer.getByRole('button', { name: 'Save note', exact: true }),
  ).toBeDisabled();
  await input.fill('First line');
  await input.press('Enter');
  await input.pressSequentially('Second line');
  await expect(input).toHaveValue('First line\nSecond line');
  await page.screenshot({ path: 'test-results/quick-note-overlay.png' });
  await composer
    .getByRole('button', { name: 'Save note', exact: true })
    .click();
  await expect(composer).toHaveCount(0);
  await page.goto('/compose?kind=note&date=2026-11-01');
  await expect(input).toHaveValue('First line\nSecond line');
  await input.fill('Replaced note');
  await composer
    .getByRole('button', { name: 'Save note', exact: true })
    .click();
  await page.goto('/notes');
  await expect(page.getByTestId('note-entry-2026-11-01')).toContainText(
    'Replaced note',
  );
});
test('closing a typed composer confirms discard, and failed saves retain text for retry', async ({
  page,
}) => {
  await openApp(page, '/compose?kind=task&date=2026-11-03');
  const composer = page.getByTestId('quick-composer');
  const input = composer.getByRole('textbox', {
    name: 'Task description',
    exact: true,
  });
  await input.fill('Keep this text');
  await composer
    .getByRole('button', { name: 'Close composer', exact: true })
    .click();
  await expect(
    composer.getByText('Discard this unsaved text?', { exact: true }),
  ).toBeVisible();
  await composer
    .getByRole('button', { name: 'Keep editing', exact: true })
    .click();
  await expect(input).toHaveValue('Keep this text');
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith('@routinelog/v1/task/'))
        throw Error('Disk unavailable');
      original.call(this, key, value);
    };
    Object.defineProperty(window, 'restoreTaskDisk', {
      value: () => (Storage.prototype.setItem = original),
      configurable: true,
    });
  });
  await input.press('Enter');
  await expect(composer.getByRole('alert')).toContainText('Could not save');
  await expect(input).toHaveValue('Keep this text');
  await page.evaluate(() =>
    (window as Window & { restoreTaskDisk?: () => void }).restoreTaskDisk?.(),
  );
  await input.press('Enter');
  await expect(composer).toHaveCount(0);
  await page.goto('/widget-open?focus=day&date=2026-11-03');
  await expect(
    page.getByRole('button', {
      name: 'Edit task: Keep this text',
      exact: true,
    }),
  ).toBeVisible();
});
test('invalid links cannot write, and a deliberate note clear is confirmed', async ({
  page,
}) => {
  await openApp(page, '/compose?kind=task&date=2026-11-01');
  await expect(page.getByTestId('quick-composer')).toHaveCount(0);
  await expect(page.getByRole('alert')).toContainText('Select a valid date');
  await page.goto('/compose?kind=note&date=2026-11-02');
  const composer = page.getByTestId('quick-composer');
  const input = composer.getByRole('textbox', {
    name: 'Daily note for 2026-11-02',
    exact: true,
  });
  await input.fill('A note');
  await composer
    .getByRole('button', { name: 'Save note', exact: true })
    .click();
  await page.goto('/compose?kind=note&date=2026-11-02');
  await expect(input).toHaveValue('A note');
  await input.fill('');
  await composer
    .getByRole('button', { name: 'Save note', exact: true })
    .click();
  await expect(
    composer.getByText("Clear this day's note in the app and Notion?", {
      exact: true,
    }),
  ).toBeVisible();
  await composer
    .getByRole('button', { name: 'Confirm clear note', exact: true })
    .click();
  await expect(composer).toHaveCount(0);
  await page.goto('/notes');
  await expect(page.getByTestId('note-entry-2026-11-02')).toHaveCount(0);
});

test('existing task overlay edits a completed historical record, preserving date and Done without a duplicate', async ({
  page,
}) => {
  await openApp(page, '/compose?kind=task&date=2026-11-02');
  const composer = page.getByTestId('quick-composer');
  const input = composer.getByRole('textbox', {
    name: 'Task description',
    exact: true,
  });
  await input.fill('Original task');
  await input.press('Enter');
  await page
    .getByRole('checkbox', { name: 'Task status: Original task', exact: true })
    .click();
  const record = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((key) =>
      key.startsWith('@routinelog/v1/task/'),
    )!;
    return JSON.parse(localStorage.getItem(key)!).data as {
      id: string;
      date: string;
      done: boolean;
    };
  });
  await page.clock.setSystemTime(new Date('2026-11-03T12:00:00Z'));
  await page.goto(
    `/compose?kind=task&date=${record.date}&taskId=${encodeURIComponent(record.id)}`,
  );
  await expect(input).toHaveValue('Original task');
  await expect(composer.getByRole('button', { name: /Postpone/ })).toHaveCount(
    0,
  );
  await input.fill('Edited completed task');
  await input.press('Enter');
  await expect(composer).toHaveCount(0);
  await page.goto('/widget-open?focus=day&date=2026-11-02');
  await expect(
    page.getByRole('checkbox', {
      name: 'Task status: Edited completed task',
      exact: true,
    }),
  ).toBeChecked();
  await page.goto('/widget-open?focus=day&date=2026-11-03');
  await expect(
    page.getByRole('button', {
      name: 'Edit task: Edited completed task',
      exact: true,
    }),
  ).toHaveCount(0);
  const saved = await page.evaluate(() =>
    Object.keys(localStorage)
      .filter((key) => key.startsWith('@routinelog/v1/task/'))
      .map(
        (key) =>
          JSON.parse(localStorage.getItem(key)!).data as {
            id: string;
            date: string;
            done: boolean;
            description: string;
          },
      ),
  );
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({
    id: record.id,
    date: record.date,
    done: record.done,
    description: 'Edited completed task',
  });
  await page.goto(`/compose?kind=task&date=${record.date}&taskId=deleted`);
  await expect(composer.getByRole('alert')).toContainText(
    'no longer available',
  );
  await expect(
    composer.getByRole('button', { name: 'Save task', exact: true }),
  ).toBeDisabled();
});
