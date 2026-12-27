import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const ephemeralJwtSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3000),
  appUrl: process.env.APP_URL || '',
  jwtSecret: process.env.JWT_SECRET?.trim() || ephemeralJwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d',
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  db: {
    host: process.env.SQL_HOST?.trim() || process.env.PGHOST?.trim() || '',
    port: Number(process.env.SQL_PORT || process.env.PGPORT || 5432),
    username: process.env.SQL_USER?.trim() || process.env.PGUSER?.trim() || '',
    password: process.env.SQL_PASSWORD || process.env.PGPASSWORD || '',
    database: process.env.SQL_DB_NAME?.trim() || process.env.PGDATABASE?.trim() || '',
    ssl: process.env.SQL_SSL === 'true',
    // Never auto-synchronize schema in production to prevent accidental column drops.
    synchronize:
      process.env.NODE_ENV !== 'production' && process.env.DB_SYNCHRONIZE !== 'false',
  },
  redisUrl: process.env.REDIS_URL?.trim() || '',
  isPostgresConfigured(): boolean {
    return Boolean(this.db.host && this.db.username && this.db.database);
  },
};
