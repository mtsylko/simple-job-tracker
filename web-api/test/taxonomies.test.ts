import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  BUILT_IN_JOB_STATUSES,
  type CreateJobInput
} from '@job-tracker/shared';
import { UserEntity } from '../src/auth/user.entity';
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
import { updateJobSchema } from '../src/jobs/jobs.controller';
import { JobsService } from '../src/jobs/jobs.service';
import { CloseArchivedApplications1787276500000 } from '../src/migrations/1787276500000-CloseArchivedApplications';
import { createTestDatabase, type TestDatabase } from './support/database';

let db: TestDatabase;
let roles: JobRolesService;
let statuses: JobStatusesService;
let outcomes: JobOutcomesService;
let jobs: JobsService;

beforeAll(async () => {
  db = await createTestDatabase();
  const repository = db.dataSource.getRepository.bind(db.dataSource);
  const jobRepository = repository(JobEntity);

  roles = new JobRolesService(repository(JobRoleOptionEntity), jobRepository);
  statuses = new JobStatusesService(
    repository(JobStatusOptionEntity),
    jobRepository
  );
  outcomes = new JobOutcomesService(
    repository(JobOutcomeOptionEntity),
    jobRepository
  );
  jobs = new JobsService(
    jobRepository,
    roles,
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
    statuses,
    outcomes,
    new JobFieldsService(repository(JobFieldDefinitionEntity), jobRepository),
    // Only deleting a job reaches its attachments.
    {} as JobAttachmentsService
  );
}, 120_000);

afterAll(async () => {
  await db?.drop();
});

/** A new account, seeded with the statuses every account starts with. */
async function newUser(): Promise<string> {
  const id = randomUUID();
  await db.dataSource
    .getRepository(UserEntity)
    .insert({ id, email: `${id}@example.test` });
  await statuses.seedDefaults(id);
  return id;
}

function jobInput(overrides: Partial<CreateJobInput> = {}): CreateJobInput {
  return {
    company: 'Acme',
    isProductCompany: true,
    jobPostLink: 'https://jobs.example.test/acme/frontend',
    role: 'Frontend Lead',
    level: 'Senior',
    type: 'Remote',
    cv: 'Main CV',
    appliedAt: new Date().toISOString(),
    ...overrides
  };
}

/** Options in the user's order, by label. */
async function roleIds(userId: string, ...values: string[]): Promise<string[]> {
  for (const value of values) {
    await roles.saveValue(userId, value);
  }
  const options = await roles.listOptions(userId);
  return values.map(
    (value) => options.find((option) => option.value === value)!.id
  );
}

function roleRows(userId: string): Promise<JobRoleOptionEntity[]> {
  return db.dataSource
    .getRepository(JobRoleOptionEntity)
    .find({ where: { userId }, order: { sortOrder: 'ASC' } });
}

describe('saving a job again', () => {
  it('keeps an archived role archived while the job keeps it', async () => {
    const userId = await newUser();
    const job = await jobs.create(userId, jobInput());
    const [lead] = await roleIds(userId, 'Frontend Lead');
    await roles.deleteOption(userId, lead);

    // The form sends the whole record back with every save.
    const saved = await jobs.update(userId, job._id, {
      ...jobInput(),
      notes: 'Called back'
    });

    expect(saved?.role).toBe('Frontend Lead');
    expect(await roles.listValues(userId)).not.toContain('Frontend Lead');
  });

  it('brings an archived role back once a job picks it', async () => {
    const userId = await newUser();
    const job = await jobs.create(userId, jobInput());
    const [lead] = await roleIds(userId, 'Frontend Lead');
    await roles.deleteOption(userId, lead);

    await jobs.update(userId, job._id, { role: 'Backend Engineer' });
    await jobs.update(userId, job._id, { role: 'Frontend Lead' });

    expect(await roles.listValues(userId)).toContain('Frontend Lead');
  });
});

describe('a job with only the company and role', () => {
  it('saves with no link, level, work type or CV', async () => {
    const userId = await newUser();
    const job = await jobs.create(userId, {
      company: 'Acme',
      isProductCompany: false,
      role: 'Frontend Lead',
      appliedAt: new Date().toISOString()
    });

    expect(job).toMatchObject({
      jobPostLink: '',
      level: '',
      type: '',
      cv: ''
    });
  });

  it('clears the link, level, work type and CV', async () => {
    const userId = await newUser();
    const job = await jobs.create(userId, jobInput());

    const saved = await jobs.update(userId, job._id, {
      level: null,
      type: null,
      cv: null,
      jobPostLink: null
    });

    expect(saved).toMatchObject({
      jobPostLink: '',
      level: '',
      type: '',
      cv: ''
    });
  });
});

describe('taxonomy writes', () => {
  it('links parallel saves of one new label to a single option', async () => {
    const userId = await newUser();

    const options = await Promise.all(
      Array.from({ length: 8 }, () =>
        roles.resolveOption(userId, 'Staff Engineer')
      )
    );

    expect(new Set(options.map((option) => option?.id)).size).toBe(1);
    expect(await roleRows(userId)).toHaveLength(1);
  });

  it('creates jobs side by side that bring the same new role', async () => {
    const userId = await newUser();

    const created = await Promise.all(
      ['Initech', 'Globex', 'Umbrella'].map((company) =>
        jobs.create(userId, jobInput({ company, role: 'Platform Engineer' }))
      )
    );

    expect(created.map((job) => job.role)).toEqual([
      'Platform Engineer',
      'Platform Engineer',
      'Platform Engineer'
    ]);
  });

  it('archives an option in use, deletes an unused one and moves the default', async () => {
    const userId = await newUser();
    const [used, next, unused] = await roleIds(
      userId,
      'Frontend Lead',
      'Backend Engineer',
      'QA Engineer'
    );
    await jobs.create(userId, jobInput());

    await roles.deleteOption(userId, used);
    await roles.deleteOption(userId, unused);

    const rows = await roleRows(userId);
    expect(rows.map((row) => [row.id, row.archivedAt !== null])).toEqual([
      [used, true],
      [next, false]
    ]);
    expect(rows.find((row) => row.isDefault)?.id).toBe(next);
  });

  it('leaves one default after parallel changes', async () => {
    const userId = await newUser();
    const ids = await roleIds(userId, 'A role', 'B role', 'C role');

    await Promise.all(
      [...ids, ...ids].map((id) => roles.setDefault(userId, id))
    );

    const rows = await roleRows(userId);
    expect(rows.filter((row) => row.isDefault)).toHaveLength(1);
  });

  it('applies parallel reorders one after the other', async () => {
    const userId = await newUser();
    const [a, b, c, d] = await roleIds(
      userId,
      'A role',
      'B role',
      'C role',
      'D role'
    );
    const orders = [
      [d, c, b, a],
      [b, a, d, c],
      [c, d, a, b]
    ];

    await Promise.all(orders.map((order) => roles.reorder(userId, order)));

    const final = (await roleRows(userId)).map((row) => row.id);
    expect(orders).toContainEqual(final);
  });

  it('refuses an order that names an option twice', async () => {
    const userId = await newUser();
    const [a, b, c] = await roleIds(userId, 'A role', 'B role', 'C role');

    await expect(roles.reorder(userId, [a, a, b])).rejects.toBeInstanceOf(
      BadRequestException
    );
    expect((await roleRows(userId)).map((row) => row.id)).toEqual([a, b, c]);
  });

  it('answers two renames to one label with one conflict', async () => {
    const userId = await newUser();
    const [a, b] = await roleIds(userId, 'A role', 'B role');

    const results = await Promise.allSettled([
      roles.updateValue(userId, a, 'Same role'),
      roles.updateValue(userId, b, 'Same role')
    ]);

    expect(results.map((result) => result.status).sort()).toEqual([
      'fulfilled',
      'rejected'
    ]);
    const failure = results.find((result) => result.status === 'rejected');
    expect(failure?.reason).toBeInstanceOf(ConflictException);
  });
});

describe('statuses', () => {
  it('seeds the built-in statuses once', async () => {
    const userId = await newUser();

    await statuses.seedDefaults(userId);

    const options = await statuses.listOptions(userId);
    expect(options.map((option) => option.value)).toEqual(
      BUILT_IN_JOB_STATUSES.map((status) => status.value)
    );
    expect(options.filter((option) => option.isDefault)).toHaveLength(1);
  });

  it('brings back an archived status created again, and refuses an active one', async () => {
    const userId = await newUser();
    await jobs.create(userId, jobInput({ status: 'HR' }));
    const hr = (await statuses.listOptions(userId)).find(
      (option) => option.value === 'HR'
    )!;
    await statuses.deleteOption(userId, hr.id);

    const revived = await statuses.create(userId, {
      value: 'HR',
      color: '#123456'
    });

    expect(revived).toMatchObject({ id: hr.id, color: '#123456' });
    await expect(
      statuses.create(userId, { value: 'HR', color: '#123456' })
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('refuses a status nobody created', async () => {
    const userId = await newUser();

    await expect(
      statuses.resolveOption(userId, 'Ghosted')
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('closing many jobs', () => {
  it('closes only the caller’s open rows and reopens them', async () => {
    const userId = await newUser();
    const otherId = await newUser();
    const [first, second, alreadyClosed] = await Promise.all([
      jobs.create(userId, jobInput({ company: 'First' })),
      jobs.create(userId, jobInput({ company: 'Second' })),
      jobs.create(userId, jobInput({ company: 'Third', outcome: 'Withdrawn' }))
    ]);
    const foreign = await jobs.create(otherId, jobInput());

    const closed = await jobs.setOutcomeMany(
      userId,
      [first._id, second._id, alreadyClosed._id, foreign._id],
      'Ghosted'
    );

    expect(closed.map((job) => job._id).sort()).toEqual(
      [first._id, second._id].sort()
    );
    expect(closed.map((job) => job.outcome)).toEqual(['Ghosted', 'Ghosted']);
    expect((await jobs.findById(userId, alreadyClosed._id))?.outcome).toBe(
      'Withdrawn'
    );
    expect((await jobs.findById(otherId, foreign._id))?.outcome).toBeNull();

    const reopened = await jobs.setOutcomeMany(
      userId,
      [first._id, second._id, alreadyClosed._id],
      null
    );
    expect(reopened.map((job) => job.outcome)).toEqual([null, null, null]);
  });
});

describe('closing the applications archived before the upgrade', () => {
  const migration = new CloseArchivedApplications1787276500000();

  /** Puts the archive flag back, archives the given jobs, and runs the migration again. */
  async function upgradeWithArchived(ids: string[]): Promise<void> {
    const runner = db.dataSource.createQueryRunner();
    try {
      await migration.down(runner);
      await runner.query(
        `UPDATE "jobs" SET "archived_at" = now() WHERE "id" = ANY($1)`,
        [ids]
      );
      await migration.up(runner);
    } finally {
      await runner.release();
    }
  }

  async function archivedOptions(userId: string) {
    return db.dataSource
      .getRepository(JobOutcomeOptionEntity)
      .find({ where: { userId, value: 'Archived' } });
  }

  it('closes an archived open application as "Archived" and leaves the rest', async () => {
    const userId = await newUser();
    const bystanderId = await newUser();
    const [archivedOpen, archivedClosed, open] = await Promise.all([
      jobs.create(userId, jobInput({ company: 'Archived open' })),
      jobs.create(
        userId,
        jobInput({ company: 'Archived closed', outcome: 'Rejected' })
      ),
      jobs.create(userId, jobInput({ company: 'Open' }))
    ]);
    await jobs.create(bystanderId, jobInput());

    await upgradeWithArchived([archivedOpen._id, archivedClosed._id]);

    expect((await jobs.findById(userId, archivedOpen._id))?.outcome).toBe(
      'Archived'
    );
    expect((await jobs.findById(userId, archivedClosed._id))?.outcome).toBe(
      'Rejected'
    );
    expect((await jobs.findById(userId, open._id))?.outcome).toBeNull();
    expect(await archivedOptions(bystanderId)).toEqual([]);
  });

  it('reuses an "Archived" outcome the user made, bringing it back if archived', async () => {
    const userId = await newUser();
    const job = await jobs.create(userId, jobInput());
    await outcomes.saveValue(userId, 'Archived');
    await db.dataSource
      .getRepository(JobOutcomeOptionEntity)
      .update({ userId, value: 'Archived' }, { archivedAt: new Date() });

    await upgradeWithArchived([job._id]);

    const options = await archivedOptions(userId);
    expect(options.map((option) => option.archivedAt)).toEqual([null]);
    expect((await jobs.findById(userId, job._id))?.outcome).toBe('Archived');
  });
});

describe('changing a job status', () => {
  it('dates the change, and puts the replaced date back when asked', async () => {
    const userId = await newUser();
    const job = await jobs.create(userId, jobInput({ status: 'Applied' }));
    const appliedSince = new Date('2026-10-02T09:30:00.000Z');
    await db.dataSource
      .getRepository(JobEntity)
      .update({ id: job._id }, { statusChangedAt: appliedSince });

    const moved = await jobs.update(userId, job._id, { status: 'HR' });
    expect(moved?.statusChangedAt.getTime()).toBeGreaterThan(
      appliedSince.getTime()
    );

    const undone = await jobs.update(userId, job._id, {
      status: 'Applied',
      statusChangedAt: appliedSince.toISOString()
    });
    expect(undone?.status).toBe('Applied');
    expect(undone?.statusChangedAt.toISOString()).toBe(
      appliedSince.toISOString()
    );
  });

  it('takes a status date only as a past timestamp beside its status', () => {
    const past = '2026-10-02T09:30:00.000Z';
    expect(
      updateJobSchema.safeParse({ status: 'Applied', statusChangedAt: past })
        .success
    ).toBe(true);
    expect(updateJobSchema.safeParse({ statusChangedAt: past }).success).toBe(
      false
    );
    for (const statusChangedAt of [
      '2999-01-01T00:00:00.000Z',
      'March 7',
      '1'
    ]) {
      expect(
        updateJobSchema.safeParse({ status: 'Applied', statusChangedAt })
          .success
      ).toBe(false);
    }
  });

  it('keeps the date when a status date comes with the same status', async () => {
    const userId = await newUser();
    const job = await jobs.create(userId, jobInput({ status: 'HR' }));

    const same = await jobs.update(userId, job._id, {
      status: 'HR',
      statusChangedAt: '1970-01-01T00:00:00.000Z'
    });

    expect(same?.statusChangedAt.toISOString()).toBe(
      job.statusChangedAt.toISOString()
    );
  });

  it('keeps the date when only the outcome changes', async () => {
    const userId = await newUser();
    const job = await jobs.create(userId, jobInput({ status: 'HR' }));

    const closed = await jobs.update(userId, job._id, { outcome: 'Rejected' });

    expect(closed?.outcome).toBe('Rejected');
    expect(closed?.statusChangedAt.toISOString()).toBe(
      job.statusChangedAt.toISOString()
    );
  });
});
