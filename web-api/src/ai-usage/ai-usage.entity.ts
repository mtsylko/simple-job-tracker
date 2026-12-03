import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn
} from 'typeorm';

/** One model call and what it cost; a row without tokens is a call still running, or one that reported none. */
@Entity({ name: 'ai_usage' })
@Index('IDX_ai_usage_user_created', ['userId', 'createdAt'])
export class AiUsageEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'text' })
  userId!: string;

  /** What the call was for, such as `job-link-extraction`. */
  @Column({ type: 'text' })
  feature!: string;

  /** Gateway model id, `creator/model`. */
  @Column({ type: 'text' })
  model!: string;

  @Column({ name: 'input_tokens', type: 'int', nullable: true })
  inputTokens!: number | null;

  @Column({ name: 'output_tokens', type: 'int', nullable: true })
  outputTokens!: number | null;

  /** In millionths of a US dollar: the most the call could cost until it settles, then what it did cost. */
  @Column({ name: 'cost_micros', type: 'int' })
  costMicros!: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
