import { telefonAboneNo } from "./utils";

export type HatirlatmaTipi = "BAKIM" | "MUAYENE" | "ZIYARET";

export type HatirlatmaItem = {
  id: string;
  kayitId: string;
  tip: HatirlatmaTipi;
  tarih: string; // YYYY-MM-DD
  tarihLabel: string;
  kalanGun: number; // negatif = gecikmiş
  gecenGun?: number; // ZIYARET tipi için son ziyaretten beri geçen gün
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
  asama?: string | null;
  createdAt?: Date | string | null;
  teslimTarihi?: Date | string | null;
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
  ziyaretsizEsikGun = 300, // 10 ay = 300 gün
  simdi = new Date(),
}: {
  isler: IsInput[];
  araclar: AracInput[];
  musteriler: MusteriInput[];
  isletmeAd: string;
  yaklasmaGun?: number;
  ziyaretsizEsikGun?: number;
  simdi?: Date;
}): HatirlatmaItem[] {
  const musteriMap = new Map(musteriler.map((m) => [m.id, m]));
  const aracMap = new Map(araclar.map((a) => [a.id, a]));
  const sonuc: HatirlatmaItem[] = [];

  // 1. Manuel girilmiş Sonraki Bakım Tarihi hatırlatmaları
  for (const is of isler) {
    if (is.asama === "IPTAL") continue;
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

  // 2. Otomatik 10 Ay (300+ Gün) Ziyaret Etmeyen Müşteri Yıllık Bakım Hatırlatması
  const musteriSonZiyaretMap = new Map<
    string,
    { is: IsInput; ziyaretTarihi: Date }
  >();

  for (const is of isler) {
    if (!is.musteriId || is.asama === "IPTAL") continue;
    const hamTarih = is.teslimTarihi || is.createdAt;
    if (!hamTarih) continue;

    const ziyaretTarihi = new Date(hamTarih);
    if (Number.isNaN(ziyaretTarihi.getTime())) continue;

    const mevcut = musteriSonZiyaretMap.get(is.musteriId);
    if (!mevcut || ziyaretTarihi.getTime() > mevcut.ziyaretTarihi.getTime()) {
      musteriSonZiyaretMap.set(is.musteriId, { is, ziyaretTarihi });
    }
  }

  for (const [musteriId, { is: sonIs, ziyaretTarihi }] of musteriSonZiyaretMap) {
    // Bu son iş için zaten manuel bakım tarihi tanımlanmışsa veya hatırlatma gönderildiyse atla
    if (sonIs.sonrakiBakimTarihi || sonIs.bakimHatirlatmaGonderildiAt) continue;

    const gecenGun = -gunFarki(ziyaretTarihi, simdi);
    if (gecenGun < ziyaretsizEsikGun) continue;

    const musteri = musteriMap.get(musteriId);
    if (!musteri) continue;

    const arac = sonIs.aracId
      ? aracMap.get(sonIs.aracId)
      : araclar.find((a) => a.musteriId === musteriId) || null;
    const musteriAd =
      [musteri.ad, musteri.soyad].filter(Boolean).join(" ") ||
      "Değerli Müşterimiz";
    const plaka = arac?.plaka || null;
    const ziyaretLabel = ziyaretTarihi.toLocaleDateString("tr-TR");
    const gecenAy = Math.max(10, Math.floor(gecenGun / 30));
    const sureMetni = gecenGun >= 365 ? "yaklaşık 1 yıl" : `${gecenAy} ay`;
    const kalanGun = 365 - gecenGun; // 1 yıllık bakım döngüsüne kalan/geçen gün

    const mesaj = plaka
      ? `Sayın ${musteriAd}, ${plaka} plakalı aracınızla servisimize son ziyaretinizin (${ziyaretLabel}) üzerinden ${sureMetni} geçti. Yıllık yağ ve periyodik bakım zamanınız yaklaşıyor; kontrol ve randevu için bekleriz. ${isletmeAd} iyi yolculuklar diler.`
      : `Sayın ${musteriAd}, servisimize son ziyaretinizin (${ziyaretLabel}) üzerinden ${sureMetni} geçti. Aracınızın yıllık yağ ve periyodik bakım zamanı yaklaşıyor; kontrol ve randevu için bekleriz. ${isletmeAd} iyi yolculuklar diler.`;

    sonuc.push({
      id: `ziyaret-${sonIs.id}`,
      kayitId: sonIs.id,
      tip: "ZIYARET",
      tarih: ziyaretTarihi.toISOString().split("T")[0],
      tarihLabel: ziyaretLabel,
      kalanGun,
      gecenGun,
      musteriAd,
      telefon: musteri.telefon || null,
      plaka,
      baslik: sonIs.baslik,
      mesaj,
      whatsappUrl: whatsappLinkOlustur(musteri.telefon, mesaj),
    });
  }

  // 3. Araç Muayene Tarihi hatırlatmaları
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
