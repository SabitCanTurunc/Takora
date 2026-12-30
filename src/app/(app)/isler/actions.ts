"use server";

import { db } from "@/prisma/db";
import { revalidatePath } from "next/cache";
import { aktifIsletmeId, aktifUyelik, yetkiKontrol } from "@/lib/tenant";
import { telefonEsitMi, plakaNormalize } from "@/lib/utils";
import { logYaz } from "@/lib/audit";
import { r2, R2_BUCKET } from "@/lib/r2";
import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { getWhatsappProvider } from "@/lib/whatsapp";
import { aracBilgiExtract } from "@/lib/ai";
import { ocrLimitKontrol } from "@/lib/ocr-limit";
import { planBilgisi } from "@/lib/planlar";
import { aktifIsBul, asamaEtiketi } from "@/lib/isler";
import { bildirimOlustur } from "@/lib/bildirim";
import { fiyatGormeYetkisi } from "@/lib/roller";

type IsAsama =
  | "BEKLIYOR"
  | "DEVAM_EDIYOR"
  | "TAMAMLANDI"
  | "TESLIM_EDILDI"
  | "IPTAL";

async function musteriBulVeyaOlustur(
  isletmeId: string,
  ad: string,
  telefon?: string,
  plaka?: string
) {
  // Önce telefon ile ara
  if (telefon) {
    const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
    const mevcut = musteriler.find((m) => telefonEsitMi(m.telefon, telefon));
    if (mevcut) return mevcut;
  }

  const mevcut = (
    await db.orm.public.Musteri.where({ isletmeId, ad }).all()
  )[0];
  if (mevcut) return mevcut;

  return db.orm.public.Musteri.create({
    isletmeId,
    ad,
    telefon: telefon || null,
    notlar: plaka ? `İş kaydı üzerinden otomatik oluşturuldu` : null,
  });
}

async function isTenantDogrula(isId: string, isletmeId: string) {
  return db.orm.public.Is.where({ id: isId, isletmeId }).first();
}

async function aracBulVeyaOlustur(
  isletmeId: string,
  musteriId: string,
  plaka?: string,
  marka?: string,
  model?: string
) {
  if (!plaka) return null;

  const temiz = plaka.replace(/[^A-Z0-9]/gi, "").toUpperCase();

  // Aynı işletmedeki tüm müşterilerin araçlarında plakayı ara
  const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
  const musteriIds = musteriler.map((m) => m.id);
  const tumAraclar =
    musteriIds.length > 0
      ? await db.orm.public.Arac.where((a) => a.musteriId.in(musteriIds)).all()
      : [];
  const mevcut = tumAraclar.find(
    (a) => a.plaka && a.plaka.replace(/[^A-Z0-9]/gi, "").toUpperCase() === temiz
  );
  if (mevcut) {
    const yeniMarka = marka || mevcut.marka || null;
    const yeniModel = model || mevcut.model || null;
    if (
      yeniMarka !== (mevcut.marka ?? null) ||
      yeniModel !== (mevcut.model ?? null)
    ) {
      await db.orm.public.Arac.where({ id: mevcut.id }).update({
        marka: yeniMarka,
        model: yeniModel,
      });
      return { ...mevcut, marka: yeniMarka, model: yeniModel };
    }
    return mevcut;
  }

  return db.orm.public.Arac.create({
    isletmeId,
    musteriId,
    plaka: plaka.toUpperCase(),
    plakaNormalize: plakaNormalize(plaka) || null,
    marka: marka || null,
    model: model || null,
  });
}

export async function isEkle(formData: FormData) {
  const uye = await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const baslik = String(formData.get("baslik") || "").trim();
  const musteri = String(formData.get("musteri") || "").trim();
  const telefon = String(formData.get("telefon") || "").trim();
  const plakaRaw = String(formData.get("plaka") || "").trim();
  const plaka = plakaRaw === "-" ? "" : plakaRaw;
  const markaRaw = String(formData.get("marka") || "").trim().toLocaleUpperCase("tr-TR");
  const modelRaw = String(formData.get("model") || "").trim().toLocaleUpperCase("tr-TR");
  const marka = markaRaw === "-" ? "" : markaRaw;
  const model = modelRaw === "-" ? "" : modelRaw;
  const tahminiTutarRaw = String(formData.get("tahminiTutar") || "").trim();
  const kmRaw = String(formData.get("km") || "").trim();
  const sonrakiBakimRaw = String(formData.get("sonrakiBakimTarihi") || "").trim();
  const aciklama = String(formData.get("aciklama") || "").trim();
  const asama = (String(formData.get("asama") || "BEKLIYOR").trim() ||
    "BEKLIYOR") as IsAsama;

  if (!baslik || !musteri || musteri === "-") {
    return { hata: "İş başlığı ve müşteri adı zorunludur." };
  }

  const isletme = await db.orm.public.Isletme.where({ id: isletmeId }).first();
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

  const musteriKaydi = await musteriBulVeyaOlustur(
    isletmeId,
    musteri,
    telefon,
    plaka
  );
  const aracKaydi = await aracBulVeyaOlustur(
    isletmeId,
    musteriKaydi.id,
    plaka,
    marka,
    model
  );

  if (aracKaydi) {
    const aracIsleri = await db.orm.public.Is.where({
      isletmeId,
      aracId: aracKaydi.id,
    }).all();
    const aktifIs = aktifIsBul(aracIsleri, aracKaydi.id);
    if (aktifIs) {
      return {
        hata: `Bu araç (${aracKaydi.plaka || plaka}) için henüz teslim edilmemiş aktif bir iş kaydı bulunuyor: "${aktifIs.baslik}" (${asamaEtiketi(aktifIs.asama)}). Yeni iş açmadan önce mevcut işi teslim edin veya iptal edin.`,
      };
    }
  }

  await db.orm.public.Is.create({
    isletmeId,
    musteriId: musteriKaydi.id,
    aracId: aracKaydi?.id || null,
    baslik,
    aciklama: aciklama || null,
    asama,
    tahminiTutar:
      fiyatGormeYetkisi(uye.rol) && tahminiTutarRaw
        ? Number(tahminiTutarRaw)
        : null,
    km: kmRaw ? Number(kmRaw) : null,
    sonrakiBakimTarihi: sonrakiBakimRaw ? new Date(sonrakiBakimRaw) : null,
  });

  // Araç kilometresini güncelle
  if (aracKaydi && kmRaw) {
    await db.orm.public.Arac.where({ id: aracKaydi.id }).update({
      km: Number(kmRaw),
    });
  }

  await bildirimOlustur({
    isletmeId,
    tip: "BASARI",
    baslik: "Yeni iş kaydı açıldı",
    mesaj: `${baslik} — ${musteri}${plaka ? ` (${plaka})` : ""}`,
    link: "/isler",
  });

  const { session, impersonatorId } = await aktifUyelik();
  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId,
    eylem: "IS_OLUSTURULDU",
    hedefTip: "IS",
    detay: { baslik, musteri, plaka: plaka || null },
  });

  revalidatePath("/isler");
  revalidatePath("/musteriler");
  revalidatePath("/araclar");
  revalidatePath("/dashboard");
  return null;
}

export async function isAsamaGuncelle(isId: string, asama: IsAsama) {
  await yetkiKontrol("CALISAN");
  const { isletmeId, session, impersonatorId } = await aktifUyelik();
  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) return { hata: "İş bulunamadı." };
  await db.orm.public.Is.where({ id: isId }).update({ asama });

  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId,
    eylem: "IS_ASAMA_GUNCELLENDI",
    hedefTip: "IS",
    hedefId: isId,
    detay: { baslik: is.baslik, eskiAsama: is.asama, yeniAsama: asama },
  });

  if (asama === "TESLIM_EDILDI") {
    await bildirimOlustur({
      isletmeId,
      tip: "BASARI",
      baslik: "İş müşteriye teslim edildi",
      mesaj: is.baslik,
      link: "/isler",
    });
  }

  revalidatePath("/isler");
  revalidatePath("/dashboard");
  return null;
}

export async function isGuncelle(isId: string, formData: FormData) {
  const uye = await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();
  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) return { hata: "İş bulunamadı." };

  const baslik = String(formData.get("baslik") || "").trim();
  const aciklama = String(formData.get("aciklama") || "").trim();
  const tahminiTutarRaw = String(formData.get("tahminiTutar") || "").trim();
  const kmRaw = String(formData.get("km") || "").trim();
  const sonrakiBakimRaw = String(formData.get("sonrakiBakimTarihi") || "").trim();

  if (!baslik) return { hata: "İş başlığı zorunludur." };

  const yeniBakimTarihi = sonrakiBakimRaw ? new Date(sonrakiBakimRaw) : null;
  const eskiBakimIso = is.sonrakiBakimTarihi
    ? new Date(is.sonrakiBakimTarihi).toISOString().split("T")[0]
    : "";
  const bakimDegisti = sonrakiBakimRaw !== eskiBakimIso;

  await db.orm.public.Is.where({ id: isId }).update({
    baslik,
    aciklama: aciklama || null,
    ...(fiyatGormeYetkisi(uye.rol)
      ? { tahminiTutar: tahminiTutarRaw ? Number(tahminiTutarRaw) : null }
      : {}),
    km: kmRaw ? Number(kmRaw) : null,
    sonrakiBakimTarihi: yeniBakimTarihi,
    ...(bakimDegisti ? { bakimHatirlatmaGonderildiAt: null } : {}),
  });

  revalidatePath("/isler");
  revalidatePath("/dashboard");
  revalidatePath("/musteriler");
  revalidatePath("/araclar");
  revalidatePath("/borc-defteri");
  return null;
}

export async function isSil(isId: string) {
  await yetkiKontrol("YONETICI");
  const { isletmeId, session, impersonatorId } = await aktifUyelik();
  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) return { hata: "İş bulunamadı." };

  const fotolar = await db.orm.public.IsFoto.where({ isId }).all();
  for (const foto of fotolar) {
    try {
      await r2.send(
        new DeleteObjectCommand({
          Bucket: R2_BUCKET,
          Key: foto.key,
        })
      );
    } catch {
      // R2'den silinemezse devam et
    }
  }

  await db.orm.public.Is.where({ id: isId }).delete();

  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId,
    eylem: "IS_SILINDI",
    hedefTip: "IS",
    hedefId: isId,
    detay: { baslik: is.baslik },
  });

  revalidatePath("/isler");
  revalidatePath("/dashboard");
  revalidatePath("/musteriler");
  revalidatePath("/araclar");
  revalidatePath("/borc-defteri");
  return null;
}

export async function isNotEkle(isId: string, icerik: string) {
  if (!icerik.trim()) return { hata: "Not boş olamaz." };
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();
  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) return { hata: "İş bulunamadı." };
  await db.orm.public.IsNot.create({
    isId,
    icerik: icerik.trim(),
  });
  revalidatePath("/isler");
  revalidatePath("/dashboard");
  return null;
}

export async function takipLinkiOlustur(isId: string) {
  await yetkiKontrol("OPERATOR");
  const isletmeId = await aktifIsletmeId();
  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) throw new Error("İş bulunamadı.");
  const token = randomUUID();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  await db.orm.public.Is.where({ id: isId }).update({
    takipToken: token,
    takipTokenExpiresAt: expiresAt,
  });
  revalidatePath("/isler");
  return { token, url: `/takip/${token}`, expiresAt: expiresAt.toISOString() };
}

export async function takipLinkiIptal(isId: string) {
  await yetkiKontrol("OPERATOR");
  const isletmeId = await aktifIsletmeId();
  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) return { hata: "İş bulunamadı." };
  await db.orm.public.Is.where({ id: isId }).update({ takipToken: null });
  revalidatePath("/isler");
  return null;
}

export async function fotoEkle(isId: string, formData: FormData) {
  const tip = String(formData.get("tip") || "FOTO").trim();
  if (tip === "FATURA") {
    await yetkiKontrol("YONETICI");
  } else {
    await yetkiKontrol("CALISAN");
  }
  const isletmeId = await aktifIsletmeId();
  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) return { hata: "İş bulunamadı." };

  const isletme = await db.orm.public.Isletme.where({ id: isletmeId }).first();
  const planOzellik = planBilgisi(isletme?.plan, isletme?.planBitisTarihi);
  if (tip === "FATURA" && !planOzellik.faturaYukleme) {
    return { hata: "Fatura yükleme özelliği Premium planda aktiftir." };
  }

  const files = formData.getAll("foto") as File[];
  const validFiles = files.filter((f) => f && f.size > 0);

  if (validFiles.length === 0) return { hata: "Dosya seçilmedi." };

  if (tip !== "FATURA" && planOzellik.isBasinaFotoLimiti !== null) {
    const mevcutFotolar = await db.orm.public.IsFoto.where({ isId }).all();
    const mevcutNormalSayi = mevcutFotolar.filter(
      (f) => (f.tip || "FOTO") !== "FATURA"
    ).length;
    if (mevcutNormalSayi + validFiles.length > planOzellik.isBasinaFotoLimiti) {
      return {
        hata: `Ücretsiz planda iş başına en fazla ${planOzellik.isBasinaFotoLimiti} fotoğraf yüklenebilir. Premium'a geçin.`,
      };
    }
  }

  for (const file of validFiles) {
    if (!file.type.startsWith("image/")) {
      return { hata: "Sadece resim dosyaları yüklenebilir." };
    }
    if (file.size > 5 * 1024 * 1024) {
      return { hata: "Dosya 5MB'dan büyük olamaz." };
    }

    const uzanti = file.name.split(".").pop() || "jpg";
    const key = `isler/${isId}/${randomUUID()}.${uzanti}`;

    const buffer = Buffer.from(await file.arrayBuffer());

    await r2.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: file.type,
      })
    );

    await db.orm.public.IsFoto.create({
      isId,
      key,
      tip,
    });
  }

  revalidatePath("/isler");
  return null;
}
export async function whatsappMesajGonder(isId: string, sablonKey: string) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) return { hata: "İş bulunamadı." };

  const isletme = await db.orm.public.Isletme.where({ id: isletmeId }).first();
  if (!planBilgisi(isletme?.plan, isletme?.planBitisTarihi).otomatikWhatsapp) {
    return {
      hata: "Otomatik WhatsApp bildirimleri Premium planda aktiftir. Manuel paylaşım butonunu kullanabilirsiniz.",
    };
  }

  const musteri = is.musteriId
    ? await db.orm.public.Musteri.where({ id: is.musteriId }).first()
    : null;

  if (!musteri?.telefon) {
    return { hata: "Müşteri telefonu bulunamadı." };
  }

  const asamaLabel: Record<string, string> = {
    BEKLIYOR: "Bekliyor",
    DEVAM_EDIYOR: "İşlemde",
    TAMAMLANDI: "Hazır / Tamamlandı",
    TESLIM_EDILDI: "Teslim Edildi",
    IPTAL: "İptal",
  };

  let icerik = "";
  if (sablonKey === "TESLIME_HAZIR") {
    icerik = `Merhaba ${musteri.ad}, ${is.baslik} işiniz teslime hazır.`;
  } else {
    icerik = `Merhaba ${musteri.ad}, ${is.baslik} işinizin durumu: ${asamaLabel[is.asama] || is.asama}.`;
  }

  if (is.takipToken) {
    icerik += ` Takip: ${process.env.NEXTAUTH_URL || ""}/takip/${is.takipToken}`;
  }

  const mesaj = await db.orm.public.WhatsappMesaj.create({
    isletmeId,
    aliciTelefon: musteri.telefon,
    sablonKey,
    icerik,
    durum: "BEKLIYOR",
  });

  const provider = getWhatsappProvider();
  const sonuc = await provider.send(musteri.telefon, icerik);

  await db.orm.public.WhatsappMesaj.where({ id: mesaj.id }).update({
    durum: sonuc.ok ? "GONDERILDI" : "HATA",
    hata: sonuc.ok ? null : sonuc.error || null,
  });

  revalidatePath("/isler");
  return sonuc.ok ? null : { hata: sonuc.error || "Gönderim başarısız." };
}

export async function musteriAra(telefon: string) {
  const isletmeId = await aktifIsletmeId();
  if (!telefon.trim()) return { musteri: null, araclar: [] };

  const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
  const musteri = musteriler.find((m) => telefonEsitMi(m.telefon, telefon));

  if (!musteri) return { musteri: null, araclar: [] };

  const araclar = await db.orm.public.Arac.where({ musteriId: musteri.id }).all();
  return {
    musteri: { id: musteri.id, ad: musteri.ad, telefon: musteri.telefon },
    araclar: araclar.map((a) => ({
      id: a.id,
      plaka: a.plaka,
      marka: a.marka,
      model: a.model,
    })),
  };
}

export async function aracAra(plaka: string) {
  const isletmeId = await aktifIsletmeId();
  if (!plaka.trim()) return { musteri: null, arac: null };

  const temizPlaka = plaka.replace(/[^A-Z0-9]/gi, "").toUpperCase();
  if (!temizPlaka) return { musteri: null, arac: null };
  const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
  const musteriIds = musteriler.map((m) => m.id);
  const araclar =
    musteriIds.length > 0
      ? await db.orm.public.Arac.where((a) => a.musteriId.in(musteriIds)).all()
      : [];
  const arac = araclar.find(
    (a) =>
      a.plaka &&
      a.plaka.replace(/[^A-Z0-9]/gi, "").toUpperCase() === temizPlaka
  );

  if (!arac) return { musteri: null, arac: null, aktifIs: null };

  const [musteri, aracIsleri] = await Promise.all([
    Promise.resolve(musteriler.find((m) => m.id === arac.musteriId) || null),
    db.orm.public.Is.where({ isletmeId, aracId: arac.id }).all(),
  ]);
  const aktifIs = aktifIsBul(aracIsleri, arac.id);
  const musteriAd = musteri
    ? [musteri.ad, musteri.soyad].filter(Boolean).join(" ")
    : null;
  return {
    musteri: musteri
      ? { id: musteri.id, ad: musteriAd || musteri.ad, telefon: musteri.telefon }
      : null,
    arac: { id: arac.id, plaka: arac.plaka, marka: arac.marka, model: arac.model },
    aktifIs: aktifIs
      ? {
          id: aktifIs.id,
          baslik: aktifIs.baslik,
          asama: asamaEtiketi(aktifIs.asama),
        }
      : null,
  };
}

export async function fotoSil(isId: string, fotoId: string) {
  const isletmeId = await aktifIsletmeId();
  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) return { hata: "İş bulunamadı." };

  const foto = await db.orm.public.IsFoto.where({ id: fotoId, isId }).first();
  if (!foto) return { hata: "Fotoğraf bulunamadı." };

  if ((foto.tip || "FOTO") === "FATURA") {
    await yetkiKontrol("YONETICI");
  } else {
    await yetkiKontrol("CALISAN");
  }

  try {
    await r2.send(
      new DeleteObjectCommand({
        Bucket: R2_BUCKET,
        Key: foto.key,
      })
    );
  } catch {
    // R2'den silinemezse DB kaydını yine de sil
  }

  await db.orm.public.IsFoto.where({ id: fotoId }).delete();
  revalidatePath("/isler");
  return null;
}

export async function aktifRolGetir() {
  const { aktifUyelik } = await import("@/lib/tenant");
  const { uyelik } = await aktifUyelik();
  return uyelik.rol as string;
}

export async function aktifYetkiVePlanGetir() {
  const { aktifUyelik } = await import("@/lib/tenant");
  const { isletmeId, uyelik } = await aktifUyelik();
  const isletme = await db.orm.public.Isletme.where({ id: isletmeId }).first();
  const planOzellik = planBilgisi(isletme?.plan, isletme?.planBitisTarihi);
  return {
    rol: uyelik.rol as string,
    faturaYukleme: planOzellik.faturaYukleme,
  };
}

export async function plakaOcr(formData: FormData) {
  const isletmeId = await aktifIsletmeId();

  const isletme = await db.orm.public.Isletme.where({ id: isletmeId }).first();
  const plan = planBilgisi(isletme?.plan, isletme?.planBitisTarihi).kod;

  const file = formData.get("foto") as File | null;
  if (!file || file.size === 0) return { hata: "Dosya seçilmedi." };
  if (!file.type.startsWith("image/")) return { hata: "Sadece resim dosyaları yüklenebilir." };

  const limitHata = await ocrLimitKontrol(isletmeId, plan);
  if (limitHata) return { hata: limitHata };

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const resized = await (await import("sharp")).default(inputBuffer)
    .resize({ width: 1280, withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();

  try {
    const sonuc = await aracBilgiExtract(resized, "image/jpeg");
    await db.orm.public.OcrKullanim.create({ isletmeId, sayi: 1 });
    return sonuc;
  } catch (error) {
    return { hata: String(error) };
  }
}

export async function odemeEkle(isId: string, formData: FormData) {
  await yetkiKontrol("YONETICI");
  const isletmeId = await aktifIsletmeId();

  const is = await isTenantDogrula(isId, isletmeId);
  if (!is || !is.musteriId) return { hata: "İş veya müşteri bulunamadı." };

  const tutarRaw = String(formData.get("tutar") || "").trim();
  const notlar = String(formData.get("notlar") || "").trim();
  const tarihRaw = String(formData.get("tarih") || "").trim();
  const tutar = Number(tutarRaw);
  if (!tutar || tutar <= 0) return { hata: "Geçerli bir tutar girin." };

  const odemeTarihi = tarihRaw ? new Date(`${tarihRaw}T12:00:00`) : new Date();

  await db.orm.public.Odeme.create({
    isletmeId,
    musteriId: is.musteriId,
    isId,
    tutar,
    tarih: Number.isNaN(odemeTarihi.getTime()) ? new Date() : odemeTarihi,
    notlar: notlar || null,
  });

  const odemeler = await db.orm.public.Odeme.where({ isId }).all();
  const odenen = odemeler.reduce((toplam, odeme) => toplam + odeme.tutar, 0);
  const isToplam = is.gercekTutar ?? is.tahminiTutar ?? 0;
  const kapandi = isToplam > 0 && odenen >= isToplam;

  await bildirimOlustur({
    isletmeId,
    tip: kapandi ? "BASARI" : "BILGI",
    baslik: kapandi ? "Borç kapandı" : "Ödeme alındı",
    mesaj: `${is.baslik} için ${tutar.toLocaleString("tr-TR")} ₺ ödeme kaydedildi.${
      kapandi ? " Kalan bakiye sıfırlandı." : ""
    }`,
    link: "/isler",
  });

  const { session, impersonatorId } = await aktifUyelik();
  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId,
    eylem: "ODEME_EKLENDI",
    hedefTip: "IS",
    hedefId: isId,
    detay: { baslik: is.baslik, tutar },
  });

  revalidatePath("/isler");
  revalidatePath("/borc-defteri");
  revalidatePath("/musteriler");
  return null;
}

export async function isToplamGuncelle(isId: string, formData: FormData) {
  await yetkiKontrol("YONETICI");
  const isletmeId = await aktifIsletmeId();
  const is = await isTenantDogrula(isId, isletmeId);
  if (!is) return { hata: "İş bulunamadı." };
  const tutarRaw = String(formData.get("toplam") || "").trim();
  const tutar = tutarRaw ? Number(tutarRaw) : null;
  await db.orm.public.Is.where({ id: isId }).update({ gercekTutar: tutar });
  revalidatePath("/isler");
  revalidatePath("/borc-defteri");
  revalidatePath("/dashboard");
  return null;
}

export async function odemeSil(odemeId: string) {
  await yetkiKontrol("YONETICI");
  const isletmeId = await aktifIsletmeId();
  const odeme = await db.orm.public.Odeme.where({ id: odemeId, isletmeId }).first();
  if (!odeme) return { hata: "Ödeme bulunamadı." };
  await db.orm.public.Odeme.where({ id: odemeId }).delete();
  const { session, impersonatorId } = await aktifUyelik();
  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId,
    eylem: "ODEME_SILINDI",
    hedefTip: "ODEME",
    hedefId: odemeId,
    detay: { isId: odeme.isId, tutar: odeme.tutar },
  });

  revalidatePath("/isler");
  revalidatePath("/borc-defteri");
  revalidatePath("/musteriler");
  return null;
}

export async function hatirlatmaTamamla(
  tip: "BAKIM" | "MUAYENE" | "ZIYARET",
  kayitId: string
) {
  await yetkiKontrol("CALISAN");
  const isletmeId = await aktifIsletmeId();

  if (tip === "BAKIM" || tip === "ZIYARET") {
    const is = await isTenantDogrula(kayitId, isletmeId);
    if (!is) return { hata: "İş bulunamadı." };
    await db.orm.public.Is.where({ id: kayitId }).update({
      bakimHatirlatmaGonderildiAt: new Date(),
    });
  } else {
    const musteriler = await db.orm.public.Musteri.where({ isletmeId }).all();
    const musteriIds = new Set(musteriler.map((m) => m.id));
    const arac = await db.orm.public.Arac.where({ id: kayitId }).first();
    if (!arac || !musteriIds.has(arac.musteriId)) {
      return { hata: "Araç bulunamadı." };
    }
    await db.orm.public.Arac.where({ id: kayitId }).update({
      muayeneHatirlatmaGonderildiAt: new Date(),
    });
  }

  revalidatePath("/dashboard");
  return null;
}
