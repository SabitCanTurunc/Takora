"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/prisma/db";
import {
  DESTEK_COOKIE_ADI,
  destekIsletmeIdGetir,
  destekTokenImzala,
  superAdminKontrol,
} from "@/lib/admin";
import { logYaz } from "@/lib/audit";

export async function destekModunaGir(formData: FormData) {
  const session = await superAdminKontrol();
  const isletmeId = String(formData.get("isletmeId") || "").trim();
  if (!isletmeId) return;

  const isletme = await db.orm.public.Isletme.where({ id: isletmeId }).first();
  if (!isletme) return;

  const store = await cookies();
  store.set(DESTEK_COOKIE_ADI, destekTokenImzala(isletmeId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 4, // 4 saat
  });

  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId: session.user.id ?? null,
    eylem: "DESTEK_MODU_BASLADI",
    hedefTip: "ISLETME",
    hedefId: isletmeId,
    detay: { isletmeAd: isletme.ad },
  });

  redirect("/dashboard");
}

export async function destekModundanCik() {
  const session = await superAdminKontrol();
  const mevcutIsletmeId = await destekIsletmeIdGetir();

  const store = await cookies();
  store.delete(DESTEK_COOKIE_ADI);

  if (mevcutIsletmeId) {
    await logYaz({
      isletmeId: mevcutIsletmeId,
      userId: session.user.id ?? null,
      impersonatorId: session.user.id ?? null,
      eylem: "DESTEK_MODU_BITTI",
      hedefTip: "ISLETME",
      hedefId: mevcutIsletmeId,
    });
  }

  redirect("/admin");
}

export async function kendiAtolyemeDon() {
  const session = await superAdminKontrol();
  const mevcutIsletmeId = await destekIsletmeIdGetir();

  if (mevcutIsletmeId) {
    const store = await cookies();
    store.delete(DESTEK_COOKIE_ADI);

    await logYaz({
      isletmeId: mevcutIsletmeId,
      userId: session.user.id ?? null,
      impersonatorId: session.user.id ?? null,
      eylem: "DESTEK_MODU_BITTI",
      hedefTip: "ISLETME",
      hedefId: mevcutIsletmeId,
    });
  }

  redirect("/dashboard");
}

export async function isletmePlanGuncelle(formData: FormData) {
  const session = await superAdminKontrol();
  const isletmeId = String(formData.get("isletmeId") || "").trim();
  const paket = String(formData.get("paket") || "").trim() as
    | "DEMO"
    | "AYLIK"
    | "YILLIK"
    | "FREE";

  if (!isletmeId || !["DEMO", "AYLIK", "YILLIK", "FREE"].includes(paket)) {
    return;
  }

  const isletme = await db.orm.public.Isletme.where({ id: isletmeId }).first();
  if (!isletme) return;

  const simdi = new Date();

  if (paket === "FREE") {
    await db.orm.public.Isletme.where({ id: isletmeId }).update({
      plan: "FREE",
      planTipiDetay: "FREE",
      planBaslangicTarihi: null,
      planBitisTarihi: null,
    });
  } else {
    const gunSayisi = paket === "DEMO" ? 14 : paket === "AYLIK" ? 30 : 365;
    const yeniBitis = new Date(simdi.getTime() + gunSayisi * 24 * 60 * 60 * 1000);

    await db.orm.public.Isletme.where({ id: isletmeId }).update({
      plan: "PREMIUM",
      planTipiDetay: paket,
      planBaslangicTarihi: simdi,
      planBitisTarihi: yeniBitis,
    });
  }

  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId: session.user.id ?? null,
    eylem: "PLAN_GUNCELLENDI",
    hedefTip: "ISLETME",
    hedefId: isletmeId,
    detay: { isletmeAd: isletme.ad, yeniPaket: paket },
  });

  revalidatePath("/admin");
  revalidatePath("/ayarlar");
  revalidatePath("/planlar");
  revalidatePath("/dashboard");
}

export async function suresiDolanlariTemizleAction() {
  await superAdminKontrol();
  const { suresiDolanHesaplariTemizle } = await import("@/lib/hesap-temizle");
  await suresiDolanHesaplariTemizle();
  revalidatePath("/admin");
  revalidatePath("/admin/loglar");
}
