import { describe, it, expect } from "vitest";
import {
  rolSeviyesi,
  rolEtiketi,
  finansVeYonetimYetkisi,
  fiyatGormeYetkisi,
  gecerliRolMu,
} from "./roller";

describe("tenant rolleri ve yetkiler", () => {
  it("rol seviyeleri SAHIP > YONETICI (Muhasebe) > OPERATOR > CALISAN (Usta) olarak sıralanır", () => {
    expect(rolSeviyesi("SAHIP")).toBeGreaterThan(rolSeviyesi("YONETICI"));
    expect(rolSeviyesi("YONETICI")).toBeGreaterThan(rolSeviyesi("OPERATOR"));
    expect(rolSeviyesi("OPERATOR")).toBeGreaterThan(rolSeviyesi("CALISAN"));
  });

  it("finans ve yönetim yetkisi yalnızca Sahip ve Muhasebe rollerine açıktır", () => {
    expect(finansVeYonetimYetkisi("SAHIP")).toBe(true);
    expect(finansVeYonetimYetkisi("YONETICI")).toBe(true);
    expect(finansVeYonetimYetkisi("OPERATOR")).toBe(false);
    expect(finansVeYonetimYetkisi("CALISAN")).toBe(false);
  });

  it("fiyat görme yetkisi Usta/Teknisyen rolüne kapalıdır", () => {
    expect(fiyatGormeYetkisi("SAHIP")).toBe(true);
    expect(fiyatGormeYetkisi("YONETICI")).toBe(true);
    expect(fiyatGormeYetkisi("OPERATOR")).toBe(true);
    expect(fiyatGormeYetkisi("CALISAN")).toBe(false);
  });

  it("rol etiketleri ve doğrulaması orta ölçekli işletme ünvanlarını döner", () => {
    expect(rolEtiketi("SAHIP")).toBe("İşletme Sahibi");
    expect(rolEtiketi("YONETICI")).toBe("Muhasebe & Ön Büro");
    expect(rolEtiketi("OPERATOR")).toBe("Servis Kabul / Operatör");
    expect(rolEtiketi("CALISAN")).toBe("Usta / Teknisyen");
    expect(gecerliRolMu("OPERATOR")).toBe(true);
    expect(gecerliRolMu("HACKER")).toBe(false);
  });
});
