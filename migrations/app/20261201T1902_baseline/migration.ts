#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/d67420b746b81868daed9b9a56ec5f01ce4a53addf084ef7991bc8c27d10c807/contract';
import endContract from '../../snapshots/d67420b746b81868daed9b9a56ec5f01ce4a53addf084ef7991bc8c27d10c807/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Account',
        columns: [
          col('access_token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('expires_at', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id_token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('provider', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('providerAccountId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('refresh_token', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('scope', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('session_state', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('token_type', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Arac',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isletmeId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('km', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('marka', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('model', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('musteriId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notlar', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('plaka', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('renk', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('yil', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Is',
        columns: [
          col('aciklama', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('aracId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('asama', 'text', {
            notNull: true,
            default: lit('BEKLIYOR'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('baslik', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('gercekTutar', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isletmeId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('km', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('musteriId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('odemeDurumu', 'text', {
            notNull: true,
            default: lit('ODENMEDI'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('oncelik', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('tahminiTutar', 'float8', { codecRef: { codecId: 'pg/float8@1' } }),
          col('takipToken', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('takipTokenExpiresAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('teslimTarihi', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Is_asama_check_b64b0b72',
            sql`"asama" IN ('BEKLIYOR', 'DEVAM_EDIYOR', 'TAMAMLANDI', 'TESLIM_EDILDI', 'IPTAL')`,
          ),
          checkExpression(
            'Is_odemeDurumu_check_d6e60b0e',
            sql`"odemeDurumu" IN ('ODENMEDI', 'KISMI_ODENDI', 'ODENDI')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'IsFoto',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tip', 'text', {
            notNull: true,
            default: lit('FOTO'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'IsNot',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('icerik', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Isletme',
        columns: [
          col('ad', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('adres', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('aktif', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('logoUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('plan', 'text', {
            notNull: true,
            default: lit('FREE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('sektor', 'text', {
            notNull: true,
            default: lit('oto-servis'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('telefon', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'IsletmeUye',
        columns: [
          col('aktif', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isletmeId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('rol', 'text', {
            notNull: true,
            default: lit('CALISAN'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'IsletmeUye_rol_check_9910290e',
            sql`"rol" IN ('SAHIP', 'YONETICI', 'CALISAN')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Musteri',
        columns: [
          col('ad', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isletmeId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notlar', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('soyad', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('telefon', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'OcrKullanim',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isletmeId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sayi', 'int4', {
            notNull: true,
            default: lit(1),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('tarih', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Odeme',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('isletmeId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('musteriId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notlar', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('tarih', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('tutar', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Randevu',
        columns: [
          col('baslik', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('durum', 'text', {
            notNull: true,
            default: lit('BEKLIYOR'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isletmeId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('musteriId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('notlar', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('sure', 'int4', {
            notNull: true,
            default: lit(60),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('tarih', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'Randevu_durum_check_1e50a119',
            sql`"durum" IN ('BEKLIYOR', 'ONAYLANDI', 'IPTAL', 'TAMAMLANDI')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'Session',
        columns: [
          col('expires', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sessionToken', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('emailVerified', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('image', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('passwordHash', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'VerificationToken',
        columns: [
          col('expires', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('identifier', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('token', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'WhatsappMesaj',
        columns: [
          col('aliciTelefon', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('durum', 'text', {
            notNull: true,
            default: lit('BEKLIYOR'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('hata', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('icerik', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isletmeId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('sablonKey', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Account',
        constraint: 'Account_provider_providerAccountId_key',
        columns: ['provider', 'providerAccountId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Is',
        constraint: 'Is_takipToken_key',
        columns: ['takipToken'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Isletme',
        constraint: 'Isletme_slug_key',
        columns: ['slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'IsletmeUye',
        constraint: 'IsletmeUye_isletmeId_userId_key',
        columns: ['isletmeId', 'userId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Session',
        constraint: 'Session_sessionToken_key',
        columns: ['sessionToken'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'VerificationToken',
        constraint: 'VerificationToken_token_key',
        columns: ['token'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'VerificationToken',
        constraint: 'VerificationToken_identifier_token_key',
        columns: ['identifier', 'token'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Account',
        index: 'Account_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Arac',
        index: 'Arac_isletmeId_idx_bb317cda',
        columns: ['isletmeId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Arac',
        index: 'Arac_musteriId_idx_ccb72076',
        columns: ['musteriId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Is',
        index: 'Is_aracId_idx_037aa4f2',
        columns: ['aracId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Is',
        index: 'Is_isletmeId_idx_bb317cda',
        columns: ['isletmeId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Is',
        index: 'Is_musteriId_idx_ccb72076',
        columns: ['musteriId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'IsFoto',
        index: 'IsFoto_isId_idx_8a056401',
        columns: ['isId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'IsNot',
        index: 'IsNot_isId_idx_8a056401',
        columns: ['isId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'IsletmeUye',
        index: 'IsletmeUye_isletmeId_idx_bb317cda',
        columns: ['isletmeId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'IsletmeUye',
        index: 'IsletmeUye_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Musteri',
        index: 'Musteri_isletmeId_idx_bb317cda',
        columns: ['isletmeId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'OcrKullanim',
        index: 'OcrKullanim_isletmeId_idx_bb317cda',
        columns: ['isletmeId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Odeme',
        index: 'Odeme_isId_idx_8a056401',
        columns: ['isId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Odeme',
        index: 'Odeme_isletmeId_idx_bb317cda',
        columns: ['isletmeId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Odeme',
        index: 'Odeme_musteriId_idx_ccb72076',
        columns: ['musteriId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Randevu',
        index: 'Randevu_isletmeId_idx_bb317cda',
        columns: ['isletmeId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Randevu',
        index: 'Randevu_musteriId_idx_ccb72076',
        columns: ['musteriId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Session',
        index: 'Session_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'WhatsappMesaj',
        index: 'WhatsappMesaj_isletmeId_idx_bb317cda',
        columns: ['isletmeId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Account',
        foreignKey: {
          name: 'Account_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Arac',
        foreignKey: {
          name: 'Arac_isletmeId_fkey',
          columns: ['isletmeId'],
          references: { schema: 'public', table: 'Isletme', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Arac',
        foreignKey: {
          name: 'Arac_musteriId_fkey',
          columns: ['musteriId'],
          references: { schema: 'public', table: 'Musteri', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Is',
        foreignKey: {
          name: 'Is_isletmeId_fkey',
          columns: ['isletmeId'],
          references: { schema: 'public', table: 'Isletme', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Is',
        foreignKey: {
          name: 'Is_musteriId_fkey',
          columns: ['musteriId'],
          references: { schema: 'public', table: 'Musteri', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Is',
        foreignKey: {
          name: 'Is_aracId_fkey',
          columns: ['aracId'],
          references: { schema: 'public', table: 'Arac', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'IsFoto',
        foreignKey: {
          name: 'IsFoto_isId_fkey',
          columns: ['isId'],
          references: { schema: 'public', table: 'Is', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'IsNot',
        foreignKey: {
          name: 'IsNot_isId_fkey',
          columns: ['isId'],
          references: { schema: 'public', table: 'Is', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'IsletmeUye',
        foreignKey: {
          name: 'IsletmeUye_isletmeId_fkey',
          columns: ['isletmeId'],
          references: { schema: 'public', table: 'Isletme', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'IsletmeUye',
        foreignKey: {
          name: 'IsletmeUye_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Musteri',
        foreignKey: {
          name: 'Musteri_isletmeId_fkey',
          columns: ['isletmeId'],
          references: { schema: 'public', table: 'Isletme', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'OcrKullanim',
        foreignKey: {
          name: 'OcrKullanim_isletmeId_fkey',
          columns: ['isletmeId'],
          references: { schema: 'public', table: 'Isletme', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Odeme',
        foreignKey: {
          name: 'Odeme_isletmeId_fkey',
          columns: ['isletmeId'],
          references: { schema: 'public', table: 'Isletme', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Odeme',
        foreignKey: {
          name: 'Odeme_musteriId_fkey',
          columns: ['musteriId'],
          references: { schema: 'public', table: 'Musteri', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Odeme',
        foreignKey: {
          name: 'Odeme_isId_fkey',
          columns: ['isId'],
          references: { schema: 'public', table: 'Is', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Randevu',
        foreignKey: {
          name: 'Randevu_isletmeId_fkey',
          columns: ['isletmeId'],
          references: { schema: 'public', table: 'Isletme', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Randevu',
        foreignKey: {
          name: 'Randevu_musteriId_fkey',
          columns: ['musteriId'],
          references: { schema: 'public', table: 'Musteri', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Session',
        foreignKey: {
          name: 'Session_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WhatsappMesaj',
        foreignKey: {
          name: 'WhatsappMesaj_isletmeId_fkey',
          columns: ['isletmeId'],
          references: { schema: 'public', table: 'Isletme', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
