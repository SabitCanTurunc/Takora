"use server";

import { db } from "@/prisma/db";
import { revalidatePath } from "next/cache";
import { aktifIsletmeId, yetkiKontrol } from "@/lib/tenant";
import { bildirimOlustur } from "@/lib/bildirim";

export async function borcOdemeEkle(musteriId: string, formData: FormData) {
  await yetkiKontrol("YONETICI");
  const isletmeId = await aktifIsletmeId();

  const musteri = await db.orm.public.Musteri.where({
    id: musteriId,
    isletmeId,
  }).first();
  if (!musteri) return { hata: "Müşteri bulunamadı." };

  const tutarRaw = String(formData.get("tutar") || "").trim();
  const isIdRaw = String(formData.get("isId") || "").trim();
  const tarihRaw = String(formData.get("tarih") || "").trim();
  const notlar = String(formData.get("notlar") || "").trim();

  const tutar = Number(tutarRaw);
  if (!tutar || tutar <= 0) return { hata: "Geçerli bir tutar girin." };

  let gecerliIsId: string | null = null;
  if (isIdRaw) {
    const is = await db.orm.public.Is.where({
      id: isIdRaw,
      isletmeId,
    }).first();
    if (!is) return { hata: "Seçilen iş bulunamadı." };
    gecerliIsId = is.id;
  }

  const tarih = tarihRaw ? new Date(`${tarihRaw}T12:00:00`) : new Date();

  await db.orm.public.Odeme.create({
    isletmeId,
    musteriId,
    isId: gecerliIsId,
    tutar,
    tarih: Number.isNaN(tarih.getTime()) ? new Date() : tarih,
    notlar: notlar || null,
  });

  const [musteriIsleri, musteriOdemeleri] = await Promise.all([
    db.orm.public.Is.where({ isletmeId, musteriId }).all(),
    db.orm.public.Odeme.where({ isletmeId, musteriId }).all(),
  ]);
  const toplam = musteriIsleri.reduce(
    (ara, is) => ara + (is.gercekTutar ?? is.tahminiTutar ?? 0),
    0
  );
  const odenen = musteriOdemeleri.reduce((ara, odeme) => ara + odeme.tutar, 0);
  const kapandi = toplam > 0 && odenen >= toplam;

  await bildirimOlustur({
    isletmeId,
    tip: kapandi ? "BASARI" : "BILGI",
    baslik: kapandi ? "Müşteri borcu kapandı" : "Tahsilat alındı",
    mesaj: `${musteri.ad} için ${tutar.toLocaleString("tr-TR")} ₺ tahsilat kaydedildi.${
      kapandi ? " Borç defterinden kaldırıldı." : ""
    }`,
    link: "/borc-defteri",
  });

  revalidatePath("/borc-defteri");
  revalidatePath("/isler");
  revalidatePath("/musteriler");
  revalidatePath("/dashboard");
  return null;
}

export async function borcOdemeGuncelle(odemeId: string, formData: FormData) {
  await yetkiKontrol("YONETICI");
  const isletmeId = await aktifIsletmeId();

  const odeme = await db.orm.public.Odeme.where({
    id: odemeId,
    isletmeId,
  }).first();
  if (!odeme) return { hata: "Ödeme bulunamadı." };

  const tutarRaw = String(formData.get("tutar") || "").trim();
  const tarihRaw = String(formData.get("tarih") || "").trim();
  const notlar = String(formData.get("notlar") || "").trim();

  const tutar = Number(tutarRaw);
  if (!tutar || tutar <= 0) return { hata: "Geçerli bir tutar girin." };

  const tarih = tarihRaw ? new Date(`${tarihRaw}T12:00:00`) : odeme.tarih;

  await db.orm.public.Odeme.where({ id: odemeId }).update({
    tutar,
    tarih: Number.isNaN(tarih.getTime()) ? odeme.tarih : tarih,
    notlar: notlar || null,
  });

  revalidatePath("/borc-defteri");
  revalidatePath("/isler");
  revalidatePath("/musteriler");
  revalidatePath("/dashboard");
  return null;
}
