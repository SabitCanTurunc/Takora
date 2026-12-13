import { db } from "@/prisma/db";

export type BildirimTipi = "BILGI" | "BASARI" | "UYARI" | "HATA";

export type BildirimKaydi = {
  id: string;
  tip: string;
  baslik: string;
  mesaj: string;
  link: string | null;
  okundu: boolean;
  createdAt: Date;
};

export async function bildirimOlustur({
  isletmeId,
  baslik,
  mesaj,
  tip = "BILGI",
  link,
}: {
  isletmeId: string;
  baslik: string;
  mesaj: string;
  tip?: BildirimTipi;
  link?: string | null;
}) {
  try {
    await db.orm.public.Bildirim.create({
      isletmeId,
      tip,
      baslik,
      mesaj,
      link: link || null,
    });
  } catch (error) {
    // Bildirim kaydı ana işlemi engellememeli.
    console.error("Bildirim oluşturulamadı:", error);
  }
}

export async function bildirimleriGetir(
  isletmeId: string,
  limit = 20
): Promise<BildirimKaydi[]> {
  const kayitlar = await db.orm.public.Bildirim.where({ isletmeId }).all();
  return kayitlar
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, limit) as BildirimKaydi[];
}

export async function bildirimOku(id: string, isletmeId: string) {
  const kayit = await db.orm.public.Bildirim.where({ id, isletmeId }).first();
  if (!kayit) return false;
  if (!kayit.okundu) {
    await db.orm.public.Bildirim.where({ id }).update({ okundu: true });
  }
  return true;
}

export async function tumBildirimleriOku(isletmeId: string) {
  await db.orm.public.Bildirim.where({ isletmeId, okundu: false }).update({
    okundu: true,
  });
}
