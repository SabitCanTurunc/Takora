import { describe, it, expect } from "vitest";
import {
  planBilgisi,
  premiumMu,
  kalanAbonelikGunu,
  PLAN_OZELLIKLERI,
} from "./planlar";

describe("planlar", () => {
  it("bilinmeyen veya boş planı FREE olarak döndürür", () => {
    expect(planBilgisi(null)).toEqual(PLAN_OZELLIKLERI.FREE);
    expect(planBilgisi(undefined)).toEqual(PLAN_OZELLIKLERI.FREE);
    expect(planBilgisi("FREE").kod).toBe("FREE");
    expect(premiumMu("FREE")).toBe(false);
  });

  it("PREMIUM plan özelliklerini ve sınırsız limitleri döndürür", () => {
    const gelecek = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const p = planBilgisi("PREMIUM", gelecek);
    expect(p.kod).toBe("PREMIUM");
    expect(p.aylikIsLimiti).toBeNull();
    expect(p.uyeLimiti).toBeNull();
    expect(p.gunlukOcrLimiti).toBeNull();
    expect(p.isBasinaFotoLimiti).toBeNull();
    expect(p.faturaYukleme).toBe(true);
    expect(p.otomatikWhatsapp).toBe(true);
    expect(p.ozelTakipMarkasi).toBe(true);
    expect(p.raporDisaAktarim).toBe(true);
    expect(premiumMu("PREMIUM", gelecek)).toBe(true);
    expect(kalanAbonelikGunu(gelecek)).toBe(30);
  });

  it("süresi dolmuş PREMIUM planı FREE olarak değerlendirir", () => {
    const gecmis = new Date(Date.now() - 24 * 60 * 60 * 1000);
    expect(premiumMu("PREMIUM", gecmis)).toBe(false);
    expect(planBilgisi("PREMIUM", gecmis).kod).toBe("FREE");
    expect(kalanAbonelikGunu(gecmis)).toBe(0);
  });

  it("FREE plan limitleri doğru tanımlıdır", () => {
    const f = planBilgisi("FREE");
    expect(f.aylikIsLimiti).toBe(50);
    expect(f.uyeLimiti).toBe(1);
    expect(f.gunlukOcrLimiti).toBe(3);
    expect(f.isBasinaFotoLimiti).toBe(2);
    expect(f.faturaYukleme).toBe(false);
    expect(f.otomatikWhatsapp).toBe(false);
    expect(f.ozelTakipMarkasi).toBe(false);
    expect(f.raporDisaAktarim).toBe(false);
  });
});
