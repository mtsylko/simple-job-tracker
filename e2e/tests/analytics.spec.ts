import { applicationInput } from '../support/applications';
import { expect, SEED, test } from '../support/fixtures';

test('sums up the applications on file', async ({ page, api }) => {
  await api.createJob(applicationInput({ company: 'Acme' }));
  await api.createJob(
    applicationInput({
      company: 'Acme',
      jobPostLink: 'https://jobs.example.test/acme/backend'
    })
  );
  await api.createJob(applicationInput({ company: 'Globex', status: 'HR' }));
  await api.createJob(
    applicationInput({ company: 'Initech', status: 'Offer' })
  );

  await page.goto('/analytics');

  // The figures sit in bare elements beside their labels, so the text runs together.
  const totals = page.getByRole('region', { name: 'Totals' });
  await expect(totals).toContainText(/Sent\s*4\s*to 3 companies/);
  await expect(totals).toContainText(/Heard back\s*2\s*67%/);

  const stages = page
    .getByRole('region', { name: 'Where they stand' })
    .getByRole('listitem');
  for (const [stage, count, share] of [
    ['Applied', 2, 50],
    ['HR', 1, 25],
    ['Offer', 1, 25]
  ] as const) {
    await expect(stages.filter({ hasText: stage })).toHaveText(
      new RegExp(`^${stage}\\s*${count}\\s*${share}%$`)
    );
  }

  await expect(
    page
      .getByRole('region', { name: 'CV versions' })
      .getByRole('row', { name: `${SEED.cv} 3 2 67%` })
  ).toBeVisible();

  await totals
    .getByRole('button', { name: 'How heard back is counted' })
    .click();
  const sum = page.getByRole('dialog', { name: 'How heard back is counted' });
  await expect(sum).toContainText(/Applications sent\s*4/);
  await expect(sum).toContainText(/Same company within 30 days\s*−1/);
  await expect(sum).toContainText(/Companies\s*3/);
  await expect(sum).toContainText(/Moved past Applied\s*2/);
  await expect(sum).toContainText(/Heard back\s*67%/);
});
