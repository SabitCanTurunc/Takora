"use server";

import { z } from "zod";
import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import { db } from "@/prisma/db";
import bcrypt from "bcryptjs";
import { slugify } from "@/lib/utils";
import { logYaz } from "@/lib/audit";
import { destekIletisimLinki } from "@/lib/admin-utils";

const kayitSchema = z
  .object({
    hesapTipi: z.enum(["ATOLYE", "ARAC_SAHIBI"]).default("ATOLYE"),
    adSoyad: z.string().min(2, "Ad soyad en az 2 karakter olmalıdır"),
    isletmeAdi: z.string().optional(),
    email: z.string().email("Geçerli bir e-posta adresi giriniz"),
    password: z.string().min(6, "Şifre en az 6 karakter olmalıdır"),
  })
  .refine(
    (data) =>
      data.hesapTipi === "ARAC_SAHIBI" ||
      (data.isletmeAdi && data.isletmeAdi.trim().length >= 2),
    {
      message: "İşletme adı en az 2 karakter olmalıdır",
      path: ["isletmeAdi"],
    }
  );

export async function kayitOl(formData: FormData) {
  const hamVeri = {
    hesapTipi: formData.get("hesapTipi") || "ATOLYE",
    adSoyad: formData.get("adSoyad"),
    isletmeAdi: formData.get("isletmeAdi") || undefined,
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = kayitSchema.safeParse(hamVeri);
  if (!parsed.success) {
    const ilkHata = parsed.error.issues[0]?.message || "Lütfen formu eksiksiz doldurun.";
    return { hata: ilkHata };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const mevcutKullanici = await db.orm.public.User.where({ email }).first();

  if (mevcutKullanici) {
    if (mevcutKullanici.silinmeTalepTarihi) {
      const bitis = mevcutKullanici.kaliciSilinmeTarihi
        ? new Date(mevcutKullanici.kaliciSilinmeTarihi).toLocaleDateString("tr-TR")
        : "30 gün";
      return {
        hata: `Bu e-posta adresine ait hesap silinme sürecinde (${bitis} tarihinde kalıcı olarak silinecek). Bu tarihten sonra aynı e-posta ile yeniden kayıt olabilirsiniz.`,
        destekLink: destekIletisimLinki(
          `Hesap Silme Süreci Desteği (${email})`
        ),
      };
    }
    return { hata: "Bu e-posta adresi zaten kayıtlı." };
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);

  const user = await db.orm.public.User.create({
    email,
    name: parsed.data.adSoyad.trim(),
    passwordHash,
    hesapTipi: parsed.data.hesapTipi,
  });

  let isletmeId: string | null = null;
  if (parsed.data.hesapTipi === "ATOLYE") {
    const isletmeAdi = parsed.data.isletmeAdi!.trim();
    const slug = `${slugify(isletmeAdi)}-${Date.now().toString(36)}`;

    const isletme = await db.orm.public.Isletme.create({
      ad: isletmeAdi,
      slug,
      sektor: "oto-servis",
    });
    isletmeId = isletme.id;

    await db.orm.public.IsletmeUye.create({
      isletmeId: isletme.id,
      userId: user.id,
      rol: "SAHIP",
      aktif: true,
    });
  }

  await logYaz({
    isletmeId,
    userId: user.id,
    eylem: "KULLANICI_KAYIT",
    hedefTip: "USER",
    hedefId: user.id,
    detay: { email, hesapTipi: parsed.data.hesapTipi },
  });

  try {
    await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirectTo: parsed.data.hesapTipi === "ARAC_SAHIBI" ? "/garaj" : "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { hata: "Oturum açılırken bir sorun oluştu." };
    }
    throw error;
  }

  return null;
}