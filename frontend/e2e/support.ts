import { Browser, Page, expect } from '@playwright/test';

/** A far-future month, different on each run, so earlier test data is not in the way. */
export function freshDate(): { month: string; date: string } {
  const year = 2040 + Math.floor(Math.random() * 60);
  const month = `${year}-${String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')}`;
  return { month, date: `${month}-10` };
}

/** Names unique to this run. */
export function uniqueSuffix(): string {
  return Math.random().toString(36).slice(2, 7);
}

/** Opens a separate browser session, as another person on another device would. */
export async function enterAs(browser: Browser, name: string, options: object): Promise<Page> {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await page.goto('/');
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByTestId('current-person')).toBeVisible();
  return page;
}

export async function createMeeting(page: Page, month: string, date: string, title: string, others: string[]): Promise<void> {
  await page.goto(`/calendar?month=${month}`);
  await page.locator(`[data-date="${date}"] .hit`).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Date')).toHaveValue(date);
  await dialog.getByLabel('Meeting title').fill(title);
  for (const name of others) {
    await dialog.getByLabel('Attendees').fill(name);
    await dialog.getByLabel('Attendees').press('Enter');
  }
  await dialog.getByRole('button', { name: 'Create Meeting' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
}

export async function addTask(page: Page, title: string, assignee: string): Promise<void> {
  await page.getByRole('button', { name: '+ Add Task' }).click();
  await page.getByLabel('Task title').fill(title);
  await page.getByLabel('Assign to').selectOption(assignee);
  await page.getByRole('button', { name: 'Add Task', exact: true }).click();
  await expect(page.locator(`app-task-row[data-task="${title}"]`)).toBeVisible();
}
