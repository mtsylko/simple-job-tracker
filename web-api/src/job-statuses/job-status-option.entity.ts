import { Column, Entity, Unique } from 'typeorm';
import type { JobStatusColor } from '@job-tracker/shared';
import { TaxonomyOptionEntity } from '../taxonomies/taxonomy-option.entity';

@Entity({ name: 'job_statuses' })
@Unique(['userId', 'value'])
export class JobStatusOptionEntity extends TaxonomyOptionEntity {
  /** Accent hex (`#rrggbb`); the client derives the badge's fill and text from it. */
  @Column({ type: 'text' })
  color!: JobStatusColor;

  @Column({ name: 'show_as_tab', type: 'boolean', default: false })
  showAsTab!: boolean;
}
