import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import RandevularView, { type RandevuItem } from "./randevular-view";

export default async function RandevularPage() {
  let isletmeId: string | null = null;
  let rol = "CALISAN";
  try {
    const ctx = await aktifUyelik();
    isletmeId = ctx.isletmeId;
    rol = ctx.uyelik.rol;
  } catch {
    isletmeId = null;
  }

  const [isletme, randevularUnordered, musteriler] = isletmeId
    ? await Promise.all([
        db.orm.public.Isletme.where({ id: isletmeId }).first(),
        db.orm.public.Randevu.where({ isletmeId }).all(),
        db.orm.public.Musteri.where({ isletmeId }).all(),
      ])
    : [null, [], []];

  const randevularRaw = randevularUnordered.sort(
    (a, b) => new Date(b.tarih).getTime() - new Date(a.tarih).getTime()
  );
  const musteriMap = new Map(musteriler.map((m) => [m.id, m]));

  const randevular: RandevuItem[] = randevularRaw.map((r) => {
    const musteri = r.musteriId ? musteriMap.get(r.musteriId) : null;
    const dt = new Date(r.tarih);
    return {
      id: r.id,
      baslik: r.baslik,
      musteri: musteri?.ad || "Müşteri",
      telefon: musteri?.telefon || "",
      tarih: dt.toISOString().split("T")[0],
      saat: dt.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
      durum: r.durum as RandevuItem["durum"],
    };
  });

  return (
    <RandevularView
      randevular={randevular}
      isletmeAd={isletme?.ad || "Takora Servis"}
      rol={rol}
    />
  );
}
