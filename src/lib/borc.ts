export type BorcOzeti = {
  musteriId: string;
  toplam: number;
  odenen: number;
  kalan: number;
};

export function borclariHesapla(
  isler: { musteriId: string | null; tahminiTutar: number | null; gercekTutar: number | null }[],
  odemeler: { musteriId: string; tutar: number }[]
): BorcOzeti[] {
  const map = new Map<string, { toplam: number; odenen: number }>();

  for (const is of isler) {
    if (!is.musteriId) continue;
    const toplam = is.gercekTutar ?? is.tahminiTutar ?? 0;
    const cur = map.get(is.musteriId) || { toplam: 0, odenen: 0 };
    cur.toplam += toplam;
    map.set(is.musteriId, cur);
  }

  for (const o of odemeler) {
    const cur = map.get(o.musteriId) || { toplam: 0, odenen: 0 };
    cur.odenen += o.tutar;
    map.set(o.musteriId, cur);
  }

  const result: BorcOzeti[] = [];
  for (const [musteriId, v] of map) {
    const kalan = v.toplam - v.odenen;
    if (kalan > 0) {
      result.push({ musteriId, toplam: v.toplam, odenen: v.odenen, kalan });
    }
  }
  return result;
}