"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { auth, signOut } from "@/lib/auth";
import { db } from "@/prisma/db";
import { logYaz } from "@/lib/audit";
import { telefonAboneNo } from "@/lib/utils";

const HESAP_SAKLAMA_GUN = 30;

export async function profilGuncelle(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { hata: "Oturum bulunamadı." };
  }

  const name = String(formData.get("name") || "").trim();
  const telefonRaw = String(formData.get("telefon") || "").trim();
  const sehir = String(formData.get("sehir") || "").trim();
  const adres = String(formData.get("adres") || "").trim();

  if (name.length < 2) {
    return { hata: "Ad soyad en az 2 karakter olmalıdır." };
  }

  const aboneNo = telefonAboneNo(telefonRaw);
  if (aboneNo.length !== 10) {
    return { hata: "Lütfen geçerli bir 10 haneli telefon numarası girin (örn. 5XX XXX XX XX)." };
  }

  const telefon = `0${aboneNo}`;

  await db.orm.public.User.where({ id: session.user.id }).update({
    name,
    telefon,
    ...(formData.has("sehir") ? { sehir: sehir || null } : {}),
    ...(formData.has("adres") ? { adres: adres || null } : {}),
  });

  await logYaz({
    userId: session.user.id,
    eylem: "PROFIL_GUNCELLENDI",
    hedefTip: "USER",
    hedefId: session.user.id,
    detay: { telefon, sehir: sehir || null },
  });

  revalidatePath("/garaj");
  revalidatePath("/profil");
  revalidatePath("/ayarlar");
  return { basarili: true };
}

export async function hesabimiSil(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    return { hata: "Oturum bulunamadı." };
  }

  const password = String(formData.get("password") || "");
  const onay = String(formData.get("onay") || "");

  if (onay !== "SIL") {
    return { hata: "Onaylamak için kutucuğa büyük harflerle SIL yazmalısınız." };
  }

  const [user, uyelikler] = await Promise.all([
    db.orm.public.User.where({ id: session.user.id }).first(),
    db.orm.public.IsletmeUye.where({
      userId: session.user.id,
      aktif: true,
    }).all(),
  ]);

  if (!user) {
    return { hata: "Kullanıcı bulunamadı." };
  }

  const calisanUyelik = uyelikler.find((u) => u.rol !== "SAHIP");
  if (calisanUyelik) {
    return {
      hata: "İşletme personeli hesapları çalışan tarafından kapatılamaz veya silinemez. Yalnızca işletme sahibi veya muhasebe birimi personel kaydını kaldırabilir.",
    };
  }

  if (user.passwordHash) {
    if (!password) {
      return { hata: "Güvenlik için mevcut şifrenizi girmelisiniz." };
    }
    const gecerli = await bcrypt.compare(password, user.passwordHash);
    if (!gecerli) {
      return { hata: "Şifreniz hatalı." };
    }
  }

  const simdi = new Date();
  const kaliciSilinmeTarihi = new Date(
    simdi.getTime() + HESAP_SAKLAMA_GUN * 24 * 60 * 60 * 1000
  );

  await db.orm.public.User.where({ id: user.id }).update({
    silinmeTalepTarihi: simdi,
    kaliciSilinmeTarihi,
  });

  for (const u of uyelikler) {
    await db.orm.public.IsletmeUye.where({ id: u.id }).update({ aktif: false });
  }

  await logYaz({
    isletmeId: uyelikler[0]?.isletmeId ?? null,
    userId: user.id,
    eylem: "HESAP_SILME_TALEBI",
    hedefTip: "USER",
    hedefId: user.id,
    detay: {
      email: user.email,
      kaliciSilinmeTarihi: kaliciSilinmeTarihi.toISOString(),
    },
  });

  await signOut({ redirectTo: "/giris" });
  return null;
}
