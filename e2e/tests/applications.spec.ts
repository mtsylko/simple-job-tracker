import {
  applicationInput,
  applicationRow,
  statusPill,
  statusTab
} from '../support/applications';
import { expect, SEED, test } from '../support/fixtures';
import { JobForm } from '../support/job-form';

test('files a new application through the form', async ({ page }) => {
  const form = new JobForm(page);
  await page.goto('/applications');
  await expect(page.getByText('No applications yet')).toBeVisible();

  await page.getByRole('button', { name: 'New application' }).first().click();
  await expect(page).toHaveURL('/jobs/create');

  await form.submit();
  for (const message of ['Company name is required', 'Role is required']) {
    await expect(page.getByText(message)).toBeVisible();
  }

  await form.fillRequired({ company: 'Globex', role: SEED.role });
  await form.fillOptional({
    jobPostLink: 'https://jobs.example.test/globex/frontend',
    level: 'Senior',
    type: 'Remote',
    cv: SEED.cv
  });
  await form.submit();

  await expect(page.getByText('Application created')).toBeVisible();
  const row = applicationRow(page, 'Globex');
  await expect(row).toBeVisible();
  await expect(statusPill(page, 'Globex', 'Applied')).toBeVisible();
  await expect(row.getByRole('cell', { name: SEED.cv })).toBeVisible();
  await expect(statusTab(page, 'Applied', 1)).toBeVisible();
});

test('files an application with only the company and role', async ({
  page
}) => {
  const form = new JobForm(page);
  await page.goto('/jobs/create');

  await form.fillRequired({ company: 'Initech', role: SEED.role });
  await form.submit();

  await expect(page.getByText('Application created')).toBeVisible();
  await expect(applicationRow(page, 'Initech')).toBeVisible();
  await expect(statusTab(page, 'Applied', 1)).toBeVisible();
});

test('shows the list table in the language the user picked', async ({
  api,
  page
}) => {
  await api.createJob(applicationInput({ company: 'Acme' }));
  await page.addInitScript(() => localStorage.setItem('jt-language', 'ru'));
  await page.goto('/applications');

  await expect(page.getByRole('button', { name: 'Столбцы' })).toBeVisible();
  await expect(
    page.getByRole('separator', { name: 'Изменить ширину столбца «Компания»' })
  ).toBeVisible();
  await expect(
    page.getByRole('status').filter({ hasText: 'Подходит 1 из 1' })
  ).toBeVisible();
});
