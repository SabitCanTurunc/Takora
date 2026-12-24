"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";
import { db } from "@/prisma/db";
import { logYaz } from "@/lib/audit";
import { adminMi } from "@/lib/admin-utils";
import { otpDogrulaVeTuket, otpOlusturVeGonder } from "@/lib/otp";
import { otomatikGirisTokenImzala } from "@/lib/otp-utils";

export async function epostaKodunuDogrula(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const kod = String(formData.get("kod") || "").trim();

  if (!email) {
    return { hata: "E-posta adresi bulunamadı." };
  }

  const user = await db.orm.public.User.where({ email }).first();
  if (!user || user.silinmeTalepTarihi) {
    return { hata: "Kullanıcı bulunamadı." };
  }

  const sonuc = await otpDogrulaVeTuket("VERIFY", email, kod);
  if (!sonuc.ok) {
    return { hata: sonuc.hata || "Doğrulama başarısız." };
  }

  if (!user.emailVerified) {
    await db.orm.public.User.where({ id: user.id }).update({
      emailVerified: new Date(),
    });
  }

  const uyelik = await db.orm.public.IsletmeUye.where({
    userId: user.id,
    aktif: true,
  }).first();

  await logYaz({
    isletmeId: uyelik?.isletmeId ?? null,
    userId: user.id,
    eylem: "EPOSTA_DOGRULANDI",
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
        hata: "E-postanız doğrulandı. Giriş sayfasından şifrenizle giriş yapabilirsiniz.",
      };
    }
    throw error;
  }

  return null;
}

export async function dogrulamaKoduTekrarGonder(emailRaw: string) {
  const email = (emailRaw || "").trim().toLowerCase();
  if (!email) return { hata: "E-posta adresi eksik." };

  const user = await db.orm.public.User.where({ email }).first();
  if (!user || user.silinmeTalepTarihi) {
    return { hata: "Kullanıcı bulunamadı." };
  }
  if (user.emailVerified) {
    return { hata: "Bu e-posta adresi zaten doğrulanmış. Giriş yapabilirsiniz." };
  }

  const sonuc = await otpOlusturVeGonder("VERIFY", email);
  if (!sonuc.ok) {
    return { hata: sonuc.hata || "Kod gönderilemedi." };
  }

  return { basarili: true };
}
