import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().url().optional(),
  PGHOST: z.string().min(1).optional(),
  PGPORT: z.coerce.number().int().min(1).max(65535).default(5432),
  PGUSER: z.string().min(1).optional(),
  PGPASSWORD: z.string().min(1).optional(),
  PGDATABASE: z.string().min(1).optional(),
  FRONTEND_ORIGIN: z.string().url().default('http://localhost:5173'),
  LOG_LEVEL: z.string().default('info'),
}).refine(value => value.DATABASE_URL || (value.PGHOST && value.PGUSER && value.PGPASSWORD && value.PGDATABASE), {
  message: 'Set DATABASE_URL or all PGHOST, PGUSER, PGPASSWORD, and PGDATABASE variables',
});

export function getConfig() {
  return schema.parse(process.env);
}
