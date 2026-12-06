import type { JobCustomFields } from '@job-tracker/shared';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn
} from 'typeorm';
import { JobRoleOptionEntity } from '../job-roles/job-role-option.entity';
import { JobLevelOptionEntity } from '../job-levels/job-level-option.entity';
import { JobTypeOptionEntity } from '../job-types/job-type-option.entity';
import { JobStatusOptionEntity } from '../job-statuses/job-status-option.entity';
import { JobOutcomeOptionEntity } from '../job-outcomes/job-outcome-option.entity';
import { JobEmploymentTypeOptionEntity } from '../job-employment-types/job-employment-type-option.entity';
import { JobContractTypeOptionEntity } from '../job-contract-types/job-contract-type-option.entity';

@Entity({ name: 'jobs' })
@Index(['userId'])
export class JobEntity {
  @PrimaryColumn({ type: 'text' })
  id!: string;

  @Column({ name: 'user_id', type: 'text', nullable: true })
  userId!: string;

  @Column({ type: 'text' })
  company!: string;

  @Column({ name: 'is_product_company', type: 'boolean' })
  isProductCompany!: boolean;

  @Column({ name: 'job_post_link', type: 'text' })
  jobPostLink!: string;

  @Column({ type: 'text', nullable: true })
  location!: string | null;

  @Column({ name: 'salary_range', type: 'text', nullable: true })
  salaryRange!: string | null;

  @Column({ name: 'salary_expectations', type: 'text', nullable: true })
  salaryExpectations!: string | null;

  @Column({ name: 'applied_at', type: 'timestamptz' })
  appliedAt!: Date;

  @Column({ type: 'text' })
  cv!: string;

  // RESTRICT: the service archives an option in use instead of deleting it.
  @ManyToOne(() => JobRoleOptionEntity, {
    onDelete: 'RESTRICT',
    nullable: true
  })
  @JoinColumn({ name: 'role_option_id' })
  roleOption!: JobRoleOptionEntity | null;

  @Column({ name: 'role_option_id', type: 'text', nullable: true })
  roleOptionId!: string | null;

  @ManyToOne(() => JobLevelOptionEntity, {
    onDelete: 'RESTRICT',
    nullable: true
  })
  @JoinColumn({ name: 'level_option_id' })
  levelOption!: JobLevelOptionEntity | null;

  @Column({ name: 'level_option_id', type: 'text', nullable: true })
  levelOptionId!: string | null;

  @ManyToOne(() => JobTypeOptionEntity, {
    onDelete: 'RESTRICT',
    nullable: true
  })
  @JoinColumn({ name: 'type_option_id' })
  typeOption!: JobTypeOptionEntity | null;

  @Column({ name: 'type_option_id', type: 'text', nullable: true })
  typeOptionId!: string | null;

  // Employment type is the working time, contract type the legal form.
  @ManyToOne(() => JobEmploymentTypeOptionEntity, {
    onDelete: 'RESTRICT',
    nullable: true
  })
  @JoinColumn({ name: 'employment_type_option_id' })
  employmentTypeOption!: JobEmploymentTypeOptionEntity | null;

  @Column({ name: 'employment_type_option_id', type: 'text', nullable: true })
  employmentTypeOptionId!: string | null;

  @ManyToOne(() => JobContractTypeOptionEntity, {
    onDelete: 'RESTRICT',
    nullable: true
  })
  @JoinColumn({ name: 'contract_type_option_id' })
  contractTypeOption!: JobContractTypeOptionEntity | null;

  @Column({ name: 'contract_type_option_id', type: 'text', nullable: true })
  contractTypeOptionId!: string | null;

  @ManyToOne(() => JobStatusOptionEntity, {
    onDelete: 'RESTRICT',
    nullable: true
  })
  @JoinColumn({ name: 'status_option_id' })
  statusOption!: JobStatusOptionEntity | null;

  @Column({ name: 'status_option_id', type: 'text', nullable: true })
  statusOptionId!: string | null;

  // Outcome is why the application ended.
  @ManyToOne(() => JobOutcomeOptionEntity, {
    onDelete: 'RESTRICT',
    nullable: true
  })
  @JoinColumn({ name: 'outcome_option_id' })
  outcomeOption!: JobOutcomeOptionEntity | null;

  @Column({ name: 'outcome_option_id', type: 'text', nullable: true })
  outcomeOptionId!: string | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({ name: 'application_questions', type: 'text', nullable: true })
  applicationQuestions!: string | null;

  /** Values for user-defined fields, keyed by `JobFieldDefinitionEntity.key`. */
  @Column({
    name: 'custom_fields',
    type: 'jsonb',
    default: () => "'{}'::jsonb"
  })
  customFields!: JobCustomFields;

  /** Drops the job out of the default list; set from the row menu or by the nightly sweep. */
  @Column({ name: 'archived_at', type: 'timestamptz', nullable: true })
  archivedAt!: Date | null;

  @Column({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @Column({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  // Unlike `updatedAt`, moves only when the status itself changes.
  @Column({ name: 'status_changed_at', type: 'timestamptz' })
  statusChangedAt!: Date;
}
