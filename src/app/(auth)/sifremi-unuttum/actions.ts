"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { db } from "@/prisma/db";
import { logYaz } from "@/lib/audit";
import { adminMi } from "@/lib/admin-utils";
import { otpDogrulaVeTuket, otpOlusturVeGonder } from "@/lib/otp";
import { otomatikGirisTokenImzala } from "@/lib/otp-utils";

export async function sifreSifirlamaKoduGonder(emailRaw: string) {
  const email = (emailRaw || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return { hata: "Lütfen geçerli bir e-posta adresi girin." };
  }

  const user = await db.orm.public.User.where({ email }).first();
  if (!user || user.silinmeTalepTarihi) {
    // E-posta var mı yok mu sızdırmamak için genel mesaj döndür
    return { basarili: true };
  }

  const sonuc = await otpOlusturVeGonder("RESET", email);
  if (!sonuc.ok) {
    return { hata: sonuc.hata || "Kod gönderilemedi." };
  }

  return { basarili: true };
}

export async function sifreSifirlaVeGirisYap(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const kod = String(formData.get("kod") || "").trim();
  const yeniSifre = String(formData.get("yeniSifre") || "");

  if (!email) return { hata: "E-posta adresi zorunludur." };
  if (yeniSifre.length < 6) {
    return { hata: "Yeni şifreniz en az 6 karakter olmalıdır." };
  }

  const user = await db.orm.public.User.where({ email }).first();
  if (!user || user.silinmeTalepTarihi) {
    return { hata: "Kod hatalı veya geçersiz." };
  }

  const dogrulama = await otpDogrulaVeTuket("RESET", email, kod);
  if (!dogrulama.ok) {
    return { hata: dogrulama.hata || "Kod doğrulanamadı." };
  }

  const passwordHash = await bcrypt.hash(yeniSifre, 10);

  await db.orm.public.User.where({ id: user.id }).update({
    passwordHash,
    emailVerified: user.emailVerified || new Date(),
  });

  const uyelik = await db.orm.public.IsletmeUye.where({
    userId: user.id,
    aktif: true,
  }).first();

  await logYaz({
    isletmeId: uyelik?.isletmeId ?? null,
    userId: user.id,
    eylem: "SIFRE_SIFIRLANDI",
    hedefTip: "USER",
    hedefId: user.id,
    detay: { email },
  });

  const autoLoginToken = otomatikGirisTokenImzala(user.id);
  const hedef = adminMi(email)
    ? "/admin"
    : uyelik
    ? "/dashboard"
    : "/garaj";

  try {
    await signIn("credentials", {
      email,
      autoLoginToken,
      redirectTo: hedef,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        hata: "Şifreniz güncellendi. Giriş sayfasından yeni şifrenizle giriş yapabilirsiniz.",
      };
    }
    throw error;
  }

  return null;
}
