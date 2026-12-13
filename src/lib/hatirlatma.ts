import { telefonAboneNo } from "./utils";

export type HatirlatmaTipi = "BAKIM" | "MUAYENE";

export type HatirlatmaItem = {
  id: string;
  kayitId: string;
  tip: HatirlatmaTipi;
  tarih: string; // YYYY-MM-DD
  tarihLabel: string;
  kalanGun: number; // negatif = gecikmiş
  musteriAd: string;
  telefon: string | null;
  plaka: string | null;
  baslik: string;
  mesaj: string;
  whatsappUrl: string | null;
};

type IsInput = {
  id: string;
  baslik: string;
  musteriId: string | null;
  aracId: string | null;
  sonrakiBakimTarihi: Date | string | null;
  bakimHatirlatmaGonderildiAt: Date | string | null;
};

type AracInput = {
  id: string;
  musteriId: string;
  plaka: string | null;
  marka: string | null;
  model: string | null;
  muayeneTarihi: Date | string | null;
  muayeneHatirlatmaGonderildiAt: Date | string | null;
};

type MusteriInput = {
  id: string;
  ad: string;
  soyad?: string | null;
  telefon: string | null;
};

export function whatsappLinkOlustur(
  telefon: string | null | undefined,
  mesaj: string
): string | null {
  if (!telefon) return null;
  const abone = telefonAboneNo(telefon);
  if (!abone) return null;
  return `https://wa.me/90${abone}?text=${encodeURIComponent(mesaj)}`;
}

function gunFarki(hedef: Date, bugun: Date): number {
  const h = new Date(hedef.getFullYear(), hedef.getMonth(), hedef.getDate());
  const b = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate());
  return Math.round((h.getTime() - b.getTime()) / (1000 * 60 * 60 * 24));
}

export function yaklasanHatirlatmalariBul({
  isler,
  araclar,
  musteriler,
  isletmeAd,
  yaklasmaGun = 30,
  simdi = new Date(),
}: {
  isler: IsInput[];
  araclar: AracInput[];
  musteriler: MusteriInput[];
  isletmeAd: string;
  yaklasmaGun?: number;
  simdi?: Date;
}): HatirlatmaItem[] {
  const musteriMap = new Map(musteriler.map((m) => [m.id, m]));
  const aracMap = new Map(araclar.map((a) => [a.id, a]));
  const sonuc: HatirlatmaItem[] = [];

  for (const is of isler) {
    if (!is.sonrakiBakimTarihi || is.bakimHatirlatmaGonderildiAt) continue;
    const dt = new Date(is.sonrakiBakimTarihi);
    const kalanGun = gunFarki(dt, simdi);
    if (kalanGun > yaklasmaGun) continue;

    const musteri = is.musteriId ? musteriMap.get(is.musteriId) : null;
    const arac = is.aracId ? aracMap.get(is.aracId) : null;
    const musteriAd = musteri
      ? [musteri.ad, musteri.soyad].filter(Boolean).join(" ")
      : "Değerli Müşterimiz";
    const plaka = arac?.plaka || null;
    const tarihLabel = dt.toLocaleDateString("tr-TR");
    const aracMetni = plaka ? `${plaka} plakalı aracınızın` : "aracınızın";
    const mesaj = `Sayın ${musteriAd}, ${aracMetni} yıllık bakım tarihi (${tarihLabel}) yaklaşıyor. Randevu almayı unutmayın. ${isletmeAd} iyi yolculuklar diler.`;

    sonuc.push({
      id: `bakim-${is.id}`,
      kayitId: is.id,
      tip: "BAKIM",
      tarih: dt.toISOString().split("T")[0],
      tarihLabel,
      kalanGun,
      musteriAd,
      telefon: musteri?.telefon || null,
      plaka,
      baslik: is.baslik,
      mesaj,
      whatsappUrl: whatsappLinkOlustur(musteri?.telefon, mesaj),
    });
  }

  for (const arac of araclar) {
    if (!arac.muayeneTarihi || arac.muayeneHatirlatmaGonderildiAt) continue;
    const dt = new Date(arac.muayeneTarihi);
    const kalanGun = gunFarki(dt, simdi);
    if (kalanGun > yaklasmaGun) continue;

    const musteri = musteriMap.get(arac.musteriId);
    const musteriAd = musteri
      ? [musteri.ad, musteri.soyad].filter(Boolean).join(" ")
      : "Değerli Müşterimiz";
    const plaka = arac.plaka || null;
    const tarihLabel = dt.toLocaleDateString("tr-TR");
    const aracMetni = plaka ? `${plaka} plakalı aracınızın` : "aracınızın";
    const mesaj = `Sayın ${musteriAd}, ${aracMetni} araç muayene tarihi (${tarihLabel}) yaklaşıyor. Randevu almayı unutmayın. ${isletmeAd} iyi yolculuklar diler.`;

    sonuc.push({
      id: `muayene-${arac.id}`,
      kayitId: arac.id,
      tip: "MUAYENE",
      tarih: dt.toISOString().split("T")[0],
      tarihLabel,
      kalanGun,
      musteriAd,
      telefon: musteri?.telefon || null,
      plaka,
      baslik: [arac.marka, arac.model].filter(Boolean).join(" ") || "Araç Muayenesi",
      mesaj,
      whatsappUrl: whatsappLinkOlustur(musteri?.telefon, mesaj),
    });
  }

  return sonuc.sort((a, b) => a.kalanGun - b.kalanGun);
}
