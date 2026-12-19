import path from 'node:path';

import {
  applicationInput,
  applicationRow,
  chooseRowAction,
  chooseRowStatus,
  closeRowAs,
  showColumn,
  showScope,
  statusMenu,
  statusPill,
  statusTab
} from '../support/applications';
import { expect, test } from '../support/fixtures';
import { JobForm } from '../support/job-form';

const ATTACHMENT_FILE = path.join(__dirname, '..', 'fixtures', 'cv.pdf');

test.beforeEach(async ({ api }) => {
  await api.createJob(applicationInput({ company: 'Acme' }));
});

test('moves an application to the next stage', async ({ page }) => {
  const form = new JobForm(page);
  await page.goto('/applications');

  await page.getByRole('link', { name: 'Acme', exact: true }).click();
  await expect(form.company).toHaveValue('Acme');
  await form.status('HR').check();
  await form.save();

  await expect(page.getByText('Application updated')).toBeVisible();
  await expect(statusPill(page, 'Acme', 'HR')).toBeVisible();
  await expect(statusTab(page, 'HR', 1)).toBeVisible();
  await expect(statusTab(page, 'Applied', 0)).toBeVisible();

  await page.reload();
  await page.getByRole('link', { name: 'Acme', exact: true }).click();
  await expect(form.status('HR')).toBeChecked();
});

test('clears an optional select, and it stays empty after saving', async ({
  page
}) => {
  const form = new JobForm(page);
  await page.goto('/applications');
  await page.getByRole('link', { name: 'Acme', exact: true }).click();

  await expect(form.selectField('Level')).toContainText('Senior');
  await expect(form.clearButton('Role')).toBeHidden();
  await form.clearButton('Level').click();

  await expect(form.selectField('Level')).toContainText('Select level');
  await expect(form.selectField('Level')).toBeFocused();
  await expect(form.clearButton('Level')).toBeHidden();
  await form.clearButton('CV used').click();
  await form.save();
  await expect(page.getByText('Application updated')).toBeVisible();

  await page.reload();
  await page.getByRole('link', { name: 'Acme', exact: true }).click();
  await expect(form.company).toHaveValue('Acme');
  await expect(form.selectField('Level')).toContainText('Select level');
  await expect(form.selectField('CV used')).toContainText('Select CV');
});

test('changes the status from the list, and Undo takes it back', async ({
  page
}) => {
  await page.goto('/applications');

  await chooseRowStatus(page, 'Acme', 'Applied', 'HR');

  await expect(page.getByText('Acme moved to HR')).toBeVisible();
  await expect(statusTab(page, 'HR', 1)).toBeVisible();

  await page.getByRole('button', { name: 'Undo' }).click();

  await expect(page.getByText('Acme moved to Applied')).toBeVisible();
  await page.reload();
  await expect(statusPill(page, 'Acme', 'Applied')).toBeVisible();
  await expect(statusTab(page, 'HR', 0)).toBeVisible();
});

test('shows a closed application with its status in the pill and its outcome as text', async ({
  api,
  page
}) => {
  await api.createJob(
    applicationInput({ company: 'Initech', outcome: 'Rejected' })
  );
  await page.goto('/applications');
  await showScope(page, 'Closed');

  await expect(statusPill(page, 'Initech', 'Applied')).toHaveText('Applied');

  await showColumn(page, 'Outcome');
  await expect(
    applicationRow(page, 'Initech').getByRole('cell', {
      name: 'Rejected',
      exact: true
    })
  ).toBeVisible();
});

test('opens the status menu, not the application, on a click beside the pill', async ({
  page
}) => {
  const form = new JobForm(page);
  await page.goto('/applications');
  const cell = applicationRow(page, 'Acme')
    .getByRole('cell')
    .filter({ has: statusPill(page, 'Acme', 'Applied') });

  await cell.click({ position: { x: 4, y: 4 } });

  await expect(statusMenu(page, 'Acme', 'Applied')).toBeVisible();
  await expect(form.company).toBeHidden();
});

test('closes an application out of the open list, and Reopen brings it back', async ({
  page
}) => {
  await page.goto('/applications');

  await closeRowAs(page, 'Acme', 'Rejected');

  await expect(page.getByText('Acme closed as Rejected')).toBeVisible();
  await expect(applicationRow(page, 'Acme')).toBeHidden();

  await showScope(page, 'Closed');
  await expect(statusPill(page, 'Acme', 'Applied')).toHaveText('Applied');

  await chooseRowAction(page, 'Acme', 'Reopen');

  await expect(page.getByText('Acme reopened')).toBeVisible();
  await expect(applicationRow(page, 'Acme')).toBeHidden();
  await showScope(page, 'Open');
  await expect(statusPill(page, 'Acme', 'Applied')).toHaveText('Applied');
  await page.reload();
  await expect(statusPill(page, 'Acme', 'Applied')).toHaveText('Applied');
});

test('returns to the status tab the application was opened from', async ({
  api,
  page
}) => {
  await api.createJob(applicationInput({ company: 'Globex', status: 'HR' }));
  const form = new JobForm(page);
  // A query in the address, as the sidebar link adds: on a bare URL the stored tab comes back anyway
  await page.goto('/applications?tab=Applied');

  await statusTab(page, 'HR', 1).click();
  await page.getByRole('link', { name: 'Globex', exact: true }).click();
  await expect(form.company).toHaveValue('Globex');
  await form.cancel();

  await expect(statusTab(page, 'HR', 1)).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await expect(applicationRow(page, 'Globex')).toBeVisible();
  await expect(applicationRow(page, 'Acme')).toBeHidden();
});

test('closes the selected applications at once', async ({ api, page }) => {
  await api.createJob(applicationInput({ company: 'Globex' }));
  await api.createJob(applicationInput({ company: 'Initech' }));
  await page.goto('/applications');

  await page.getByRole('checkbox', { name: 'Select Acme' }).check();
  await page.getByRole('checkbox', { name: 'Select Globex' }).check();
  await page
    .getByRole('toolbar', { name: 'Selected applications' })
    .getByRole('button', { name: 'Close as' })
    .click();
  await page.getByRole('menuitem', { name: 'Ghosted', exact: true }).click();

  await expect(
    page.getByText('2 applications closed as Ghosted')
  ).toBeVisible();
  await expect(applicationRow(page, 'Acme')).toBeHidden();
  await expect(applicationRow(page, 'Globex')).toBeHidden();
  await expect(applicationRow(page, 'Initech')).toBeVisible();
});

test('stores a file picked on a saved application without saving the form', async ({
  page
}) => {
  await page.goto('/applications');
  await page.getByRole('link', { name: 'Acme', exact: true }).click();

  const fileChooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Add a file' }).click();
  await (await fileChooser).setFiles(ATTACHMENT_FILE);
  const download = page
    .getByRole('list', { name: 'Attached files' })
    .getByRole('button', { name: 'Download cv.pdf' });
  await expect(download).toBeVisible();

  await page.reload();
  await expect(download).toBeVisible();
});

test('deletes an application once confirmed', async ({ page }) => {
  await page.goto('/applications');

  await chooseRowAction(page, 'Acme', 'Delete');
  const dialog = page.getByRole('alertdialog', {
    name: 'Delete the Acme application?'
  });
  await dialog.getByRole('button', { name: 'Delete' }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText('Application deleted')).toBeVisible();
  await expect(page.getByText('No applications yet')).toBeVisible();

  await page.reload();
  await expect(page.getByText('No applications yet')).toBeVisible();
});
