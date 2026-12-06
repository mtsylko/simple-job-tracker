import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { JobsService } from './jobs.service';

/** Idempotent, so a second instance running it too archives nothing. */
@Injectable()
export class JobsArchiveScheduler {
  private readonly logger = new Logger(JobsArchiveScheduler.name);

  constructor(private readonly jobsService: JobsService) {}

  @Cron('0 3 * * *')
  async sweepArchive(): Promise<void> {
    try {
      const archived = await this.jobsService.runAutoArchive();
      if (archived > 0) {
        this.logger.log(`Auto-archived ${archived} applications`);
      }
    } catch (error) {
      // Not rethrown: nothing awaits a scheduled call.
      this.logger.error('Auto-archive sweep failed', error);
    }
  }
}
