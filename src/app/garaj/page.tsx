import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/prisma/db";
import { adminMi } from "@/lib/admin";
import { plakaNormalize, telefonEsitMi } from "@/lib/utils";
import { PortalHeader } from "@/components/layout/portal-header";
import { GarajView, type KullaniciAracItem } from "./garaj-view";

export default async function GarajPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/giris");
  }
  if (session.user.kurulumTamamlandi === false) {
    redirect("/kurulum");
  }

  const [uyelik, user, isAdmin] = await Promise.all([
    db.orm.public.IsletmeUye.where({ userId: session.user.id, aktif: true }).first(),
    db.orm.public.User.where({ id: session.user.id }).first(),
    Promise.resolve(adminMi(session.user.email)),
  ]);

  const userEmail = (user?.email || session.user.email || "").trim().toLowerCase();
  const userTelefon = user?.telefon || null;
  const sahipIsletme =
    uyelik && uyelik.rol === "SAHIP"
      ? await db.orm.public.Isletme.where({ id: uyelik.isletmeId }).first()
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

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <PortalHeader
        aktifSayfa="garaj"
        kullaniciAd={user?.name || session.user.name || session.user.email || ""}
        isAdmin={isAdmin}
        atolyeVar={Boolean(uyelik)}
      />

      <main className="max-w-4xl mx-auto px-4 py-6 flex flex-col gap-6">
        <GarajView
          kullaniciAraclari={kullaniciAraclari}
          telefonVar={Boolean(userTelefon || isletmeTelefon)}
          profilLink={uyelik && !isAdmin ? "/ayarlar#profil" : "/profil"}
        />
      </main>
    </div>
  );
}
