import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { env } from './env.ts';
import { WASL_ENTITIES } from '../entities/index.ts';

export function createPostgresDataSource(): DataSource {
  return new DataSource({
    type: 'postgres',
    host: env.db.host,
    port: env.db.port,
    username: env.db.username,
    password: env.db.password,
    database: env.db.database,
    ssl: env.db.ssl ? { rejectUnauthorized: false } : false,
    synchronize: env.db.synchronize,
    logging: env.nodeEnv === 'development' && process.env.DB_LOGGING === 'true',
    entities: WASL_ENTITIES,
    poolSize: 10,
  });
}

let activeDataSource: DataSource | null = null;

export function getActiveDataSource(): DataSource | null {
  return activeDataSource;
}

export async function initializePostgresIfConfigured(): Promise<DataSource | null> {
  if (!env.isPostgresConfigured()) {
    return null;
  }
  const ds = createPostgresDataSource();
  await ds.initialize();
  activeDataSource = ds;
  return ds;
}
