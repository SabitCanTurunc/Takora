import { describe, it, expect } from "vitest";
import { aktifIsBul, asamaEtiketi } from "./isler";

describe("isler", () => {
  it("teslim edilmemiş veya iptal edilmemiş aktif işi bulur", () => {
    const isler = [
      { id: "1", aracId: "a1", baslik: "Eski Bakım", asama: "TESLIM_EDILDI" },
      { id: "2", aracId: "a1", baslik: "İptal İş", asama: "IPTAL" },
      { id: "3", aracId: "a1", baslik: "Fren Değişimi", asama: "DEVAM_EDIYOR" },
    ];
    const aktif = aktifIsBul(isler, "a1");
    expect(aktif?.id).toBe("3");
    expect(aktif?.baslik).toBe("Fren Değişimi");
  });

  it("tüm işler teslim edildiyse null döner", () => {
    const isler = [
      { id: "1", aracId: "a1", baslik: "Yağ Değişimi", asama: "TESLIM_EDILDI" },
      { id: "2", aracId: "a2", baslik: "Başka Araç", asama: "BEKLIYOR" },
    ];
    expect(aktifIsBul(isler, "a1")).toBeNull();
  });

  it("aşama etiketlerini türkçe döndürür", () => {
    expect(asamaEtiketi("BEKLIYOR")).toBe("Bekliyor");
    expect(asamaEtiketi("TAMAMLANDI")).toBe("Tamamlandı (Teslime Hazır)");
  });
});
