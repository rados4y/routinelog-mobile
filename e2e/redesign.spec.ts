import { expect, test } from '@playwright/test';
import { openApp } from './helpers';

test('approved compact screens retain navigation, progressive editing and keyboard-size touch targets', async ({
  page,
}) => {
  await openApp(page);
  await page.getByRole('button', { name: 'Add task', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Task description', exact: true })
    .fill('Book a dentist appointment');
  await page
    .getByRole('textbox', { name: 'Task description', exact: true })
    .press('Enter');
  await page
    .getByRole('button', { name: 'Add or edit daily note', exact: true })
    .click();
  await page
    .getByRole('textbox', { name: 'Daily note for 2026-11-02', exact: true })
    .fill(
      'A little progress today.\nRemember to take a walk and call the dentist.',
    );
  await page
    .getByRole('button', { name: 'Done editing note', exact: true })
    .click();
  for (const width of [360, 393]) {
    await page.setViewportSize({ width, height: width === 360 ? 740 : 851 });
    for (const route of [
      '/',
      '/routines',
      '/notes',
      '/insights',
      '/settings',
      '/notion',
      '/routine-editor',
    ]) {
      await page.goto(route);
      await expect(page.getByRole('heading').first()).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: `test-results/redesign-${route.replaceAll('/', '') || 'today'}-${width}.png`,
      });
    }
  }
  await page
    .getByRole('button', { name: 'Set frequency', exact: true })
    .click();
  await page.screenshot({ path: 'test-results/redesign-frequency-393.png' });
  await page
    .getByRole('button', { name: 'Cancel frequency', exact: true })
    .click();
  await page.goto('/routines');
  const row = page.getByTestId('routine-preset-book');
  await expect(
    row.getByRole('button', { name: /^Open calendar:/ }),
  ).toHaveCount(0);
  await expect(
    row.getByRole('button', { name: /^Edit routine:/ }),
  ).toBeVisible();
  await row.getByRole('button', { name: /^Routine overview:/ }).click();
  await expect(
    row.getByRole('button', { name: /^Open calendar:/ }),
  ).toBeVisible();
  await row.getByRole('button', { name: /^Open calendar:/ }).click();
  await page.screenshot({ path: 'test-results/redesign-calendar-393.png' });
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await row.getByRole('button', { name: /^Edit routine:/ }).click();
  await expect(page.getByLabel('Start date', { exact: true })).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Set frequency', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: /^Icon ·/ }).click();
  await page.getByLabel('Custom emoji icon', { exact: true }).fill('🌱');
  await page.getByRole('button', { name: /^Icon ·/ }).click();
  await page.getByRole('button', { name: 'Save routine', exact: true }).click();
  await row.getByRole('button', { name: /^Edit routine:/ }).click();
  await page.getByRole('button', { name: /^Icon ·/ }).click();
  await expect(
    page.getByLabel('Custom emoji icon', { exact: true }),
  ).toHaveValue('🌱');
});

test('note editing replaces its preview and Done restores it without losing autosaved text', async ({
  page,
}) => {
  await openApp(page);
  const card = page.getByTestId('daily-note-2026-11-02');
  await page
    .getByRole('button', { name: 'Add or edit daily note', exact: true })
    .click();
  await expect(
    card.getByRole('button', { name: 'Daily note details', exact: true }),
  ).toHaveCount(0);
  const input = card.getByRole('textbox');
  await input.fill('Redesign note\nSecond line');
  await expect(card).toContainText('Saved on device');
  await card
    .getByRole('button', { name: 'Done editing note', exact: true })
    .click();
  await expect(input).toHaveCount(0);
  await expect(
    card.getByRole('button', { name: 'Daily note details', exact: true }),
  ).toContainText('Redesign note');
  await page.reload();
  await expect(card).toContainText('Redesign note');
});

test('agreed compact routine, notes and editor layouts retain reachable controls at both phone widths', async ({
  page,
}) => {
  await openApp(page, '/routines');
  for (const width of [360, 393]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/routines');
    const rows = page.locator('[data-testid^="routine-"]');
    await expect(rows).toHaveCount(5);
    for (const row of await rows.all()) {
      const bounds = await row.boundingBox();
      expect(bounds!.height).toBeLessThanOrEqual(64);
      await expect(
        row.getByRole('button', { name: /^Edit routine:/ }),
      ).toBeInViewport();
    }
    await expect(
      page.getByRole('button', { name: 'Add routine', exact: true }),
    ).toBeInViewport();
    await page
      .getByRole('button', { name: 'Add routine', exact: true })
      .click();
    const save = page.getByRole('button', {
      name: 'Save routine',
      exact: true,
    });
    const cancel = page.getByRole('button', { name: 'Cancel', exact: true });
    await expect(save).toBeInViewport();
    await expect(cancel).toBeInViewport();
    const saveBounds = await save.boundingBox(),
      cancelBounds = await cancel.boundingBox();
    expect(Math.abs(saveBounds!.y - cancelBounds!.y)).toBeLessThan(2);
    await page.goto('/notes');
    await page
      .getByRole('button', { name: "Write today's note", exact: true })
      .click();
    await page
      .getByRole('textbox', { name: 'Daily note for 2026-11-02', exact: true })
      .fill('Compact note\nStill fully editable');
    await expect(page.getByTestId('daily-note-2026-11-02')).toContainText(
      'Saved on device',
    );
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    const note = page.getByTestId('note-entry-2026-11-02');
    await expect(note).toBeInViewport();
    expect((await note.boundingBox())!.height).toBeLessThanOrEqual(84);
    await note.click();
    await expect(
      page.getByRole('textbox', {
        name: 'Daily note for 2026-11-02',
        exact: true,
      }),
    ).toHaveValue('Compact note\nStill fully editable');
    await page.getByRole('button', { name: 'Close', exact: true }).click();
  }
});
