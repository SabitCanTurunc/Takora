import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import { adminMi } from "@/lib/admin";
import { destekModundanCik } from "@/app/admin/actions";
import { plakaNormalize, telefonEsitMi } from "@/lib/utils";
import { AppHeader } from "@/components/layout/app-header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { GarajView, type KullaniciAracItem } from "./garaj-view";

export default async function GarajPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/giris");
  }
  if (session.user.kurulumTamamlandi === false) {
    redirect("/kurulum");
  }

  const isAdmin = adminMi(session.user.email);

  const [atolyeCtx, uyelik, user] = await Promise.all([
    aktifUyelik().catch(() => null),
    db.orm.public.IsletmeUye.where({ userId: session.user.id, aktif: true }).first(),
    db.orm.public.User.where({ id: session.user.id }).first(),
  ]);

  const atolyeVar = Boolean(atolyeCtx);
  const rol = atolyeCtx?.uyelik.rol ?? uyelik?.rol ?? null;
  const destekModu = atolyeCtx?.destekModu ?? false;
  const destekIsletmeAd = atolyeCtx?.destekIsletmeAd ?? null;

  const aktifIsletme =
    atolyeCtx?.isletmeId
      ? await db.orm.public.Isletme.where({ id: atolyeCtx.isletmeId }).first()
      : null;

  const userEmail = (user?.email || session.user.email || "").trim().toLowerCase();
  const userTelefon = user?.telefon || null;
  const sahipIsletme =
    uyelik && uyelik.rol === "SAHIP"
      ? uyelik.isletmeId === aktifIsletme?.id
        ? aktifIsletme
        : await db.orm.public.Isletme.where({ id: uyelik.isletmeId }).first()
      : null;
  const isletmeTelefon = sahipIsletme?.telefon || null;

  const tumMusteriler = await db.orm.public.Musteri.all();
  const eslesenMusteriIds = tumMusteriler
    .filter((m) => {
      const emailEslesme =
        Boolean(userEmail) &&
        Boolean(m.email) &&
        m.email!.trim().toLowerCase() === userEmail;
      const sahsiTelEslesme =
        Boolean(userTelefon) && telefonEsitMi(userTelefon, m.telefon);
      const isletmeTelEslesme =
        Boolean(isletmeTelefon) && telefonEsitMi(isletmeTelefon, m.telefon);
      return emailEslesme || sahsiTelEslesme || isletmeTelEslesme;
    })
    .map((m) => m.id);

  const kullaniciAraclari: KullaniciAracItem[] = [];

  if (eslesenMusteriIds.length > 0) {
    const eslesenAraclar = await db.orm.public.Arac.where((a) =>
      a.musteriId.in(eslesenMusteriIds)
    ).all();

    const aracIds = eslesenAraclar.map((a) => a.id);
    const isler =
      aracIds.length > 0
        ? await db.orm.public.Is.where((i) => i.aracId.in(aracIds)).all()
        : [];

    const isSayisiByArac = new Map<string, number>();
    for (const i of isler) {
      if (i.aracId) {
        isSayisiByArac.set(i.aracId, (isSayisiByArac.get(i.aracId) || 0) + 1);
      }
    }

    const plakaGruplari = new Map<string, KullaniciAracItem>();
    for (const a of eslesenAraclar) {
      const norm = a.plakaNormalize || plakaNormalize(a.plaka);
      const anahtar = norm || a.id;
      const mevcut = plakaGruplari.get(anahtar);
      const buAracIsSayisi = isSayisiByArac.get(a.id) || 0;

      if (!mevcut) {
        plakaGruplari.set(anahtar, {
          id: a.id,
          plaka: a.plaka || norm || "Plakasız",
          plakaNormalize: norm,
          marka: a.marka,
          model: a.model,
          yil: a.yil,
          km: a.km,
          isSayisi: buAracIsSayisi,
        });
      } else {
        mevcut.isSayisi += buAracIsSayisi;
        if (!mevcut.marka && a.marka) mevcut.marka = a.marka;
        if (!mevcut.model && a.model) mevcut.model = a.model;
        if (!mevcut.yil && a.yil) mevcut.yil = a.yil;
        if (a.km != null && (mevcut.km == null || a.km > mevcut.km)) {
          mevcut.km = a.km;
        }
      }
    }

    kullaniciAraclari.push(...plakaGruplari.values());
  }

  const kullaniciAd = user?.name || session.user.name || session.user.email || "";
  const icerik = (
    <GarajView
      kullaniciAraclari={kullaniciAraclari}
      telefonVar={Boolean(userTelefon || isletmeTelefon)}
      profilLink={atolyeVar && !isAdmin ? "/ayarlar#profil" : "/profil"}
    />
  );

  if (atolyeVar) {
    return (
      <div className="flex h-full">
        <Suspense fallback={<aside className="hidden lg:flex w-56 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 h-full" />}>
          <Sidebar rol={rol || "CALISAN"} />
        </Suspense>
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          {destekModu && (
            <div className="bg-amber-500 text-zinc-950 px-4 py-1.5 text-xs font-medium flex items-center justify-between gap-2 shrink-0">
              <span>
                Destek Modu: <strong>{destekIsletmeAd}</strong> (Süper Admin müdahale görünümü)
              </span>
              <form action={destekModundanCik}>
                <Button type="submit" size="sm" variant="secondary" className="h-6 px-2 text-xs">
                  Admin Paneline Dön
                </Button>
              </form>
            </div>
          )}
          <Suspense fallback={<header className="h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shrink-0" />}>
            <AppHeader
              kullaniciAd={kullaniciAd}
              atolyeVar={true}
              isAdmin={isAdmin}
              rol={rol}
              isletmeAd={destekIsletmeAd || aktifIsletme?.ad || null}
              sidebarVar={true}
              destekModu={destekModu}
            />
          </Suspense>
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="max-w-4xl flex flex-col gap-6">{icerik}</div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <AppHeader
        kullaniciAd={kullaniciAd}
        atolyeVar={false}
        isAdmin={isAdmin}
        sidebarVar={false}
      />
      <main className="max-w-4xl mx-auto px-4 py-6 flex flex-col gap-6">
        {icerik}
      </main>
    </div>
  );
}
