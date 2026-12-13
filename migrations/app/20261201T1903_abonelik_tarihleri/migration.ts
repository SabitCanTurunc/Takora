#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/d53212fed815f1ddfdc22ee78eb1a0625b56b9f896d887922bc15a5a151dcead/contract';
import endContract from '../../snapshots/d53212fed815f1ddfdc22ee78eb1a0625b56b9f896d887922bc15a5a151dcead/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d67420b746b81868daed9b9a56ec5f01ce4a53addf084ef7991bc8c27d10c807/contract';
import startContract from '../../snapshots/d67420b746b81868daed9b9a56ec5f01ce4a53addf084ef7991bc8c27d10c807/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Isletme',
        column: col('planBaslangicTarihi', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Isletme',
        column: col('planBitisTarihi', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
