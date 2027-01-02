import { chromium } from 'playwright';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({
  viewport: { width: 393, height: 851 },
  deviceScaleFactor: 1,
});
await page.clock.install({ time: new Date('2026-11-02T12:00:00Z') });
const base = 'http://127.0.0.1:5173';
const output = 'docs/screens';
mkdirSync(output, { recursive: true });
const shot = async (name) => {
  await page.waitForTimeout(220);
  await page.screenshot({ path: `${output}/${name}.png` });
};
const go = async (route) => {
  await page.goto(base + route);
  await page.getByRole('heading').first().waitFor();
};
const button = (name) => page.getByRole('button', { name, exact: true });
await go('/');
await button('Add task').click();
const taskInput = page.getByRole('textbox', {
  name: 'Task description',
  exact: true,
});
await taskInput.fill('Collect the prescription');
await taskInput.press('Enter');
await button('Add or edit daily note').click();
await page
  .getByRole('textbox', { name: 'Daily note for 2026-11-02', exact: true })
  .fill('A little progress today.\nRemember to call the dentist.');
await page.getByText('Saved on device', { exact: true }).waitFor();
await button('Done editing note').click();
await shot('today');
await button('Edit task: Collect the prescription').click();
await taskInput.waitFor();
await shot('task-edit');
await button('Close').click();
await button('Add or edit daily note').click();
await shot('note-edit');
await button('Done editing note').click();
for (const [id, taps] of [
  ['preset-piotrek', 1],
  ['preset-parents', 2],
  ['preset-pawel', 3],
]) {
  const row = page.getByTestId(`occurrence-${id}`);
  if (await row.count())
    for (let i = 0; i < taps; i++) await row.getByRole('checkbox').click();
}
await shot('today-results');
await button('Choose date').click();
await page
  .getByRole('button', { name: 'Previous month', exact: true })
  .waitFor();
await shot('date-picker');
await button('Close').click();
for (const route of [
  '/routines',
  '/notes',
  '/insights',
  '/settings',
  '/notion',
  '/routine-editor',
]) {
  await go(route);
  await shot(route.slice(1).replace('routine-editor', 'editor'));
}
await button('Set frequency').click();
await page.getByRole('radio', { name: 'Daily', exact: true }).waitFor();
await shot('frequency');
await button('Cancel frequency').click();
await go('/routines');
const card = page.getByTestId('routine-preset-book');
await card.getByRole('button', { name: /^Routine overview:/ }).click();
await shot('routine-expanded');
await card.getByRole('button', { name: /^Open calendar:/ }).click();
await page
  .getByRole('button', { name: 'Previous month', exact: true })
  .waitFor();
await shot('calendar');
await button('Close').click();
await card.getByRole('button', { name: /^Insights:/ }).click();
await page.getByText('Last 30 days', { exact: true }).waitFor();
await shot('routine-stats');
await button('Close').click();
await go('/compose?kind=task&date=2026-11-02');
await taskInput.waitFor();
await taskInput.fill('Book a dentist appointment');
await shot('quick-task');
await button('Close composer').click();
await button('Discard changes').click();
const id = await page.evaluate(
  () =>
    JSON.parse(
      localStorage.getItem(
        Object.keys(localStorage).find((key) =>
          key.startsWith('@routinelog/v1/task/'),
        ),
      ),
    ).data.id,
);
await go(`/compose?kind=task&date=2026-11-02&taskId=${encodeURIComponent(id)}`);
await taskInput.waitFor();
await shot('quick-task-edit');
await button('Close composer').click();
await go('/compose?kind=note&date=2026-11-02');
await page.getByTestId('quick-composer').waitFor();
await shot('quick-note');
await button('Close composer').click();
await page.clock.setSystemTime(new Date('2026-11-05T12:00:00Z'));
await go('/');
await page.getByTestId('overdue-task-status').waitFor();
await shot('overdue-task');
const longTask = 'Zamontowanie kamery przy wejściu do garażu i konfiguracja';
await button('Edit task: Collect the prescription').click();
await taskInput.fill(longTask);
await taskInput.press('Enter');
await shot('context-markers');
await button(`Edit task: ${longTask}`).click();
await page.getByTestId('task-overdue-details').waitFor();
await shot('task-overdue-edit');
await button('Close').click();
await go(`/compose?kind=task&date=2026-11-02&taskId=${encodeURIComponent(id)}`);
await page.getByTestId('task-overdue-details').waitFor();
await shot('quick-task-overdue');
await button('Close composer').click();
await go('/request-changes');
const guide = page.frameLocator('iframe[title="Interactive change guide"]');
await guide
  .getByRole('heading', { name: 'RoutineLog Reference', exact: true })
  .waitFor();
await shot('reference');
await page.clock.setSystemTime(new Date('2026-11-02T12:00:00Z'));
await go('/');
await button('Search routines').click();
await page
  .getByRole('textbox', { name: 'Search routines', exact: true })
  .fill('Piotrkiem');
await page.getByTestId('occurrence-preset-piotrek').waitFor();
await shot('today-single-items');
await go('/routines');
await page
  .getByRole('textbox', { name: 'Search routines', exact: true })
  .fill('Piotrkiem');
await page.getByTestId('routine-preset-piotrek').waitFor();
await shot('routines-single-item');
await browser.close();
writeFileSync(
  `${output}/captures.json`,
  JSON.stringify(
    {
      method: 'Playwright browser, 393x851, synthetic local data',
      nativeDevice: false,
      scenarioClock: '2026-11-02T12:00:00Z',
      images: readdirSync(output).filter(
        (name) => name.endsWith('.png') && !name.startsWith('widget-'),
      ),
    },
    null,
    2,
  ) + '\n',
);
console.log(
  'Captured current browser reference workflows with synthetic local data; no Android device claim.',
);
