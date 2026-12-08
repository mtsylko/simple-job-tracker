import type { Locator, Page } from '@playwright/test';
import type { CreateJobInput } from '@job-tracker/shared';

import { SEED } from './fixtures';

/** An application that passes validation, filed with the account's seeded values. */
export function applicationInput(
  overrides: Partial<CreateJobInput> = {}
): CreateJobInput {
  return {
    company: 'Acme',
    isProductCompany: true,
    jobPostLink: 'https://jobs.example.test/acme/frontend',
    role: SEED.role,
    level: 'Senior',
    type: 'Remote',
    cv: SEED.cv,
    appliedAt: new Date().toISOString(),
    ...overrides
  };
}

/** The table row of one application, found by its company name. */
export function applicationRow(page: Page, company: string): Locator {
  return page
    .getByRole('row')
    .filter({ has: page.getByRole('link', { name: company, exact: true }) });
}

/** The `/applications` status tab, named like "Applied 2". */
export function statusTab(page: Page, status: string, count: number): Locator {
  return page.getByRole('tab', { name: `${status} ${count}`, exact: true });
}

/** Picks an item from a row's "Actions for …" menu. */
export async function chooseRowAction(
  page: Page,
  company: string,
  action: string
): Promise<void> {
  await page.getByRole('button', { name: `Actions for ${company}` }).click();
  await page
    .getByRole('menu', { name: `Actions for ${company}` })
    .getByRole('menuitem', { name: action, exact: true })
    .click();
}

/** Picks what the list shows from the Show select: Open, Closed or All applications. */
export async function showScope(page: Page, label: string): Promise<void> {
  await page.getByRole('combobox', { name: 'Show' }).click();
  await page.getByRole('option', { name: label, exact: true }).click();
}

/** Turns on a hidden column, such as Outcome, from the Columns picker. */
export async function showColumn(page: Page, label: string): Promise<void> {
  await page.getByRole('button', { name: 'Columns' }).click();
  await page.getByRole('checkbox', { name: label, exact: true }).check();
  await page.keyboard.press('Escape');
}

/** Closes a row's application as an outcome, from "Close as" in its ⋯ menu. */
export async function closeRowAs(
  page: Page,
  company: string,
  outcome: string
): Promise<void> {
  await page.getByRole('button', { name: `Actions for ${company}` }).click();
  await page
    .getByRole('menu', { name: `Actions for ${company}` })
    .getByRole('menuitem', { name: 'Close as' })
    .click();
  await page
    .getByRole('menu', { name: 'Close as' })
    .getByRole('menuitem', { name: outcome, exact: true })
    .click();
}

/** The name of a row's status pill and of its menu. */
function statusPillName(company: string, status: string) {
  return `Status of ${company}: ${status}`;
}

/** A row's status pill, named like "Status of Acme: Applied". */
export function statusPill(
  page: Page,
  company: string,
  status: string
): Locator {
  return page.getByRole('button', {
    name: statusPillName(company, status),
    exact: true
  });
}

/** The menu behind a row's status pill, named after it. */
export function statusMenu(
  page: Page,
  company: string,
  status: string
): Locator {
  return page.getByRole('menu', { name: statusPillName(company, status) });
}

/** Picks a status from the menu behind a row's status pill. */
export async function chooseRowStatus(
  page: Page,
  company: string,
  current: string,
  choice: string
): Promise<void> {
  await statusPill(page, company, current).click();
  await statusMenu(page, company, current)
    .getByRole('menuitemradio', { name: choice, exact: true })
    .click();
}
