export type IsletmeRolTipi = "SAHIP" | "YONETICI" | "OPERATOR" | "CALISAN";

export const GECERLI_ISLETME_ROLLERI: readonly IsletmeRolTipi[] = [
  "SAHIP",
  "YONETICI",
  "OPERATOR",
  "CALISAN",
] as const;

export const ROL_BILGILERI: Record<
  IsletmeRolTipi,
  { etiket: string; kisaEtiket: string; aciklama: string; seviye: number }
> = {
  SAHIP: {
    etiket: "İşletme Sahibi",
    kisaEtiket: "İşletme Sahibi",
    aciklama:
      "Tüm finans, işletme ayarları, abonelik planı ve ekip üzerinde tam yetki.",
    seviye: 4,
  },
  YONETICI: {
    etiket: "Muhasebe & Ön Büro",
    kisaEtiket: "Muhasebe",
    aciklama:
      "Borç defteri, tahsilat, fatura arşivi, çalışan yönetimi ve tüm iş süreçleri.",
    seviye: 3,
  },
  OPERATOR: {
    etiket: "Servis Kabul / Operatör",
    kisaEtiket: "Operatör",
    aciklama:
      "Araç kabul, iş ve randevu takibi, müşteri bilgilendirme (borç defteri ve yönetim kapalı).",
    seviye: 2,
  },
  CALISAN: {
    etiket: "Usta / Teknisyen",
    kisaEtiket: "Usta / Teknisyen",
    aciklama:
      "İş aşamalarını güncelleme, teknik not ve onarım fotoğrafı ekleme (finans ve yönetim kapalı).",
    seviye: 1,
  },
};

export function gecerliRolMu(rol: string): rol is IsletmeRolTipi {
  return (GECERLI_ISLETME_ROLLERI as readonly string[]).includes(rol);
}

export function rolSeviyesi(rol?: string | null): number {
  if (!rol || !gecerliRolMu(rol)) return 1;
  return ROL_BILGILERI[rol].seviye;
}

export function rolEtiketi(rol?: string | null): string {
  if (!rol || !gecerliRolMu(rol)) return ROL_BILGILERI.CALISAN.etiket;
  return ROL_BILGILERI[rol].etiket;
}

export function rolKisaEtiketi(rol?: string | null): string {
  if (!rol || !gecerliRolMu(rol)) return ROL_BILGILERI.CALISAN.kisaEtiket;
  return ROL_BILGILERI[rol].kisaEtiket;
}

/** Borç defteri, tahsilat/ödeme, fatura arşivi, ekip yönetimi ve kayıt silme yetkisi (Sahip + Muhasebe) */
export function finansVeYonetimYetkisi(rol?: string | null): boolean {
  return rolSeviyesi(rol) >= ROL_BILGILERI.YONETICI.seviye;
}

/** İş kaydında tahmini tutar görebilme yetkisi (Usta/Teknisyen görmez; Operatör, Muhasebe ve Sahip görür) */
export function fiyatGormeYetkisi(rol?: string | null): boolean {
  return rolSeviyesi(rol) >= ROL_BILGILERI.OPERATOR.seviye;
}

export function sahipMi(rol?: string | null): boolean {
  return rol === "SAHIP";
}
