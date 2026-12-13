#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/591319d9e4eda6575bf3a073b0ece76ab85a15961c50dad48a16b1e479aafb58/contract';
import endContract from '../../snapshots/591319d9e4eda6575bf3a073b0ece76ab85a15961c50dad48a16b1e479aafb58/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d67420b746b81868daed9b9a56ec5f01ce4a53addf084ef7991bc8c27d10c807/contract';
import startContract from '../../snapshots/d67420b746b81868daed9b9a56ec5f01ce4a53addf084ef7991bc8c27d10c807/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Bildirim',
        columns: [
          col('baslik', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isletmeId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('link', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('mesaj', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('okundu', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('tip', 'text', {
            notNull: true,
            default: lit('BILGI'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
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
      this.createIndex({
        schema: 'public',
        table: 'Bildirim',
        index: 'Bildirim_isletmeId_idx_bb317cda',
        columns: ['isletmeId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Bildirim',
        foreignKey: {
          name: 'Bildirim_isletmeId_fkey',
          columns: ['isletmeId'],
          references: { schema: 'public', table: 'Isletme', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
