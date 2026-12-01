import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { CreateJobInput, JobCustomFields } from '@job-tracker/shared';
import { UserEntity } from '../src/auth/user.entity';
import { convertFieldValue } from '../src/job-fields/convert-field-value';
import { JobContractTypeOptionEntity } from '../src/job-contract-types/job-contract-type-option.entity';
import { JobContractTypesService } from '../src/job-contract-types/job-contract-types.service';
import { JobEmploymentTypeOptionEntity } from '../src/job-employment-types/job-employment-type-option.entity';
import { JobEmploymentTypesService } from '../src/job-employment-types/job-employment-types.service';
import { JobFieldDefinitionEntity } from '../src/job-fields/job-field-definition.entity';
import { JobFieldsService } from '../src/job-fields/job-fields.service';
import { JobLevelOptionEntity } from '../src/job-levels/job-level-option.entity';
import { JobLevelsService } from '../src/job-levels/job-levels.service';
import { JobOutcomeOptionEntity } from '../src/job-outcomes/job-outcome-option.entity';
import { JobOutcomesService } from '../src/job-outcomes/job-outcomes.service';
import { JobRoleOptionEntity } from '../src/job-roles/job-role-option.entity';
import { JobRolesService } from '../src/job-roles/job-roles.service';
import { JobStatusOptionEntity } from '../src/job-statuses/job-status-option.entity';
import { JobStatusesService } from '../src/job-statuses/job-statuses.service';
import { JobTypeOptionEntity } from '../src/job-types/job-type-option.entity';
import { JobTypesService } from '../src/job-types/job-types.service';
import type { JobAttachmentsService } from '../src/jobs/job-attachments.service';
import { JobEntity } from '../src/jobs/job.entity';
import { JobsService } from '../src/jobs/jobs.service';
import { createTestDatabase, type TestDatabase } from './support/database';

describe('convertFieldValue', () => {
  const options = ['Remote', 'On-site', 'Hybrid'];

  it.each([
    ['a number becomes text', 42, 'text', '42'],
    [
      'a multiple choice becomes text',
      ['Remote', 'Hybrid'],
      'textarea',
      'Remote, Hybrid'
    ],
    ['a date stays as text', '2026-11-30', 'text', '2026-11-30'],
    ['a numeric text becomes a number', ' 4,5 ', 'number', 4.5],
    ['a date-shaped text stays a date', '2026-11-30', 'date', '2026-11-30'],
    ['text names an option in any case', 'remote', 'select', 'Remote'],
    [
      'one picked option becomes a single choice',
      ['Hybrid'],
      'select',
      'Hybrid'
    ],
    [
      'a single choice becomes a list of one',
      'On-site',
      'multiselect',
      ['On-site']
    ],
    [
      '"A, B" splits back into options',
      'Remote, hybrid',
      'multiselect',
      ['Remote', 'Hybrid']
    ]
  ] as const)('%s', (_name, value, type, expected) => {
    expect(convertFieldValue(value, type, options)).toEqual(expected);
  });

  it.each([
    ['text that is not a number', 'about 40', 'number'],
    ['a number that only looks like a year', '42', 'date'],
    ['anything that is not yes or no', 'yes', 'boolean'],
    ['a yes or no as text', true, 'text'],
    ['text that names no option', 'Office', 'select'],
    ['two picked options as a single choice', ['Remote', 'Hybrid'], 'select'],
    ['a list with no known option', ['Office'], 'multiselect']
  ] as const)('clears %s', (_name, value, type) => {
    expect(convertFieldValue(value, type, options)).toBeUndefined();
  });
});

describe('changing a field type', () => {
  let db: TestDatabase;
  let jobs: JobsService;
  let fields: JobFieldsService;

  beforeAll(async () => {
    db = await createTestDatabase();
    const repository = db.dataSource.getRepository.bind(db.dataSource);
    const jobRepository = repository(JobEntity);
    fields = new JobFieldsService(
      repository(JobFieldDefinitionEntity),
      jobRepository
    );
    jobs = new JobsService(
      jobRepository,
      new JobRolesService(repository(JobRoleOptionEntity), jobRepository),
      new JobLevelsService(repository(JobLevelOptionEntity), jobRepository),
      new JobTypesService(repository(JobTypeOptionEntity), jobRepository),
      new JobEmploymentTypesService(
        repository(JobEmploymentTypeOptionEntity),
        jobRepository
      ),
      new JobContractTypesService(
        repository(JobContractTypeOptionEntity),
        jobRepository
      ),
      new JobStatusesService(repository(JobStatusOptionEntity), jobRepository),
      new JobOutcomesService(repository(JobOutcomeOptionEntity), jobRepository),
      fields,
      // Only deleting a job reaches its attachments.
      {} as JobAttachmentsService
    );
  }, 120_000);

  afterAll(async () => {
    await db?.drop();
  });

  async function newUser(): Promise<string> {
    const id = randomUUID();
    await db.dataSource
      .getRepository(UserEntity)
      .insert({ id, email: `${id}@example.test` });
    await new JobStatusesService(
      db.dataSource.getRepository(JobStatusOptionEntity),
      db.dataSource.getRepository(JobEntity)
    ).seedDefaults(id);
    return id;
  }

  function jobInput(customFields: JobCustomFields): CreateJobInput {
    return {
      company: 'Acme',
      isProductCompany: true,
      jobPostLink: `https://jobs.example.test/${randomUUID()}`,
      role: 'Frontend Lead',
      level: 'Senior',
      type: 'Remote',
      cv: 'Main CV',
      appliedAt: new Date().toISOString(),
      customFields
    };
  }

  async function storedValues(userId: string, ids: string[], key: string) {
    return Promise.all(
      ids.map(
        async (id) => (await jobs.findById(userId, id))?.customFields[key]
      )
    );
  }

  it('refuses to clear values until the caller agrees, then keeps what fits', async () => {
    const userId = await newUser();
    const field = await fields.create(userId, { label: 'Score', type: 'text' });
    const numeric = await jobs.create(userId, jobInput({ [field.key]: '42' }));
    const wordy = await jobs.create(userId, jobInput({ [field.key]: 'high' }));
    const ids = [numeric._id, wordy._id];

    const refusal = await fields
      .update(userId, field.id, { type: 'number' })
      .catch((error: unknown) => error);
    expect(refusal).toBeInstanceOf(ConflictException);
    expect((refusal as ConflictException).getResponse()).toMatchObject({
      code: 'JOB_FIELD_TYPE_CHANGE_CLEARS_VALUES',
      params: { count: 1 }
    });
    expect((await fields.listDefinitions(userId))[0].type).toBe('text');
    expect(await storedValues(userId, ids, field.key)).toEqual(['42', 'high']);

    const updated = await fields.update(userId, field.id, {
      type: 'number',
      discardIncompatibleValues: true
    });
    expect(updated?.type).toBe('number');
    expect(await storedValues(userId, ids, field.key)).toEqual([42, undefined]);

    // The converted job saves again under the new type.
    await jobs.update(userId, numeric._id, {
      customFields: { [field.key]: 43 }
    });
  });

  it('changes at once when every value fits', async () => {
    const userId = await newUser();
    const field = await fields.create(userId, {
      label: 'Called',
      type: 'date'
    });
    const job = await jobs.create(
      userId,
      jobInput({ [field.key]: '2026-11-30' })
    );

    const updated = await fields.update(userId, field.id, { type: 'text' });

    expect(updated?.type).toBe('text');
    expect(updated?.options).toBeNull();
    expect(await storedValues(userId, [job._id], field.key)).toEqual([
      '2026-11-30'
    ]);
  });

  it('carries the options over between the two choice types', async () => {
    const userId = await newUser();
    const field = await fields.create(userId, {
      label: 'Format',
      type: 'select',
      options: ['Remote', 'Hybrid']
    });
    const job = await jobs.create(userId, jobInput({ [field.key]: 'Hybrid' }));

    const updated = await fields.update(userId, field.id, {
      type: 'multiselect'
    });

    expect(updated?.options).toEqual(['Remote', 'Hybrid']);
    expect(await storedValues(userId, [job._id], field.key)).toEqual([
      ['Hybrid']
    ]);
  });

  it('needs options to become a choice field', async () => {
    const userId = await newUser();
    const field = await fields.create(userId, { label: 'Stack', type: 'text' });

    await expect(
      fields.update(userId, field.id, { type: 'select' })
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
