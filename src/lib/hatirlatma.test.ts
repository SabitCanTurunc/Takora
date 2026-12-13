import { describe, it, expect } from "vitest";
import { yaklasanHatirlatmalariBul, whatsappLinkOlustur } from "./hatirlatma";

describe("hatirlatma", () => {
  it("whatsappLinkOlustur türk telefonlarını 90 ile formatlar", () => {
    const url = whatsappLinkOlustur("+90 532 123 45 67", "Merhaba");
    expect(url).toBe("https://wa.me/905321234567?text=Merhaba");
    expect(whatsappLinkOlustur(null, "Merhaba")).toBeNull();
  });

  it("30 gün içindeki bakım ve muayene hatırlatmalarını sıralı döndürür", () => {
    const simdi = new Date("2026-12-05T10:00:00Z");
    const musteriler = [
      { id: "m1", ad: "Ahmet", soyad: "Yılmaz", telefon: "0532 111 22 33" },
    ];
    const araclar = [
      {
        id: "a1",
        musteriId: "m1",
        plaka: "34 ABC 123",
        marka: "RENAULT",
        model: "MEGANE",
        muayeneTarihi: new Date("2026-12-10T00:00:00Z"),
        muayeneHatirlatmaGonderildiAt: null,
      },
      {
        id: "a2",
        musteriId: "m1",
        plaka: "06 XYZ 99",
        marka: "FIAT",
        model: "EGEA",
        muayeneTarihi: new Date("2027-06-01T00:00:00Z"),
        muayeneHatirlatmaGonderildiAt: null,
      },
    ];
    const isler = [
      {
        id: "i1",
        baslik: "Periyodik Bakım",
        musteriId: "m1",
        aracId: "a1",
        sonrakiBakimTarihi: new Date("2026-12-20T00:00:00Z"),
        bakimHatirlatmaGonderildiAt: null,
      },
      {
        id: "i2",
        baslik: "Gönderilmiş Bakım",
        musteriId: "m1",
        aracId: "a1",
        sonrakiBakimTarihi: new Date("2026-12-08T00:00:00Z"),
        bakimHatirlatmaGonderildiAt: new Date("2026-12-01T00:00:00Z"),
      },
    ];

    const liste = yaklasanHatirlatmalariBul({
      isler,
      araclar,
      musteriler,
      isletmeAd: "Turunç Oto Tamir",
      simdi,
    });

    expect(liste).toHaveLength(2);
    expect(liste[0].tip).toBe("MUAYENE");
    expect(liste[0].kalanGun).toBe(5);
    expect(liste[0].mesaj).toContain("Turunç Oto Tamir iyi yolculuklar diler.");
    expect(liste[0].whatsappUrl).toContain("https://wa.me/905321112233?text=");

    expect(liste[1].tip).toBe("BAKIM");
    expect(liste[1].kalanGun).toBe(15);
    expect(liste[1].mesaj).toContain("34 ABC 123");
  });
});
