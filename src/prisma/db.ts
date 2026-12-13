import 'dotenv/config';
import 'temporal-polyfill/full/global';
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
    process.env['DATABASE_URL_UNPOOLED'] || process.env['DATABASE_URL']!;
  return postgres({
    contract,
    url: normalizeSslMode(rawUrl),
    poolOptions: {
      connectionTimeoutMillis: 15_000,
      idleTimeoutMillis: 30_000,
    },
  });
}

const globalForDb = globalThis as unknown as {
  takoraDb?: ReturnType<typeof createDb>;
};

export const db = globalForDb.takoraDb ?? createDb();

if (process.env.NODE_ENV !== 'production') {
  globalForDb.takoraDb = db;
}
