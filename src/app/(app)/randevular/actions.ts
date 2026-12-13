"use server";

import { db } from "@/prisma/db";
import { revalidatePath } from "next/cache";
import { aktifIsletmeId, yetkiKontrol } from "@/lib/tenant";
import { telefonEsitMi } from "@/lib/utils";
import { planBilgisi } from "@/lib/planlar";
import { aktifIsBul, asamaEtiketi } from "@/lib/isler";

export async function randevuEkle(formData: FormData) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const baslik = String(formData.get("baslik") || "").trim();
  const musteriAd = String(formData.get("musteri") || "").trim();
  const telefon = String(formData.get("telefon") || "").trim();
  const tarih = String(formData.get("tarih") || "").trim();
  const saat = String(formData.get("saat") || "").trim();

  if (!baslik || !musteriAd || !telefon || !tarih || !saat) {
    return { hata: "Tüm zorunlu alanları doldurun." };
  }

  const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
  let musteri = telefon
    ? musteriler.find((m) => telefonEsitMi(m.telefon, telefon))
    : musteriler.find((m) => m.ad === musteriAd);

  if (!musteri) {
    musteri = await db.orm.public.Musteri.create({
      isletmeId,
      ad: musteriAd,
      telefon,
    });
  }

  const tarihSaat = new Date(`${tarih}T${saat}:00`);
  const durumRaw = String(formData.get("durum") || "ONAYLANDI").trim();
  const durum = (["BEKLIYOR", "ONAYLANDI", "TAMAMLANDI", "IPTAL"].includes(durumRaw)
    ? durumRaw
    : "ONAYLANDI") as "BEKLIYOR" | "ONAYLANDI" | "TAMAMLANDI" | "IPTAL";

  await db.orm.public.Randevu.create({
    isletmeId,
    musteriId: musteri.id,
    baslik,
    tarih: tarihSaat,
    sure: 60,
    durum,
  });

  revalidatePath("/randevular");
  revalidatePath("/musteriler");
  return null;
}

export async function randevuDurumGuncelle(
  randevuId: string,
  durum: "BEKLIYOR" | "ONAYLANDI" | "TAMAMLANDI" | "IPTAL"
) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const randevu = await db.orm.public.Randevu.where({ id: randevuId, isletmeId }).first();
  if (!randevu) return { hata: "Randevu bulunamadı." };

  await db.orm.public.Randevu.where({ id: randevuId }).update({ durum });
  revalidatePath("/randevular");
  return null;
}

export async function randevuSil(randevuId: string) {
  await yetkiKontrol("YONETICI");
  const isletmeId = await aktifIsletmeId();

  const randevu = await db.orm.public.Randevu.where({ id: randevuId, isletmeId }).first();
  if (!randevu) return { hata: "Randevu bulunamadı." };

  await db.orm.public.Randevu.where({ id: randevuId }).delete();
  revalidatePath("/randevular");
  return null;
}

export async function randevuGuncelle(randevuId: string, formData: FormData) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const randevu = await db.orm.public.Randevu.where({ id: randevuId, isletmeId }).first();
  if (!randevu) return { hata: "Randevu bulunamadı." };

  const baslik = String(formData.get("baslik") || "").trim();
  const tarih = String(formData.get("tarih") || "").trim();
  const saat = String(formData.get("saat") || "").trim();

  if (!baslik || !tarih || !saat) {
    return { hata: "Başlık, tarih ve saat zorunludur." };
  }

  const tarihSaat = new Date(`${tarih}T${saat}:00`);

  await db.orm.public.Randevu.where({ id: randevuId }).update({
    baslik,
    tarih: tarihSaat,
  });

  revalidatePath("/randevular");
  return null;
}

export async function randevuyuIseCevir(randevuId: string) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const [randevu, isletme] = await Promise.all([
    db.orm.public.Randevu.where({ id: randevuId, isletmeId }).first(),
    db.orm.public.Isletme.where({ id: isletmeId }).first(),
  ]);
  if (!randevu) return { hata: "Randevu bulunamadı." };

  const planOzellik = planBilgisi(isletme?.plan, isletme?.planBitisTarihi);
  if (planOzellik.aylikIsLimiti !== null) {
    const ayBasi = new Date();
    ayBasi.setDate(1);
    ayBasi.setHours(0, 0, 0, 0);
    const tumIsler = await db.orm.public.Is.where({ isletmeId }).all();
    const buAyIsSayisi = tumIsler.filter(
      (kayit) => new Date(kayit.createdAt) >= ayBasi
    ).length;
    if (buAyIsSayisi >= planOzellik.aylikIsLimiti) {
      return {
        hata: `Ücretsiz planda aylık ${planOzellik.aylikIsLimiti} iş kaydı limitine ulaştınız. Sınırsız kayıt için Premium'a geçin.`,
      };
    }
  }

  let aracId: string | null = null;
  if (randevu.musteriId) {
    const musteriAraclari = await db.orm.public.Arac.where({
      musteriId: randevu.musteriId,
    }).all();
    if (musteriAraclari.length === 1) {
      const tekArac = musteriAraclari[0];
      const aracIsleri = await db.orm.public.Is.where({
        isletmeId,
        aracId: tekArac.id,
      }).all();
      const aktifIs = aktifIsBul(aracIsleri, tekArac.id);
      if (aktifIs) {
        return {
          hata: `Bu araç (${tekArac.plaka || ""}) için henüz teslim edilmemiş aktif bir iş kaydı bulunuyor: "${aktifIs.baslik}" (${asamaEtiketi(aktifIs.asama)}).`,
        };
      }
      aracId = tekArac.id;
    }
  }

  const tarihStr = new Date(randevu.tarih).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const yeniIs = await db.orm.public.Is.create({
    isletmeId,
    musteriId: randevu.musteriId,
    aracId,
    baslik: randevu.baslik,
    aciklama: randevu.notlar || `Randevudan oluşturuldu (${tarihStr})`,
    asama: "BEKLIYOR",
  });

  await db.orm.public.Randevu.where({ id: randevuId }).update({
    durum: "TAMAMLANDI",
  });

  revalidatePath("/randevular");
  revalidatePath("/isler");
  revalidatePath("/dashboard");
  revalidatePath("/musteriler");

  return { isId: yeniIs.id };
}