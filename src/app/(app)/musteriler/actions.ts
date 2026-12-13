"use server";

import { db } from "@/prisma/db";
import { revalidatePath } from "next/cache";
import { aktifIsletmeId, yetkiKontrol } from "@/lib/tenant";
import { telefonEsitMi } from "@/lib/utils";

export async function musteriEkle(formData: FormData) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const adSoyad = String(formData.get("adSoyad") || "").trim();
  const telefon = String(formData.get("telefon") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const notlar = String(formData.get("notlar") || "").trim();

  if (!adSoyad || !telefon) {
    return { hata: "Ad soyad ve telefon zorunludur." };
  }

  const mevcutlar = await db.orm.public.Musteri.where({ isletmeId }).all();
  const mevcut = mevcutlar.find((m) => telefonEsitMi(m.telefon, telefon));
  if (mevcut) {
    return { hata: "Bu telefon numarası zaten kayıtlı." };
  }

  await db.orm.public.Musteri.create({
    isletmeId,
    ad: adSoyad,
    telefon,
    email: email || null,
    notlar: notlar || null,
  });

  revalidatePath("/musteriler");
  revalidatePath("/dashboard");
  return null;
}

export async function musteriGuncelle(musteriId: string, formData: FormData) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const mevcutMusteri = await db.orm.public.Musteri.where({ id: musteriId, isletmeId }).first();
  if (!mevcutMusteri) return { hata: "Müşteri bulunamadı." };

  const adSoyad = String(formData.get("adSoyad") || "").trim();
  const telefon = String(formData.get("telefon") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const notlar = String(formData.get("notlar") || "").trim();

  if (!adSoyad || !telefon) {
    return { hata: "Ad soyad ve telefon zorunludur." };
  }

  const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
  const cakisan = musteriler.find(
    (m) => m.id !== musteriId && telefonEsitMi(m.telefon, telefon)
  );
  if (cakisan) {
    return { hata: "Bu telefon numarası başka bir müşteride kayıtlı." };
  }

  await db.orm.public.Musteri.where({ id: musteriId }).update({
    ad: adSoyad,
    soyad: null,
    telefon,
    email: email || null,
    notlar: notlar || null,
  });

  revalidatePath("/musteriler");
  revalidatePath("/isler");
  revalidatePath("/araclar");
  revalidatePath("/borc-defteri");
  revalidatePath("/randevular");
  revalidatePath("/dashboard");
  return null;
}

export async function musteriSil(musteriId: string) {
  await yetkiKontrol("YONETICI");
  const isletmeId = await aktifIsletmeId();

  const musteri = await db.orm.public.Musteri.where({ id: musteriId, isletmeId }).first();
  if (!musteri) return { hata: "Müşteri bulunamadı." };

  const isler = await db.orm.public.Is.where({ isletmeId, musteriId }).all();
  if (isler.length > 0) {
    return { hata: "Bu müşteriye ait iş kayıtları bulunduğu için silinemez." };
  }

  await db.orm.public.Musteri.where({ id: musteriId }).delete();

  revalidatePath("/musteriler");
  revalidatePath("/araclar");
  revalidatePath("/borc-defteri");
  revalidatePath("/dashboard");
  return null;
}