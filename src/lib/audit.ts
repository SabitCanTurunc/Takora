import { db } from "@/prisma/db";

export interface AuditLogInput {
  isletmeId?: string | null;
  userId?: string | null;
  impersonatorId?: string | null;
  eylem: string;
  hedefTip: string;
  hedefId?: string | null;
  detay?: Record<string, unknown> | string | null;
}

export async function logYaz(girdi: AuditLogInput): Promise<void> {
  try {
    const detayStr =
      girdi.detay == null
        ? null
        : typeof girdi.detay === "string"
        ? girdi.detay
        : JSON.stringify(girdi.detay);

    await db.orm.public.AuditLog.create({
      isletmeId: girdi.isletmeId ?? null,
      userId: girdi.userId ?? null,
      impersonatorId: girdi.impersonatorId ?? null,
      eylem: girdi.eylem,
      hedefTip: girdi.hedefTip,
      hedefId: girdi.hedefId ?? null,
      detay: detayStr,
    });
  } catch (err) {
    console.error("[AuditLog] Kayıt yazılamadı:", err);
  }
}
