import 'dotenv/config';
import 'temporal-polyfill/full/global';
import { Pool } from 'pg';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

function normalizeSslMode(url: string): string {
  return url.replace(
    /([?&]sslmode=)(?:prefer|require|verify-ca)\b/i,
    "$1verify-full"
  );
}

function createDb() {
  const rawUrl =
    process.env['DATABASE_URL'] || process.env['DATABASE_URL_UNPOOLED']!;
  const pool = new Pool({
    connectionString: normalizeSslMode(rawUrl),
    max: 5,
    connectionTimeoutMillis: 15_000,
    idleTimeoutMillis: 30_000,
  });
  return postgres({
    contract,
    pg: pool,
  });
}

const globalForDb = globalThis as unknown as {
  takoraDb?: ReturnType<typeof createDb>;
};

export const db = globalForDb.takoraDb ?? createDb();
globalForDb.takoraDb = db;
