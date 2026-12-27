import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import { finansVeYonetimYetkisi } from "@/lib/roller";
import { borclariHesapla } from "@/lib/borc";
import { premiumMu } from "@/lib/planlar";
import BorcDefteriView from "./borc-defteri-view";

export default async function BorcDefteriPage() {
  let isletmeId: string | null = null;
  let rol = "CALISAN";
  try {
    const ctx = await aktifUyelik();
    isletmeId = ctx.isletmeId;
    rol = ctx.uyelik.rol;
  } catch {
    isletmeId = null;
  }

  if (!finansVeYonetimYetkisi(rol)) {
    redirect("/dashboard");
  }

  const [isletme, musteriler, isler, odemelerRaw] = isletmeId
    ? await Promise.all([
        db.orm.public.Isletme.where({ id: isletmeId }).first(),
        db.orm.public.Musteri.where({ isletmeId }).all(),
        db.orm.public.Is.where({ isletmeId }).all(),
        db.orm.public.Odeme.where({ isletmeId }).all(),
      ])
    : [null, [], [], []];

  const borclar = borclariHesapla(isler, odemelerRaw).sort(
    (a, b) => b.kalan - a.kalan
  );

  const odemeler = [...odemelerRaw]
    .sort((a, b) => new Date(b.tarih).getTime() - new Date(a.tarih).getTime())
    .map((o) => {
      const dt = new Date(o.tarih);
      return {
        id: o.id,
        musteriId: o.musteriId,
        isId: o.isId,
        tutar: o.tutar,
        tarih: dt.toLocaleDateString("tr-TR"),
        tarihIso: dt.toISOString().split("T")[0],
        notlar: o.notlar,
      };
    });

  const musterilerView = musteriler.map((m) => ({
    id: m.id,
    ad: m.ad,
    telefon: m.telefon,
  }));

  const islerView = isler.map((is) => ({
    id: is.id,
    musteriId: is.musteriId,
    baslik: is.baslik,
    gercekTutar: is.gercekTutar,
    tahminiTutar: is.tahminiTutar,
  }));

  return (
    <BorcDefteriView
      borclar={borclar}
      musteriler={musterilerView}
      isler={islerView}
      odemeler={odemeler}
      isPremium={premiumMu(isletme?.plan, isletme?.planBitisTarihi)}
    />
  );
}