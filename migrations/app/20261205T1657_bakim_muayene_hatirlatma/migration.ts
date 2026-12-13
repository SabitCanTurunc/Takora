#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/4bfd4dd9aa7b5675c91b53bc590e1a7977b17ee07bf81e30964d074e8092cc5f/contract';
import endContract from '../../snapshots/4bfd4dd9aa7b5675c91b53bc590e1a7977b17ee07bf81e30964d074e8092cc5f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d53212fed815f1ddfdc22ee78eb1a0625b56b9f896d887922bc15a5a151dcead/contract';
import startContract from '../../snapshots/d53212fed815f1ddfdc22ee78eb1a0625b56b9f896d887922bc15a5a151dcead/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Arac',
        column: col('muayeneHatirlatmaGonderildiAt', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Arac',
        column: col('muayeneTarihi', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Is',
        column: col('bakimHatirlatmaGonderildiAt', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Is',
        column: col('sonrakiBakimTarihi', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
