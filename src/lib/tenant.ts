import { cache } from "react";
import { auth } from "@/lib/auth";
import { db } from "@/prisma/db";
import { rolSeviyesi, type IsletmeRolTipi } from "./roller";
import { adminMi, destekIsletmeIdGetir } from "./admin";

export const aktifUyelik = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Oturum bulunamadı.");
  }

  if (adminMi(session.user.email)) {
    const destekIsletmeId = await destekIsletmeIdGetir();
    if (destekIsletmeId) {
      const destekIsletme = await db.orm.public.Isletme.where({
        id: destekIsletmeId,
      }).first();
      if (destekIsletme) {
        return {
          session,
          isletmeId: destekIsletmeId,
          uyelik: {
            id: "destek-modu",
            isletmeId: destekIsletmeId,
            userId: session.user.id,
            rol: "SAHIP" as const,
            aktif: true,
          },
          destekModu: true,
          destekIsletmeAd: destekIsletme.ad,
          impersonatorId: session.user.id,
        };
      }
    }
  }

  let uyelik = null;
  if (session.user.isletmeId) {
    uyelik = await db.orm.public.IsletmeUye.where({
      isletmeId: session.user.isletmeId,
      userId: session.user.id,
      aktif: true,
    }).first();
  }

  if (!uyelik) {
    uyelik = await db.orm.public.IsletmeUye.where({
      userId: session.user.id,
      aktif: true,
    }).first();
  }

  if (!uyelik) {
    throw new Error("Aktif işletme bulunamadı.");
  }

  return {
    session,
    isletmeId: uyelik.isletmeId,
    uyelik,
    destekModu: false,
    destekIsletmeAd: null as string | null,
    impersonatorId: null as string | null,
  };
});

export const aktifIsletmeId = cache(async () => {
  const { isletmeId } = await aktifUyelik();
  return isletmeId;
});

export { rolSeviyesi };

export async function yetkiKontrol(minRol: IsletmeRolTipi) {
  const { uyelik } = await aktifUyelik();
  if (rolSeviyesi(uyelik.rol) < rolSeviyesi(minRol)) {
    throw new Error("Bu işlem için yetkiniz yok.");
  }
  return uyelik;
}