"use server";

import { auth } from "@/lib/auth";
import { db } from "@/prisma/db";
import { plakaNormalize } from "@/lib/utils";
import { logYaz } from "@/lib/audit";
import { asamaEtiketi } from "@/lib/isler";

export interface GarajIsGecmisiItem {
  id: string;
  baslik: string;
  aciklama: string | null;
  asama: string;
  asamaEtiketi: string;
  km: number | null;
  createdAt: string;
  teslimTarihi: string | null;
  isletmeAd: string;
  aracBilgi: string;
  fotolar: { id: string; key: string }[];
}

export async function plakaSorgula(plakaRaw: string): Promise<{
  hata?: string;
  plaka?: string;
  aracOzeti?: {
    plaka: string;
    marka: string | null;
    model: string | null;
    yil: number | null;
    sonKm: number | null;
  };
  kayitlar?: GarajIsGecmisiItem[];
}> {
  const session = await auth();
  if (!session?.user?.id) {
    return { hata: "Sorgulama yapmak için giriş yapmalısınız." };
  }

  const norm = plakaNormalize(plakaRaw);
  if (norm.length < 3) {
    return { hata: "Lütfen en az 3 karakterli geçerli bir plaka girin." };
  }

  let araclar = await db.orm.public.Arac.where({ plakaNormalize: norm }).all();

  if (araclar.length === 0) {
    const eksikAraclar = await db.orm.public.Arac.where({
      plakaNormalize: null,
    }).all();
    araclar = eksikAraclar.filter((a) => plakaNormalize(a.plaka) === norm);
    for (const a of araclar) {
      await db.orm.public.Arac.where({ id: a.id }).update({
        plakaNormalize: norm,
      });
    }
  }

  const aracIds = araclar.map((a) => a.id);
  const isler =
    aracIds.length > 0
      ? await db.orm.public.Is.where((i) => i.aracId.in(aracIds)).all()
      : [];

  const isIds = isler.map((i) => i.id);
  const isletmeIds = Array.from(new Set(isler.map((i) => i.isletmeId)));

  const [isletmeler, tumFotolar] = await Promise.all([
    isletmeIds.length > 0
      ? db.orm.public.Isletme.where((isl) => isl.id.in(isletmeIds)).all()
      : Promise.resolve([]),
    isIds.length > 0
      ? db.orm.public.IsFoto.where((f) => f.isId.in(isIds)).all()
      : Promise.resolve([]),
  ]);

  const isletmeMap = new Map(isletmeler.map((isl) => [isl.id, isl.ad]));
  const aracMap = new Map(araclar.map((a) => [a.id, a]));
  const fotoMap = new Map<string, { id: string; key: string }[]>();

  for (const f of tumFotolar) {
    if ((f.tip || "FOTO") === "FATURA") continue;
    const liste = fotoMap.get(f.isId) || [];
    liste.push({ id: f.id, key: f.key });
    fotoMap.set(f.isId, liste);
  }

  const siraliIsler = [...isler].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const kayitlar: GarajIsGecmisiItem[] = siraliIsler.map((isKaydi) => {
    const arac = isKaydi.aracId ? aracMap.get(isKaydi.aracId) : undefined;
    const aracParcalari = [arac?.marka, arac?.model, arac?.yil ? String(arac.yil) : null]
      .filter(Boolean)
      .join(" ");

    return {
      id: isKaydi.id,
      baslik: isKaydi.baslik,
      aciklama: isKaydi.aciklama,
      asama: isKaydi.asama,
      asamaEtiketi: asamaEtiketi(isKaydi.asama),
      km: isKaydi.km ?? arac?.km ?? null,
      createdAt: new Date(isKaydi.createdAt).toISOString(),
      teslimTarihi: isKaydi.teslimTarihi
        ? new Date(isKaydi.teslimTarihi).toISOString()
        : null,
      isletmeAd: isletmeMap.get(isKaydi.isletmeId) || "Kayıtlı Servis",
      aracBilgi: aracParcalari || norm,
      fotolar: fotoMap.get(isKaydi.id) || [],
    };
  });

  await logYaz({
    userId: session.user.id,
    eylem: "PLAKA_SORGULANDI",
    hedefTip: "ARAC",
    detay: { plaka: norm, bulunanIsSayisi: kayitlar.length },
  });

  const ilkArac = araclar[0];
  const sonKm =
    kayitlar.find((k) => k.km != null)?.km ?? ilkArac?.km ?? null;

  return {
    plaka: norm,
    aracOzeti: ilkArac
      ? {
          plaka: ilkArac.plaka || norm,
          marka: ilkArac.marka,
          model: ilkArac.model,
          yil: ilkArac.yil,
          sonKm,
        }
      : undefined,
    kayitlar,
  };
}
