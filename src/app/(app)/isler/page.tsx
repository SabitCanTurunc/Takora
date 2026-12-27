import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import { finansVeYonetimYetkisi, fiyatGormeYetkisi } from "@/lib/roller";
import { formatNotTarih } from "@/lib/utils";
import type { AsamaTipi } from "@/types/isler";
import IslerView from "./isler-view";

export default async function IslerPage() {
  let isletmeId: string | null = null;
  let rol = "CALISAN";
  try {
    const ctx = await aktifUyelik();
    isletmeId = ctx.isletmeId;
    rol = ctx.uyelik.rol;
  } catch {
    isletmeId = null;
  }

  if (!isletmeId) {
    return <IslerView isler={[]} rol={rol} />;
  }

  const finansAcik = finansVeYonetimYetkisi(rol);
  const fiyatAcik = fiyatGormeYetkisi(rol);

  const [islerUnordered, musteriler] = await Promise.all([
    db.orm.public.Is.where({ isletmeId }).all(),
    db.orm.public.Musteri.where({ isletmeId }).all(),
  ]);
  const isler = islerUnordered.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const musteriMap = new Map(musteriler.map((m) => [m.id, m]));

  const aracIds = Array.from(
    new Set(isler.map((i) => i.aracId).filter((id): id is string => Boolean(id)))
  );
  const isIds = isler.map((i) => i.id);

  const [araclar, notlar, fotolar, odemeler] = await Promise.all([
    aracIds.length > 0
      ? db.orm.public.Arac.where((a) => a.id.in(aracIds)).all()
      : Promise.resolve([]),
    isIds.length > 0
      ? db.orm.public.IsNot.where((n) => n.isId.in(isIds)).all()
      : Promise.resolve([]),
    isIds.length > 0
      ? db.orm.public.IsFoto.where((f) => f.isId.in(isIds)).all()
      : Promise.resolve([]),
    finansAcik && isIds.length > 0
      ? db.orm.public.Odeme.where((o) => o.isId.in(isIds)).all()
      : Promise.resolve([]),
  ]);

  const aracMap = new Map(araclar.map((a) => [a.id, a]));
  const notMap = new Map<string, { id: string; metin: string; tarih: string }[]>();
  for (const n of notlar) {
    const list = notMap.get(n.isId) || [];
    list.push({ id: n.id, metin: n.icerik, tarih: formatNotTarih(n.createdAt) });
    notMap.set(n.isId, list);
  }

  const fotoMap = new Map<string, { id: string; key: string; tip?: string }[]>();
  for (const f of fotolar) {
    if (!finansAcik && (f.tip || "FOTO") === "FATURA") continue;
    const list = fotoMap.get(f.isId) || [];
    list.push({ id: f.id, key: f.key, tip: f.tip });
    fotoMap.set(f.isId, list);
  }

  const odemeMap = new Map<string, { id: string; tutar: number; tarih: string; notlar: string | null }[]>();
  for (const o of odemeler) {
    if (!o.isId) continue;
    const list = odemeMap.get(o.isId) || [];
    list.push({
      id: o.id,
      tutar: o.tutar,
      tarih: new Date(o.tarih).toLocaleDateString("tr-TR"),
      notlar: o.notlar,
    });
    odemeMap.set(o.isId, list);
  }

  const viewIsler = isler.map((is) => {
    const musteri = is.musteriId ? musteriMap.get(is.musteriId) : null;
    const arac = is.aracId ? aracMap.get(is.aracId) : null;
    const createdAt = new Date(is.createdAt);
    return {
      id: is.id,
      baslik: is.baslik,
      musteriId: is.musteriId,
      aracId: is.aracId,
      asama: is.asama as AsamaTipi,
      tahminiTutar: fiyatAcik ? is.tahminiTutar : null,
      gercekTutar: finansAcik ? is.gercekTutar : null,
      km: is.km,
      aciklama: is.aciklama,
      odemeler: odemeMap.get(is.id) || [],
      saat: createdAt.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      tarih: createdAt.toISOString().split("T")[0],
      musteriAd: musteri?.ad || "Müşteri",
      telefon: musteri?.telefon || undefined,
      plaka: arac?.plaka || undefined,
      markaModel: [arac?.marka, arac?.model].filter(Boolean).join(" ") || undefined,
      notlar: notMap.get(is.id) || [],
      fotolar: fotoMap.get(is.id) || [],
      takipToken: is.takipToken,
      sonrakiBakimTarihi: is.sonrakiBakimTarihi
        ? new Date(is.sonrakiBakimTarihi).toISOString().split("T")[0]
        : null,
    };
  });

  return <IslerView isler={viewIsler} rol={rol} />;
}