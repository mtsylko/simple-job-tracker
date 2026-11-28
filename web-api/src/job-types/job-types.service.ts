import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BUILT_IN_WORK_TYPES } from '@job-tracker/shared';
import { JobEntity } from '../jobs/job.entity';
import { TaxonomyService } from '../taxonomies/taxonomy.service';
import { JobTypeOptionEntity } from './job-type-option.entity';

@Injectable()
export class JobTypesService extends TaxonomyService<JobTypeOptionEntity> {
  constructor(
    @InjectRepository(JobTypeOptionEntity)
    repository: Repository<JobTypeOptionEntity>,
    @InjectRepository(JobEntity)
    jobRepository: Repository<JobEntity>
  ) {
    super(
      repository,
      jobRepository,
      'typeOptionId',
      BUILT_IN_WORK_TYPES.map((value) => ({ value }))
    );
  }
}
