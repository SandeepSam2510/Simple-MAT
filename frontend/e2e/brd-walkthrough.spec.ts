import { expect, test } from '@playwright/test';
import { addTask, createMeeting, enterAs, freshDate, uniqueSuffix } from './support';

test('BRD section 19: Sheba, Rahul, and John share one meeting', async ({ browser, contextOptions, viewport, hasTouch, isMobile, baseURL }) => {
  const device = { ...contextOptions, viewport, hasTouch, isMobile, baseURL };
  const id = uniqueSuffix();
  const [sheba, rahul, john] = [`Sheba ${id}`, `Rahul ${id}`, `John ${id}`];
  const { month, date } = freshDate();
  const title = `Project Discussion ${id}`;

  // Sheba creates the meeting and three tasks.
  const first = await enterAs(browser, sheba, device);
  await createMeeting(first, month, date, title, [rahul, john]);
  await addTask(first, 'Prepare presentation', rahul);
  await addTask(first, 'Design document', sheba);
  await addTask(first, 'Review presentation', john);
  const meetingUrl = first.url();

  // Rahul, typing the name differently, finds the meeting on the calendar.
  const second = await enterAs(browser, `  ${rahul.toUpperCase()} `, device);
  await expect(second.getByTestId('current-person')).toHaveText(rahul);
  await second.goto(`/calendar?month=${month}`);
  if (isMobile) {
    await second.locator(`[data-date="${date}"] .hit`).click();
    await second.getByRole('dialog').getByRole('button', { name: title }).click();
  } else {
    await second.getByRole('button', { name: title }).click();
  }
  await expect(second.getByRole('heading', { name: title })).toBeVisible();
  await expect(second.getByRole('button', { name: '+ Add Task' })).toHaveCount(0);

  // My Tasks holds only Rahul's task.
  await second.getByRole('link', { name: 'My Tasks' }).click();
  await expect(second.locator('app-task-card')).toHaveCount(1);
  const card = second.locator('app-task-card[data-task="Prepare presentation"]');
  const column = (status: string) => second.locator(`app-kanban-column[data-status="${status}"]`);
  await expect(column('TO_DO').locator('app-task-card')).toHaveCount(1);

  const saved = second.waitForResponse((r) => r.url().includes('/status') && r.ok());
  if (isMobile) {
    await card.getByRole('combobox').selectOption('IN_PROGRESS');
  } else {
    const from = (await card.locator('.meeting').boundingBox())!;
    const to = (await column('IN_PROGRESS').locator('.drop').boundingBox())!;
    await second.mouse.move(from.x + 5, from.y + 5);
    await second.mouse.down();
    await second.mouse.move(to.x + to.width / 2, to.y + 40, { steps: 15 });
    await second.mouse.up();
  }
  await saved;
  await second.reload();
  await expect(column('IN_PROGRESS').locator('app-task-card')).toHaveCount(1);

  const completed = second.waitForResponse((r) => r.url().includes('/status') && r.ok());
  await card.getByRole('combobox').selectOption('COMPLETED');
  await completed;
  await expect(column('COMPLETED').locator('app-task-card')).toHaveCount(1);

  // Sheba refreshes and sees it completed, read-only to her.
  await first.goto(meetingUrl);
  const row = first.locator('app-task-row[data-task="Prepare presentation"]');
  await expect(row).toContainText('Completed');
  await expect(row.getByRole('combobox')).toHaveCount(0);

  // The creator edits one task and deletes another after confirming.
  await first.getByRole('button', { name: 'Edit Design document' }).click();
  await first.getByLabel('Task title').fill('Design notes');
  await first.getByRole('button', { name: 'Save' }).click();
  await expect(first.locator('app-task-row[data-task="Design notes"]')).toBeVisible();
  await first.getByRole('button', { name: 'Delete Review presentation' }).click();
  await first.getByRole('dialog').getByRole('button', { name: 'Delete task' }).click();
  await expect(first.locator('app-task-row')).toHaveCount(2);

  // The meeting stays available under Previous Meetings, with its task count.
  await first.getByRole('link', { name: 'Previous Meetings' }).click();
  const entry = first.getByRole('link', { name: new RegExp(title) });
  await expect(entry).toContainText('2 tasks');
  await entry.click();
  await expect(first.getByRole('heading', { name: title })).toBeVisible();

  // Switching person returns to name entry.
  await first.getByRole('button', { name: 'Not you? Switch' }).click();
  await expect(first.getByLabel('Your name')).toBeVisible();
});
