export const KAPALI_IS_ASAMALARI = new Set(["TESLIM_EDILDI", "IPTAL"]);

const ASAMA_ETIKETLERI: Record<string, string> = {
  BEKLIYOR: "Bekliyor",
  DEVAM_EDIYOR: "Devam Ediyor",
  TAMAMLANDI: "Tamamlandı (Teslime Hazır)",
  TESLIM_EDILDI: "Teslim Edildi",
  IPTAL: "İptal",
};

export function asamaEtiketi(asama: string): string {
  return ASAMA_ETIKETLERI[asama] || asama;
}

export function aktifIsBul<
  T extends { id: string; aracId: string | null; baslik: string; asama: string },
>(isler: T[], aracId: string): T | null {
  return (
    isler.find(
      (i) => i.aracId === aracId && !KAPALI_IS_ASAMALARI.has(i.asama)
    ) || null
  );
}
