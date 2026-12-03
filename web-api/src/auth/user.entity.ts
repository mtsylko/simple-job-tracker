import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn
} from 'typeorm';
import { DEFAULT_USER_ROLE, type UserRole } from '@job-tracker/shared';

@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryColumn({ type: 'text' })
  id!: string;

  @Column({ type: 'text', unique: true })
  email!: string;

  @Column({ name: 'display_name', type: 'text', nullable: true })
  displayName!: string | null;

  @Column({ name: 'avatar_url', type: 'text', nullable: true })
  avatarUrl!: string | null;

  @Column({ name: 'google_id', type: 'text', unique: true, nullable: true })
  googleId!: string | null;

  @Column({ type: 'text', default: DEFAULT_USER_ROLE })
  role!: UserRole;

  /** Set at sign-up while the preset screen is off, else once the user picks a preset or skips it; null shows that screen. */
  @Column({ name: 'onboarded_at', type: 'timestamptz', nullable: true })
  onboardedAt!: Date | null;

  /** Last signed-in request, kept to `LAST_SEEN_RESOLUTION_MS`; null until the first one after this column existed. */
  @Column({ name: 'last_seen_at', type: 'timestamptz', nullable: true })
  lastSeenAt!: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
