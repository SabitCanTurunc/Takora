import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import { finansVeYonetimYetkisi, fiyatGormeYetkisi } from "@/lib/roller";
import { formatNotTarih } from "@/lib/utils";
import type { AsamaTipi } from "@/types/isler";
import AraclarView from "./araclar-view";

export default async function AraclarPage() {
  let isletmeId: string | null = null;
  let rol = "CALISAN";
  try {
    const ctx = await aktifUyelik();
    isletmeId = ctx.isletmeId;
    rol = ctx.uyelik.rol;
  } catch {
    isletmeId = null;
  }

  const finansAcik = finansVeYonetimYetkisi(rol);
  const fiyatAcik = fiyatGormeYetkisi(rol);

  const [musterilerRaw, islerUnordered] = isletmeId
    ? await Promise.all([
        db.orm.public.Musteri.where({ isletmeId }).all(),
        db.orm.public.Is.where({ isletmeId }).all(),
      ])
    : [[], []];

  const islerRaw = islerUnordered.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const musteriIds = musterilerRaw.map((m) => m.id);
  const isIds = islerRaw.map((i) => i.id);

  const [araclarUnordered, odemelerRaw, notlarRaw, fotolarRaw] = await Promise.all([
    isletmeId && musteriIds.length > 0
      ? db.orm.public.Arac.where((a) => a.musteriId.in(musteriIds)).all()
      : Promise.resolve([]),
    finansAcik && isIds.length > 0
      ? db.orm.public.Odeme.where((o) => o.isId.in(isIds)).all()
      : Promise.resolve([]),
    isIds.length > 0
      ? db.orm.public.IsNot.where((n) => n.isId.in(isIds)).all()
      : Promise.resolve([]),
    isIds.length > 0
      ? db.orm.public.IsFoto.where((f) => f.isId.in(isIds)).all()
      : Promise.resolve([]),
  ]);

  const araclarRaw = araclarUnordered.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const musteriMap = new Map(musterilerRaw.map((m) => [m.id, m]));
  const aracMap = new Map(araclarRaw.map((a) => [a.id, a]));

  const musteriler = musterilerRaw.map((m) => ({
    id: m.id,
    ad: m.ad,
    telefon: m.telefon,
  }));

  const araclar = araclarRaw.map((a) => ({
    id: a.id,
    plaka: a.plaka,
    marka: a.marka,
    model: a.model,
    yil: a.yil,
    km: a.km,
    muayeneTarihi: a.muayeneTarihi
      ? new Date(a.muayeneTarihi).toISOString().split("T")[0]
      : null,
    musteriId: a.musteriId,
  }));

  const odemeMap = new Map<string, { id: string; tutar: number; tarih: string; notlar: string | null }[]>();
  for (const o of odemelerRaw) {
    if (!o.isId) continue;
    const list = odemeMap.get(o.isId) || [];
    list.push({ id: o.id, tutar: o.tutar, tarih: new Date(o.tarih).toLocaleDateString("tr-TR"), notlar: o.notlar });
    odemeMap.set(o.isId, list);
  }

  const notMap = new Map<string, { id: string; metin: string; tarih: string }[]>();
  for (const n of notlarRaw) {
    const list = notMap.get(n.isId) || [];
    list.push({ id: n.id, metin: n.icerik, tarih: formatNotTarih(n.createdAt) });
    notMap.set(n.isId, list);
  }

  const fotoMap = new Map<string, { id: string; key: string; tip?: string }[]>();
  for (const f of fotolarRaw) {
    if (!finansAcik && (f.tip || "FOTO") === "FATURA") continue;
    const list = fotoMap.get(f.isId) || [];
    list.push({ id: f.id, key: f.key, tip: f.tip });
    fotoMap.set(f.isId, list);
  }

  const isler = islerRaw.map((is) => {
    const musteri = is.musteriId ? musteriMap.get(is.musteriId) : null;
    const arac = is.aracId ? aracMap.get(is.aracId) : null;
    const createdAt = new Date(is.createdAt);
    return {
      id: is.id,
      aracId: is.aracId,
      musteriId: is.musteriId,
      baslik: is.baslik,
      asama: is.asama as AsamaTipi,
      saat: createdAt.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
      musteriAd: musteri?.ad || "Müşteri",
      plaka: arac?.plaka || undefined,
      markaModel: [arac?.marka, arac?.model].filter(Boolean).join(" ") || undefined,
      telefon: musteri?.telefon || undefined,
      tahminiTutar: fiyatAcik ? is.tahminiTutar : null,
      gercekTutar: finansAcik ? is.gercekTutar : null,
      km: is.km,
      aciklama: is.aciklama,
      notlar: notMap.get(is.id) || [],
      fotolar: fotoMap.get(is.id) || [],
      odemeler: odemeMap.get(is.id) || [],
      takipToken: is.takipToken,
      sonrakiBakimTarihi: is.sonrakiBakimTarihi
        ? new Date(is.sonrakiBakimTarihi).toISOString().split("T")[0]
        : null,
    };
  });

  return (
    <AraclarView
      araclar={araclar}
      musteriler={musteriler}
      isler={isler}
      rol={rol}
    />
  );
}