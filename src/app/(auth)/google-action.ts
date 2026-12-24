"use server";

import { signIn, googleAuthAktifMi } from "@/lib/auth";

export async function googleIleGirisYap() {
  if (!googleAuthAktifMi()) {
    return {
      hata: "Google ile giriş henüz yapılandırılmadı (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET eksik). Lütfen e-posta ile devam edin.",
    };
  }

  await signIn("google", { redirectTo: "/dashboard" });
  return null;
}
