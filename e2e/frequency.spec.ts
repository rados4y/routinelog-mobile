import { expect, test } from '@playwright/test';
import { openApp } from './helpers';

test('reference cards, calendar, statistics and search use real routines', async ({
  page,
}) => {
  await openApp(page, '/routines');
  const cards = page.locator('[data-testid^="routine-"]');
  await expect(cards).toHaveCount(5);
  await expect(cards.first()).toContainText('Book: umysł ponad nastrojem');
  await page.screenshot({ path: 'test-results/routines-reference.png' });
  await page
    .getByRole('textbox', { name: 'Search routines', exact: true })
    .fill('Piotrkiem');
  await expect(cards).toHaveCount(1);
  await page
    .getByRole('textbox', { name: 'Search routines', exact: true })
    .fill('');
  await expect(cards).toHaveCount(5);
  await cards
    .first()
    .getByRole('button', { name: /^Routine overview:/ })
    .click();
  await page
    .getByRole('button', {
      name: 'Open calendar: Book: umysł ponad nastrojem',
      exact: true,
    })
    .click();
  await expect(
    page.getByRole('button', { name: 'Previous month', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Previous month', exact: true })
    .click();
  await expect(page.getByText('October 2026', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page
    .getByRole('button', {
      name: 'Insights: Book: umysł ponad nastrojem',
      exact: true,
    })
    .click();
  await expect(page.getByText('Last 30 days', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
});

test('only four frequencies are offered; selected-day targets and completion intervals persist with cancel support', async ({
  page,
}) => {
  await openApp(page, '/routines');
  await page.getByRole('button', { name: 'Add routine', exact: true }).click();
  await page
    .getByLabel('Routine name', { exact: true })
    .fill('Four frequencies');
  await page
    .getByRole('button', { name: 'Set frequency', exact: true })
    .click();
  await expect(page.getByRole('radio')).toHaveCount(4);
  for (const name of [
    'Daily',
    'Selected days',
    'Times per selected days',
    'Every X days',
  ])
    await expect(page.getByRole('radio', { name, exact: true })).toBeVisible();
  await expect(
    page.getByRole('switch', { name: 'Flexible', exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole('radio', { name: 'Times per selected days', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Sat', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: 'Sun', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Number of completions', { exact: true }).fill('3');
  await expect(
    page.getByRole('button', { name: 'Confirm frequency', exact: true }),
  ).toBeDisabled();
  await page.getByLabel('Number of completions', { exact: true }).fill('1');
  await page
    .getByRole('button', { name: 'Confirm frequency', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Set frequency', exact: true }),
  ).toContainText('Sat, Sun');
  await page
    .getByRole('button', { name: 'Set frequency', exact: true })
    .click();
  await page.getByRole('radio', { name: 'Every X days', exact: true }).click();
  await page.getByLabel('Interval in days', { exact: true }).fill('15');
  await page
    .getByRole('button', { name: 'Confirm frequency', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Set frequency', exact: true }),
  ).toContainText('Every 15 days');
  await page
    .getByRole('button', { name: 'Set frequency', exact: true })
    .click();
  await page.getByRole('radio', { name: 'Daily', exact: true }).click();
  await page
    .getByRole('button', { name: 'Cancel frequency', exact: true })
    .click();
  await expect(
    page.getByRole('button', { name: 'Set frequency', exact: true }),
  ).toContainText('Every 15 days');
  await page.getByRole('button', { name: 'Save routine', exact: true }).click();
  await page.reload();
  await expect(
    page
      .locator('[data-testid^="routine-"]')
      .filter({ hasText: 'Four frequencies' }),
  ).toContainText('Every 15 days');
});

test('Today marks only suggested habits with an icon and respects completion intervals', async ({
  page,
}) => {
  await openApp(page);
  await expect(
    page
      .getByTestId('occurrence-preset-parents')
      .getByTestId('suggested-priority'),
  ).toHaveCount(0);
  await expect(page.getByTestId('occurrence-preset-parents')).not.toContainText(
    'Must',
  );
  await expect(
    page.getByTestId('occurrence-preset-dog').getByTestId('suggested-priority'),
  ).toBeVisible();
  await expect(page.getByTestId('occurrence-preset-dog')).not.toContainText(
    'Should',
  );
  const optionalRow = page.getByTestId('occurrence-preset-dog');
  const marker = optionalRow.getByTestId('suggested-priority');
  const name = optionalRow.getByTestId('habit-name');
  const markerBounds = await marker.boundingBox();
  const nameBounds = await name.boundingBox();
  expect(markerBounds!.x + markerBounds!.width).toBeLessThanOrEqual(
    nameBounds!.x,
  );
  await expect(optionalRow.getByTestId('habit-icon')).toHaveCSS(
    'background-color',
    'rgb(146, 118, 207)',
  );
  await expect(
    page.getByTestId('occurrence-preset-parents').getByTestId('habit-icon'),
  ).toHaveCSS('background-color', 'rgb(52, 173, 139)');
  await page.screenshot({
    path: 'test-results/today-frequency-priorities.png',
  });
  await page.getByRole('tab', { name: 'Routines', exact: true }).click();
  await page.getByRole('button', { name: 'Add routine', exact: true }).click();
  await page
    .getByLabel('Routine name', { exact: true })
    .fill('Every three days');
  await page
    .getByRole('button', { name: 'Set frequency', exact: true })
    .click();
  await page.getByRole('radio', { name: 'Every X days', exact: true }).click();
  await page.getByLabel('Interval in days', { exact: true }).fill('3');
  await page.screenshot({ path: 'test-results/frequency-simplified.png' });
  await page
    .getByRole('button', { name: 'Confirm frequency', exact: true })
    .click();
  await page.screenshot({
    path: 'test-results/editor-no-checklist.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Save routine', exact: true }).click();
  await page.getByRole('tab', { name: 'Today', exact: true }).click();
  const row = page
    .locator('[data-testid^="occurrence-"]')
    .filter({ hasText: 'Every three days' });
  await expect(row.getByTestId('suggested-priority')).toHaveCount(0);
  await expect(row.getByRole('checkbox')).toHaveAccessibleName(
    /Priority: Must/,
  );
  await row.getByRole('checkbox').click();
  await expect(row.getByRole('checkbox')).toBeChecked();
  await page.clock.setSystemTime(new Date('2026-11-03T12:00:00Z'));
  await page.reload();
  await expect(row).toHaveCount(0);
  await page.clock.setSystemTime(new Date('2026-11-05T12:00:00Z'));
  await page.reload();
  await expect(row.getByTestId('suggested-priority')).toHaveCount(0);
  await expect(row.getByRole('checkbox')).toHaveAccessibleName(
    /Priority: Must/,
  );
  await page.clock.setSystemTime(new Date('2026-11-07T12:00:00Z'));
  await page.reload();
  await expect(row.getByTestId('suggested-priority')).toHaveCount(0);
  await expect(row.getByRole('checkbox')).toHaveAccessibleName(
    /Priority: Must/,
  );
  await row.getByRole('checkbox').click();
  await expect(row.getByRole('checkbox')).toBeChecked();
  await page.clock.setSystemTime(new Date('2026-11-08T12:00:00Z'));
  await page.reload();
  await expect(row).toHaveCount(0);
});

test('selected-day weekly target is Should on Saturday, Must on Sunday, and rests after completion', async ({
  page,
}) => {
  await openApp(page, '/routines');
  await page.getByRole('button', { name: 'Add routine', exact: true }).click();
  await page.getByLabel('Routine name', { exact: true }).fill('Weekend goal');
  await page
    .getByRole('button', { name: 'Set frequency', exact: true })
    .click();
  await page
    .getByRole('radio', { name: 'Times per selected days', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Confirm frequency', exact: true })
    .click();
  await page.getByRole('button', { name: 'Save routine', exact: true }).click();
  await page.clock.setSystemTime(new Date('2026-11-07T12:00:00Z'));
  await page.goto('/');
  const row = page
    .locator('[data-testid^="occurrence-"]')
    .filter({ hasText: 'Weekend goal' });
  await expect(row.getByTestId('suggested-priority')).toBeVisible();
  await page.clock.setSystemTime(new Date('2026-11-08T12:00:00Z'));
  await page.reload();
  await expect(row.getByTestId('suggested-priority')).toHaveCount(0);
  await expect(row.getByRole('checkbox')).toHaveAccessibleName(
    /Priority: Must/,
  );
  const requiredTint = await row
    .getByTestId('habit-icon')
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  await row.getByRole('checkbox').click();
  await expect(row.getByRole('checkbox')).toBeChecked();
  await page.clock.setSystemTime(new Date('2026-11-14T12:00:00Z'));
  await page.reload();
  await expect(row.getByTestId('suggested-priority')).toBeVisible();
  await expect(row.getByTestId('habit-icon')).toHaveCSS(
    'background-color',
    'rgb(146, 118, 207)',
  );
  await row.getByRole('checkbox').click();
  await expect(row.getByRole('checkbox')).toBeChecked();
  await expect(row.getByTestId('suggested-priority')).toHaveCount(0);
  await expect(row.getByTestId('habit-icon')).toHaveCSS(
    'background-color',
    requiredTint,
  );
  await page.clock.setSystemTime(new Date('2026-11-15T12:00:00Z'));
  await page.reload();
  await expect(row).toHaveCount(0);
});
