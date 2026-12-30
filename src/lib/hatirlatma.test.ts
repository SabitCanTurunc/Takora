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

  it("10 aydır (300+ gün) uğramayan müşteriye otomatik yıllık bakım hatırlatması üretir, yakın zamanda gelene üretmez", () => {
    const simdi = new Date("2026-12-30T10:00:00Z");
    const musteriler = [
      { id: "m-eski", ad: "Mehmet", soyad: "Kaya", telefon: "0533 444 55 66" },
      { id: "m-yeni", ad: "Ali", soyad: "Demir", telefon: "0534 777 88 99" },
      { id: "m-gonderildi", ad: "Veli", soyad: "Can", telefon: "0535 000 11 22" },
    ];
    const araclar = [
      {
        id: "a-eski",
        musteriId: "m-eski",
        plaka: "35 MHM 10",
        marka: "FORD",
        model: "FOCUS",
        muayeneTarihi: null,
        muayeneHatirlatmaGonderildiAt: null,
      },
    ];
    const isler = [
      // m-eski: 11 ay önce turbo değişimi yaptırdı, bir daha gelmedi -> hatırlatma çıkmalı
      {
        id: "is-11ay",
        baslik: "Turbo Değişimi",
        musteriId: "m-eski",
        aracId: "a-eski",
        asama: "TESLIM_EDILDI",
        createdAt: new Date("2026-01-25T10:00:00Z"),
        teslimTarihi: new Date("2026-01-26T15:00:00Z"),
        sonrakiBakimTarihi: null,
        bakimHatirlatmaGonderildiAt: null,
      },
      // m-yeni: 11 ay önce geldi AMA 2 ay önce tekrar geldi -> hatırlatma çıkmamalı
      {
        id: "is-ali-eski",
        baslik: "Balata Değişimi",
        musteriId: "m-yeni",
        aracId: null,
        asama: "TESLIM_EDILDI",
        createdAt: new Date("2026-01-10T10:00:00Z"),
        sonrakiBakimTarihi: null,
        bakimHatirlatmaGonderildiAt: null,
      },
      {
        id: "is-ali-yeni",
        baslik: "Akü Değişimi",
        musteriId: "m-yeni",
        aracId: null,
        asama: "TESLIM_EDILDI",
        createdAt: new Date("2026-10-20T10:00:00Z"),
        sonrakiBakimTarihi: null,
        bakimHatirlatmaGonderildiAt: null,
      },
      // m-gonderildi: 11 ay önce geldi ve hatırlatma zaten gönderildi -> tekrar çıkmamalı
      {
        id: "is-veli",
        baslik: "Triger Seti",
        musteriId: "m-gonderildi",
        aracId: null,
        asama: "TESLIM_EDILDI",
        createdAt: new Date("2026-01-15T10:00:00Z"),
        sonrakiBakimTarihi: null,
        bakimHatirlatmaGonderildiAt: new Date("2026-12-01T10:00:00Z"),
      },
    ];

    const liste = yaklasanHatirlatmalariBul({
      isler,
      araclar,
      musteriler,
      isletmeAd: "Turunç Oto",
      simdi,
    });

    expect(liste).toHaveLength(1);
    expect(liste[0].tip).toBe("ZIYARET");
    expect(liste[0].kayitId).toBe("is-11ay");
    expect(liste[0].musteriAd).toBe("Mehmet Kaya");
    expect(liste[0].plaka).toBe("35 MHM 10");
    expect(liste[0].mesaj).toContain("Yıllık yağ ve periyodik bakım zamanınız yaklaşıyor");
    expect(liste[0].whatsappUrl).toContain("https://wa.me/905334445566?text=");
  });
});
