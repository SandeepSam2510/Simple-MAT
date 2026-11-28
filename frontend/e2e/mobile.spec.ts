import { Page, expect, test } from '@playwright/test';
import { addTask, createMeeting, enterAs, freshDate, uniqueSuffix } from './support';

test.skip(({ isMobile }) => !isMobile, 'Phone layout only');

async function expectNoHorizontalScroll(page: Page, where: string): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `horizontal overflow on ${where}`).toBeLessThanOrEqual(0);
}

test('every screen fits 360 px, with bottom navigation and touch status changes', async ({ browser, page, contextOptions, viewport, hasTouch, isMobile, baseURL }) => {
  await page.goto('/welcome');
  await expectNoHorizontalScroll(page, 'name entry');

  const id = uniqueSuffix();
  // Long unbroken text is the hardest case for narrow layouts.
  const person = `Wolfeschlegelsteinhausenbergerdorff${id}`;
  const title = `Supercalifragilisticexpialidocious${'x'.repeat(60)}${id}`;
  const taskTitle = `Pneumonoultramicroscopicsilicovolcanoconiosis${id}`;
  const { month, date } = freshDate();
  const phone = await enterAs(browser, person, { ...contextOptions, viewport, hasTouch, isMobile, baseURL });

  const nav = await phone.getByRole('navigation', { name: 'Main' }).boundingBox();
  expect(Math.round(nav!.y + nav!.height)).toBe(viewport!.height);
  // The bar itself, not only its links, spans the screen.
  const bar = await phone.locator('app-nav-bar').boundingBox();
  expect([Math.round(bar!.x), Math.round(bar!.width)]).toEqual([0, viewport!.width]);

  await phone.goto(`/calendar?month=${month}`);
  await expectNoHorizontalScroll(phone, 'calendar');
  await phone.locator(`[data-date="${date}"] .hit`).click();
  await expectNoHorizontalScroll(phone, 'create dialog');
  await phone.getByRole('button', { name: 'Cancel' }).click();

  await createMeeting(phone, month, date, title, []);
  await addTask(phone, taskTitle, person);
  await expectNoHorizontalScroll(phone, 'meeting details');

  // A date with meetings lists them, with a new-meeting action.
  await phone.goto(`/calendar?month=${month}`);
  await phone.locator(`[data-date="${date}"] .hit`).click();
  const sheet = phone.getByRole('dialog');
  await expect(sheet.getByRole('button', { name: title })).toBeVisible();
  await expect(sheet.getByRole('button', { name: '+ New meeting' })).toBeVisible();
  await expectNoHorizontalScroll(phone, 'day sheet');
  await sheet.getByRole('button', { name: 'Close' }).click();

  await phone.getByRole('link', { name: 'My Tasks' }).click();
  const todo = await phone.locator('app-kanban-column[data-status="TO_DO"]').boundingBox();
  const doing = await phone.locator('app-kanban-column[data-status="IN_PROGRESS"]').boundingBox();
  expect(doing!.y).toBeGreaterThanOrEqual(todo!.y + todo!.height);
  await phone.locator(`app-task-card[data-task="${taskTitle}"]`).getByRole('combobox').selectOption('COMPLETED');
  await expect(phone.locator('app-kanban-column[data-status="COMPLETED"] app-task-card')).toHaveCount(1);
  await expectNoHorizontalScroll(phone, 'my tasks');

  await phone.getByRole('link', { name: 'Previous Meetings' }).click();
  await expect(phone.getByRole('link', { name: new RegExp(title) })).toBeVisible();
  await expectNoHorizontalScroll(phone, 'previous meetings');
});
