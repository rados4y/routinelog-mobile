import { expect, test } from '@playwright/test';
import { openApp } from './helpers';

test('widget day, statistics and legacy view links preserve dates without changing results', async ({
  page,
}) => {
  await openApp(
    page,
    '/widget-open?focus=routine-stats&date=2026-11-02&routineId=preset-dog',
  );
  await expect(page.getByText('Last 30 days', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.goto(
    '/widget-open?focus=routine-stats&date=2026-11-02&routineId=removed',
  );
  await expect(page.getByRole('alert')).toContainText('no longer available');
  await page
    .getByRole('button', { name: 'Open Routines', exact: true })
    .click();
  for (const [date, text] of [
    ['2026-11-01', 'Sunday 1 November'],
    ['2026-11-03', 'Tuesday 3 November'],
  ]) {
    await page.goto(`/widget-open?focus=day&date=${date}`);
    await expect(page.getByText(text!, { exact: true })).toBeVisible();
    await expect(page).toHaveURL('http://127.0.0.1:5173/');
  }
  // Old installed RemoteViews may retain view-only links until the next refresh.
  await page.goto(
    '/widget-open?focus=routine&date=2026-11-02&routineId=preset-dog',
  );
  const row = page.getByTestId('occurrence-preset-dog');
  await expect(
    row.getByRole('button', { name: /^Routine details:/ }),
  ).toHaveAttribute('aria-expanded', 'true');
  await expect(row.getByRole('checkbox')).not.toBeChecked();
  await page.goto('/widget-open?focus=note&date=invalid');
  await expect(
    page.getByRole('button', { name: 'Daily note details', exact: true }),
  ).toBeVisible();
});

test('widget setup explains Android availability without breaking the browser preview', async ({
  page,
}) => {
  await openApp(page);
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page
    .getByRole('button', { name: 'Home-screen widget', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Add home-screen widget', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Today widget', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Home-screen widgets are available in the Android app.', {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.goto(
    '/widget-action?routineId=preset-dog&date=2026-11-02&expectedStatus=pending',
  );
  await expect(
    page.getByRole('heading', { name: 'Today', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByTestId('occurrence-preset-dog').getByRole('checkbox'),
  ).not.toBeChecked();
});

test('retired checklist deep links open Today without silently changing a result', async ({
  page,
}) => {
  await openApp(page);
  await page.goto(
    '/widget-action?routineId=preset-dog&date=2026-11-02&expectedStatus=pending',
  );
  const row = page.getByTestId('occurrence-preset-dog');
  await expect(row.getByRole('checkbox')).not.toBeChecked();
  await expect(
    page.getByRole('button', { name: 'Confirm completion', exact: true }),
  ).toHaveCount(0);
  await row.getByRole('checkbox').click();
  await expect(row.getByRole('checkbox')).toBeChecked();
});
