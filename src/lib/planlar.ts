export type PlanTipi = "FREE" | "PREMIUM";

export type PlanOzellik = {
  kod: PlanTipi;
  ad: string;
  aciklama: string;
  fiyatEtiketi: string;
  aylikIsLimiti: number | null;
  uyeLimiti: number | null;
  gunlukOcrLimiti: number | null;
  isBasinaFotoLimiti: number | null;
  faturaYukleme: boolean;
  otomatikWhatsapp: boolean;
  ozelTakipMarkasi: boolean;
  raporDisaAktarim: boolean;
};

export const PLAN_OZELLIKLERI: Record<PlanTipi, PlanOzellik> = {
  FREE: {
    kod: "FREE",
    ad: "Free",
    aciklama: "Tek kişilik ve başlangıç seviyesi işletmeler için",
    fiyatEtiketi: "Ücretsiz",
    aylikIsLimiti: 50,
    uyeLimiti: 1,
    gunlukOcrLimiti: 3,
    isBasinaFotoLimiti: 2,
    faturaYukleme: false,
    otomatikWhatsapp: false,
    ozelTakipMarkasi: false,
    raporDisaAktarim: false,
  },
  PREMIUM: {
    kod: "PREMIUM",
    ad: "Premium",
    aciklama: "Büyüyen servisler ve ekipler için sınırsız kullanım",
    fiyatEtiketi: "Pro Paket",
    aylikIsLimiti: null,
    uyeLimiti: null,
    gunlukOcrLimiti: null,
    isBasinaFotoLimiti: null,
    faturaYukleme: true,
    otomatikWhatsapp: true,
    ozelTakipMarkasi: true,
    raporDisaAktarim: true,
  },
};

export function premiumMu(
  plan?: string | null,
  planBitisTarihi?: Date | string | null
): boolean {
  if (plan !== "PREMIUM") return false;
  if (!planBitisTarihi) return true;
  return new Date(planBitisTarihi).getTime() >= Date.now();
}

export function planBilgisi(
  plan?: string | null,
  planBitisTarihi?: Date | string | null
): PlanOzellik {
  return premiumMu(plan, planBitisTarihi)
    ? PLAN_OZELLIKLERI.PREMIUM
    : PLAN_OZELLIKLERI.FREE;
}

export function kalanAbonelikGunu(
  planBitisTarihi?: Date | string | null
): number | null {
  if (!planBitisTarihi) return null;
  const farkMs = new Date(planBitisTarihi).getTime() - Date.now();
  return Math.max(0, Math.ceil(farkMs / (1000 * 60 * 60 * 24)));
}
