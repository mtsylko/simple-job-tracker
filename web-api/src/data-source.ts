import 'reflect-metadata';
// The CLI does not boot Nest, so it loads the same env files main.ts does.
import './load-env';
import path from 'node:path';
import { DataSource } from 'typeorm';

/** Without Nest's `autoLoadEntities`, entities are globbed from `src` under ts-node or `dist` once built. */
export const AppDataSource = new DataSource({
  type: 'postgres',
  url:
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    'postgres://postgres:postgres@localhost:5432/job_tracker',
  entities: [path.join(__dirname, '**', '*.entity.{ts,js}')],
  migrations: [path.join(__dirname, 'migrations', '*.{ts,js}')],
  synchronize: false
});
