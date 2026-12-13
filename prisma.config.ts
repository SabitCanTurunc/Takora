import 'dotenv/config';
import { definePrismaConfig } from '@prisma/cli-engine';
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';

const rawUrl =
  process.env['DATABASE_URL_UNPOOLED'] || process.env['DATABASE_URL'] || '';

export default definePrismaConfig({
  orm: ormConfig({
    contract: "./src/prisma/contract.prisma",
    db: {
      connection: rawUrl.replace(
        /([?&]sslmode=)(?:prefer|require|verify-ca)\b/i,
        "$1verify-full"
      ),
    },
  }),
});
