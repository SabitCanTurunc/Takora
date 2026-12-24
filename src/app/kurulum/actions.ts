"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/prisma/db";
import { slugify } from "@/lib/utils";
import { logYaz } from "@/lib/audit";

export async function googleKurulumTamamla(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/giris");
  }

  const hesapTipi = String(formData.get("hesapTipi") || "ARAC_SAHIBI");
  const isletmeAdi = String(formData.get("isletmeAdi") || "").trim();

  const user = await db.orm.public.User.where({ id: session.user.id }).first();
  if (!user) {
    redirect("/giris");
  }

  if (hesapTipi === "ATOLYE") {
    if (isletmeAdi.length < 2) {
      return { hata: "İşletme / servis adı en az 2 karakter olmalıdır." };
    }

    const mevcutUyelik = await db.orm.public.IsletmeUye.where({
      userId: user.id,
      aktif: true,
    }).first();

    let isletmeId = mevcutUyelik?.isletmeId ?? null;

    if (!mevcutUyelik) {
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

    await db.orm.public.User.where({ id: user.id }).update({
      hesapTipi: "ATOLYE",
      kurulumTamamlandi: true,
    });

    await logYaz({
      isletmeId,
      userId: user.id,
      eylem: "GOOGLE_KURULUM_TAMAMLANDI",
      hedefTip: "USER",
      hedefId: user.id,
      detay: { hesapTipi: "ATOLYE", isletmeAdi },
    });

    redirect("/dashboard");
  }

  await db.orm.public.User.where({ id: user.id }).update({
    hesapTipi: "ARAC_SAHIBI",
    kurulumTamamlandi: true,
  });

  await logYaz({
    userId: user.id,
    eylem: "GOOGLE_KURULUM_TAMAMLANDI",
    hedefTip: "USER",
    hedefId: user.id,
    detay: { hesapTipi: "ARAC_SAHIBI" },
  });

  redirect("/garaj");
}
