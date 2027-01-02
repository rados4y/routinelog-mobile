import { expect, test } from '@playwright/test';
import { openApp } from './helpers';

test('optional corner diamond yields to results and disappears when the weekly target becomes required', async ({
  page,
}) => {
  await openApp(page);
  const row = page.getByTestId('occurrence-preset-dog');
  await expect(row.getByTestId('suggested-priority')).toBeVisible();
  await expect(row.locator('svg path[fill="#9276cf"]')).toBeVisible();
  for (let i = 0; i < 3; i++) {
    await row.getByRole('checkbox').click();
    await expect(row.getByTestId('suggested-priority')).toHaveCount(0);
  }
  await row.getByRole('checkbox').click();
  await expect(row.getByTestId('suggested-priority')).toBeVisible();
  await page.clock.setSystemTime(new Date('2026-11-08T12:00:00Z'));
  await page.reload();
  await expect(row).toBeVisible();
  await expect(row.getByTestId('suggested-priority')).toHaveCount(0);
  await expect(row.locator('svg circle[cx="14"]')).toHaveAttribute(
    'stroke',
    '#8b96a4',
  );
});

for (const width of [360, 393]) {
  test(`long overdue task uses the name area and keeps exact delay in editors at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 851 });
    await openApp(page);
    const description =
      'Zamontowanie kamery przy wejściu do garażu i sprawdzenie nagrywania nocnego';
    await page.getByRole('button', { name: 'Add task', exact: true }).click();
    const input = page.getByRole('textbox', {
      name: 'Task description',
      exact: true,
    });
    await input.fill(description);
    await input.press('Enter');
    await page.clock.setSystemTime(new Date('2026-11-05T12:00:00Z'));
    await page.reload();
    const row = page
      .locator('[data-testid^="task-"]')
      .filter({ has: page.getByRole('checkbox') });
    const id = (await row.getAttribute('data-testid'))!.slice('task-'.length);
    await expect(row.getByTestId('overdue-task-status')).toBeVisible();
    await expect(row.getByText('3d late')).toHaveCount(0);
    const name = row.getByText(description, { exact: true });
    const bounds = await name.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(width - 160);
    expect(bounds?.height).toBeGreaterThan(20);
    expect(bounds?.height).toBeLessThanOrEqual(40);
    await row
      .getByRole('button', { name: `Edit task: ${description}`, exact: true })
      .click();
    await expect(row.getByTestId('task-overdue-details')).toContainText(
      '3 days overdue · Due 2 Nov 2026',
    );
    await page.goto(
      `/compose?kind=task&date=2026-11-02&taskId=${encodeURIComponent(id)}`,
    );
    await expect(
      page.getByTestId('quick-composer').getByTestId('task-overdue-details'),
    ).toContainText('3 days overdue');
    await expect(input).toHaveValue(description);
  });
}
