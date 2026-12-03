import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { AiUsageEntity } from './ai-usage.entity';

export const MICROS_PER_USD = 1_000_000;

/** The current calendar month's first instant, UTC, as SQL: budgets and the admin list both count from it. */
export const MONTH_START_SQL = `date_trunc('month', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'`;

export type AiUsageReservation = {
  feature: string;
  model: string;
  costMicros: number;
};

export type AiUsageSettlement = {
  inputTokens: number | null;
  outputTokens: number | null;
  costMicros: number;
};

/** The ledger of model calls: each one is written before it runs and settled once its cost is known. */
@Injectable()
export class AiUsageService {
  constructor(
    @InjectRepository(AiUsageEntity)
    private readonly repo: Repository<AiUsageEntity>
  ) {}

  /** This month's spend in micros, a call still running counted at the most it may cost. */
  spentThisMonth(userId: string): Promise<number> {
    return this.sumThisMonth(this.repo.manager, userId);
  }

  /** The new row's id, or null once the month has reached `limitMicros`; under a per-user lock, so only one call can take it past. */
  reserve(
    userId: string,
    entry: AiUsageReservation,
    limitMicros: number | null
  ): Promise<string | null> {
    return this.repo.manager.transaction(async (manager) => {
      await manager.query(
        `SELECT pg_advisory_xact_lock(hashtext('ai-usage:' || $1))`,
        [userId]
      );

      if (
        limitMicros !== null &&
        (await this.sumThisMonth(manager, userId)) >= limitMicros
      ) {
        return null;
      }

      const { identifiers } = await manager.insert(AiUsageEntity, {
        userId,
        ...entry
      });
      return (identifiers[0] as { id: string }).id;
    });
  }

  async settle(id: string, settlement: AiUsageSettlement): Promise<void> {
    await this.repo.update({ id }, settlement);
  }

  private async sumThisMonth(
    manager: EntityManager,
    userId: string
  ): Promise<number> {
    // SUM of integers is a bigint, which the driver hands back as a string.
    const [{ spent }] = await manager.query<{ spent: string }[]>(
      `SELECT COALESCE(SUM(cost_micros), 0) AS spent FROM ai_usage
       WHERE user_id = $1 AND created_at >= ${MONTH_START_SQL}`,
      [userId]
    );
    return Number(spent);
  }
}
