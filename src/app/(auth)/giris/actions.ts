"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { signIn } from "@/lib/auth";
import { adminMi } from "@/lib/admin-utils";
import { db } from "@/prisma/db";
import { otpOlusturVeGonder } from "@/lib/otp";
import { AuthError } from "next-auth";

export async function girisYap(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (email && password.length >= 6) {
    const user = await db.orm.public.User.where({ email }).first();
    if (user && !user.silinmeTalepTarihi) {
      // Google ile açılmış ve henüz şifresi olmayan hesap kontrolü
      if (!user.passwordHash) {
        return {
          hata: "Bu hesap Google ile oluşturulmuş. Lütfen 'Google ile Devam Et' butonunu kullanın veya 'Şifremi unuttum' ile şifre belirleyin.",
        };
      }

      const sifreDogru = await bcrypt.compare(password, user.passwordHash);
      if (sifreDogru && !user.emailVerified) {
        await otpOlusturVeGonder("VERIFY", email);
        redirect(`/eposta-dogrula?email=${encodeURIComponent(email)}`);
      }
    }
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: adminMi(email) ? "/admin" : "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { hata: "E-posta veya şifre hatalı." };
        default:
          return { hata: "Giriş sırasında bir hata oluştu." };
      }
    }
    throw error; // redirect throws, re-throw it
  }
}
