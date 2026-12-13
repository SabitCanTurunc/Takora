"use server";

import { db } from "@/prisma/db";
import { revalidatePath } from "next/cache";
import { aktifIsletmeId, yetkiKontrol } from "@/lib/tenant";
import { aracBilgiExtract } from "@/lib/ai";
import { ocrLimitKontrol } from "@/lib/ocr-limit";
import { planBilgisi } from "@/lib/planlar";
import { plakaNormalize } from "@/lib/utils";
import sharp from "sharp";

export async function aracEkle(formData: FormData) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const plakaRaw = String(formData.get("plaka") || "").trim().toUpperCase();
  const plaka = plakaRaw === "-" ? "" : plakaRaw;
  const markaRaw = String(formData.get("marka") || "").trim();
  const modelRaw = String(formData.get("model") || "").trim();
  const marka = markaRaw === "-" ? "" : markaRaw;
  const model = modelRaw === "-" ? "" : modelRaw;
  const yilRaw = String(formData.get("yil") || "").trim();
  const kmRaw = String(formData.get("km") || "").trim();
  const muayeneRaw = String(formData.get("muayeneTarihi") || "").trim();
  const musteriAdRaw = String(formData.get("musteri") || "").trim();
  const musteriAd = musteriAdRaw === "-" ? "" : musteriAdRaw;
  const telefon = String(formData.get("telefon") || "").trim();

  if (!plaka || !musteriAd) {
    return { hata: "Plaka ve müşteri adı zorunludur." };
  }

  const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
  let musteri = telefon
    ? musteriler.find((m) => m.telefon && m.telefon.replace(/\D/g, "") === telefon.replace(/\D/g, ""))
    : musteriler.find((m) => m.ad === musteriAd);

  if (!musteri) {
    musteri = await db.orm.public.Musteri.create({
      isletmeId,
      ad: musteriAd,
      telefon: telefon || null,
    });
  }

  const temizPlaka = plaka.replace(/\s+/g, "").toUpperCase();
  const musteriIds = musteriler.map((m) => m.id);
  const mevcutAraclar =
    musteriIds.length > 0
      ? await db.orm.public.Arac.where((a) => a.musteriId.in(musteriIds)).all()
      : [];
  const plakaMevcut = mevcutAraclar.find(
    (a) => a.plaka && a.plaka.replace(/\s+/g, "").toUpperCase() === temizPlaka
  );
  if (plakaMevcut) {
    return { hata: "Bu plaka zaten kayıtlı." };
  }

  await db.orm.public.Arac.create({
    isletmeId,
    musteriId: musteri.id,
    plaka,
    plakaNormalize: plakaNormalize(plaka) || null,
    marka: marka || null,
    model: model || null,
    yil: yilRaw ? Number(yilRaw) : null,
    km: kmRaw ? Number(kmRaw) : null,
    muayeneTarihi: muayeneRaw ? new Date(muayeneRaw) : null,
  });

  revalidatePath("/araclar");
  revalidatePath("/musteriler");
  revalidatePath("/dashboard");
  return null;
}

export async function aracGuncelle(aracId: string, formData: FormData) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
  const musteriIds = musteriler.map((m) => m.id);
  const araclar =
    musteriIds.length > 0
      ? await db.orm.public.Arac.where((a) => a.musteriId.in(musteriIds)).all()
      : [];
  const mevcut = araclar.find((a) => a.id === aracId);
  if (!mevcut) return { hata: "Araç bulunamadı." };

  const plaka = String(formData.get("plaka") || "").trim().toUpperCase();
  const marka = String(formData.get("marka") || "").trim();
  const model = String(formData.get("model") || "").trim();
  const yilRaw = String(formData.get("yil") || "").trim();
  const kmRaw = String(formData.get("km") || "").trim();
  const muayeneRaw = String(formData.get("muayeneTarihi") || "").trim();

  if (!plaka) return { hata: "Plaka zorunludur." };

  const temizPlaka = plaka.replace(/\s+/g, "").toUpperCase();
  const cakisan = araclar.find(
    (a) =>
      a.id !== aracId &&
      a.plaka &&
      a.plaka.replace(/\s+/g, "").toUpperCase() === temizPlaka
  );
  if (cakisan) return { hata: "Bu plaka başka bir araçta kayıtlı." };

  const yeniMuayene = muayeneRaw ? new Date(muayeneRaw) : null;
  const eskiMuayeneIso = mevcut.muayeneTarihi
    ? new Date(mevcut.muayeneTarihi).toISOString().split("T")[0]
    : "";
  const muayeneDegisti = muayeneRaw !== eskiMuayeneIso;

  await db.orm.public.Arac.where({ id: aracId }).update({
    plaka,
    plakaNormalize: plakaNormalize(plaka) || null,
    marka: marka || null,
    model: model || null,
    yil: yilRaw ? Number(yilRaw) : null,
    km: kmRaw ? Number(kmRaw) : null,
    muayeneTarihi: yeniMuayene,
    ...(muayeneDegisti ? { muayeneHatirlatmaGonderildiAt: null } : {}),
  });

  revalidatePath("/araclar");
  revalidatePath("/musteriler");
  revalidatePath("/isler");
  revalidatePath("/dashboard");
  return null;
}

export async function aracSil(aracId: string) {
  await yetkiKontrol("YONETICI");
  const isletmeId = await aktifIsletmeId();

  const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
  const musteriIds = musteriler.map((m) => m.id);
  const araclar =
    musteriIds.length > 0
      ? await db.orm.public.Arac.where((a) => a.musteriId.in(musteriIds)).all()
      : [];
  const mevcut = araclar.find((a) => a.id === aracId);
  if (!mevcut) return { hata: "Araç bulunamadı." };

  const isler = await db.orm.public.Is.where({ isletmeId, aracId }).all();
  if (isler.length > 0) {
    return { hata: "Bu araca ait iş kayıtları bulunduğu için silinemez." };
  }

  await db.orm.public.Arac.where({ id: aracId }).delete();

  revalidatePath("/araclar");
  revalidatePath("/musteriler");
  revalidatePath("/dashboard");
  return null;
}
export async function ruhsatOcr(formData: FormData) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const isletme = await db.orm.public.Isletme.where({ id: isletmeId }).first();
  const plan = planBilgisi(isletme?.plan, isletme?.planBitisTarihi).kod;

  const file = formData.get("foto") as File | null;
  if (!file || file.size === 0) {
    return { hata: "Dosya seçilmedi." };
  }
  if (!file.type.startsWith("image/")) {
    return { hata: "Sadece resim dosyaları yüklenebilir." };
  }

  const limitHata = await ocrLimitKontrol(isletmeId, plan);
  if (limitHata) return { hata: limitHata };

  const inputBuffer = Buffer.from(await file.arrayBuffer());

  // Görseli AI'a göndermeden önce boyutlandır ve sıkıştır
  const resizedBuffer = await sharp(inputBuffer)
    .resize({ width: 1280, withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();

  try {
    const sonuc = await aracBilgiExtract(resizedBuffer, "image/jpeg");

    await db.orm.public.OcrKullanim.create({
      isletmeId,
      sayi: 1,
    });

    return { veri: sonuc };
  } catch (error) {
    return { hata: String(error) };
  }
}
