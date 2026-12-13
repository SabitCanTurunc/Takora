"use server";

import { db } from "@/prisma/db";
import { revalidatePath } from "next/cache";
import { aktifIsletmeId, aktifUyelik, yetkiKontrol } from "@/lib/tenant";
import { planBilgisi } from "@/lib/planlar";
import { logYaz } from "@/lib/audit";
import bcrypt from "bcryptjs";


export async function isletmeGuncelle(formData: FormData) {
  await yetkiKontrol("YONETICI");

  const isletmeId = await aktifIsletmeId();
  const ad = String(formData.get("ad") || "").trim();
  const telefon = String(formData.get("telefon") || "").trim();
  const adres = String(formData.get("adres") || "").trim();
  const sektor = String(formData.get("sektor") || "").trim();

  if (!ad) return { hata: "İşletme adı zorunludur." };

  await db.orm.public.Isletme.where({ id: isletmeId }).update({
    ad,
    telefon: telefon || null,
    adres: adres || null,
    sektor: sektor || "oto-servis",
  });

  revalidatePath("/ayarlar");
  return null;
}

export type UyeEkleSonuc = { hata: string } | { basarili: true } | null;

export async function uyeEkleState(
  _onceki: UyeEkleSonuc,
  formData: FormData
): Promise<UyeEkleSonuc> {
  return uyeEkle(formData);
}

export async function uyeEkle(formData: FormData): Promise<UyeEkleSonuc> {
  await yetkiKontrol("YONETICI");

  const { isletmeId, session, impersonatorId } = await aktifUyelik();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const rol = String(formData.get("rol") || "CALISAN").trim();
  const adSoyad = String(formData.get("adSoyad") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email) return { hata: "E-posta zorunludur." };

  const [isletme, aktifUyeler] = await Promise.all([
    db.orm.public.Isletme.where({ id: isletmeId }).first(),
    db.orm.public.IsletmeUye.where({ isletmeId, aktif: true }).all(),
  ]);
  const planOzellik = planBilgisi(isletme?.plan, isletme?.planBitisTarihi);
  if (
    planOzellik.uyeLimiti !== null &&
    aktifUyeler.length >= planOzellik.uyeLimiti
  ) {
    return {
      hata: `Ücretsiz planda yalnızca ${planOzellik.uyeLimiti} kullanıcı bulunabilir. Ekip eklemek için Premium'a geçin.`,
    };
  }

  let user = await db.orm.public.User.where({ email }).first();
  if (user?.silinmeTalepTarihi) {
    return { hata: "Bu e-posta adresine ait hesap silinme sürecinde olduğu için eklenemez." };
  }
  let yeniOlusturuldu = false;

  if (!user) {
    if (adSoyad.length < 2 || password.length < 6) {
      return {
        hata: "Bu e-posta ile kayıtlı kullanıcı bulunamadı. Yeni çalışan oluşturmak için Ad Soyad (en az 2 karakter) ve Geçici Şifre (en az 6 karakter) girin.",
      };
    }
    const passwordHash = await bcrypt.hash(password, 10);
    user = await db.orm.public.User.create({
      email,
      name: adSoyad,
      passwordHash,
      hesapTipi: "ARAC_SAHIBI",
    });
    yeniOlusturuldu = true;
  }

  const mevcut = await db.orm.public.IsletmeUye.where({
    isletmeId,
    userId: user.id,
  }).first();
  if (mevcut) return { hata: "Kullanıcı zaten bu işletmeye üye." };

  await db.orm.public.IsletmeUye.create({
    isletmeId,
    userId: user.id,
    rol: rol as "SAHIP" | "YONETICI" | "CALISAN",
    aktif: true,
  });

  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId,
    eylem: "UYE_EKLENDI",
    hedefTip: "ISLETME_UYE",
    hedefId: user.id,
    detay: { email, rol, yeniOlusturuldu },
  });

  revalidatePath("/ayarlar");
  return { basarili: true };
}

export async function uyeRolGuncelle(formData: FormData) {
  await yetkiKontrol("SAHIP");
  const { isletmeId, session, impersonatorId } = await aktifUyelik();

  const uyeId = String(formData.get("uyeId") || "").trim();
  const rol = String(formData.get("rol") || "").trim();

  const hedef = await db.orm.public.IsletmeUye.where({ id: uyeId, isletmeId }).first();
  if (!hedef) return { hata: "Üye bulunamadı." };

  await db.orm.public.IsletmeUye.where({ id: uyeId }).update({
    rol: rol as "SAHIP" | "YONETICI" | "CALISAN",
  });

  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId,
    eylem: "UYE_ROL_GUNCELLENDI",
    hedefTip: "ISLETME_UYE",
    hedefId: uyeId,
    detay: { eskiRol: hedef.rol, yeniRol: rol },
  });

  revalidatePath("/ayarlar");
  return null;
}

export async function uyeCikar(formData: FormData) {
  await yetkiKontrol("SAHIP");

  const uyeId = String(formData.get("uyeId") || "").trim();

  const { isletmeId, uyelik, session, impersonatorId } = await aktifUyelik();
  const hedef = await db.orm.public.IsletmeUye.where({ id: uyeId, isletmeId }).first();
  if (!hedef) return { hata: "Üye bulunamadı." };
  if (hedef.id === uyelik.id) return { hata: "Kendinizi çıkaramazsınız." };

  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId,
    eylem: "UYE_CIKARILDI",
    hedefTip: "ISLETME_UYE",
    hedefId: uyeId,
    detay: { cikarilanUserId: hedef.userId, rol: hedef.rol },
  });

  await db.orm.public.IsletmeUye.where({ id: uyeId }).delete();
  revalidatePath("/ayarlar");
  return null;
}