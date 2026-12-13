import { db } from "@/prisma/db";
import { planBilgisi } from "@/lib/planlar";

export async function ocrLimitKontrol(
  isletmeId: string,
  plan: string
): Promise<string | null> {
  const limit = planBilgisi(plan).gunlukOcrLimiti;
  if (limit === null) return null;

  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);

  const kullanimlar = await db.orm.public.OcrKullanim.where({ isletmeId }).all();
  const bugunKullanim = kullanimlar.filter(
    (k) => new Date(k.tarih) >= bugun
  ).length;

  if (bugunKullanim >= limit) {
    return `Günlük ücretsiz OCR limiti (${limit}) doldu. Premium'a geçin.`;
  }
  return null;
}
