import { auth } from "@/lib/auth";
import type { Metadata } from "next";
import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import { finansVeYonetimYetkisi, fiyatGormeYetkisi } from "@/lib/roller";
import { formatNotTarih } from "@/lib/utils";
import { yaklasanHatirlatmalariBul } from "@/lib/hatirlatma";
import { DashboardView } from "./dashboard-view";

export const metadata: Metadata = { title: "Genel Bakış" };

export default async function DashboardPage() {
  const [session, ctx] = await Promise.all([
    auth(),
    aktifUyelik().catch(() => null),
  ]);
  const isletmeId = ctx?.isletmeId ?? null;
  const rol = ctx?.uyelik.rol ?? "CALISAN";
  const finansAcik = finansVeYonetimYetkisi(rol);
  const fiyatAcik = fiyatGormeYetkisi(rol);
  const kullaniciAdi = session?.user?.name?.split(" ")[0] || "Usta";

  const [isletme, islerUnordered, musteriler] = isletmeId
    ? await Promise.all([
        db.orm.public.Isletme.where({ id: isletmeId }).first(),
        db.orm.public.Is.where({ isletmeId }).all(),
        db.orm.public.Musteri.where({ isletmeId }).all(),
      ])
    : [null, [], []];

  const islerRaw = islerUnordered.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const musteriMap = new Map(musteriler.map((m) => [m.id, m]));
  const musteriIds = musteriler.map((m) => m.id);
  const isIds = islerRaw.map((i) => i.id);

  const [araclar, notlar, fotolar, odemeler] = await Promise.all([
    musteriIds.length > 0
      ? db.orm.public.Arac.where((a) => a.musteriId.in(musteriIds)).all()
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
    list.push({ id: o.id, tutar: o.tutar, tarih: new Date(o.tarih).toLocaleDateString("tr-TR"), notlar: o.notlar });
    odemeMap.set(o.isId, list);
  }

  const isler = islerRaw.map((is) => {
    const musteri = is.musteriId ? musteriMap.get(is.musteriId) : null;
    const arac = is.aracId ? aracMap.get(is.aracId) : null;
    const createdAt = new Date(is.createdAt);
    return {
      id: is.id,
      baslik: is.baslik,
      musteriAd: musteri?.ad || "Müşteri",
      plaka: arac?.plaka || undefined,
      markaModel: [arac?.marka, arac?.model].filter(Boolean).join(" ") || undefined,
      asama: is.asama as "BEKLIYOR" | "DEVAM_EDIYOR" | "TAMAMLANDI" | "TESLIM_EDILDI" | "IPTAL",
      saat: createdAt.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      tarih: createdAt.toLocaleDateString("en-CA", {
        timeZone: "Europe/Istanbul",
      }),
      telefon: musteri?.telefon || undefined,
      tahminiTutar: fiyatAcik ? is.tahminiTutar : null,
      gercekTutar: finansAcik ? is.gercekTutar : null,
      km: is.km,
      aciklama: is.aciklama,
      odemeler: odemeMap.get(is.id) || [],
      notlar: notMap.get(is.id) || [],
      fotolar: fotoMap.get(is.id) || [],
      takipToken: is.takipToken,
      sonrakiBakimTarihi: is.sonrakiBakimTarihi
        ? new Date(is.sonrakiBakimTarihi).toISOString().split("T")[0]
        : null,
    };
  });

  const hatirlatmalar = yaklasanHatirlatmalariBul({
    isler: islerRaw,
    araclar,
    musteriler,
    isletmeAd: isletme?.ad || "Takora Servis",
  });

  return (
    <DashboardView
      kullaniciAdi={kullaniciAdi}
      isler={isler}
      hatirlatmalar={hatirlatmalar}
      rol={rol}
    />
  );
}