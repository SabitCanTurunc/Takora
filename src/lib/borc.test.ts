import { describe, it, expect } from "vitest";
import { borclariHesapla } from "./borc";

describe("borclariHesapla", () => {
  it("borcu kalan müşterileri döner", () => {
    const isler = [
      { musteriId: "m1", tahminiTutar: 1000, gercekTutar: null },
      { musteriId: "m2", tahminiTutar: 500, gercekTutar: null },
    ];
    const odemeler = [{ musteriId: "m1", tutar: 300 }];
    const sonuc = borclariHesapla(isler, odemeler);
    expect(sonuc).toHaveLength(2);
    expect(sonuc.find((b) => b.musteriId === "m1")?.kalan).toBe(700);
    expect(sonuc.find((b) => b.musteriId === "m2")?.kalan).toBe(500);
  });

  it("borcu kapanan müşteriyi listeye almaz", () => {
    const isler = [{ musteriId: "m1", tahminiTutar: 1000, gercekTutar: null }];
    const odemeler = [{ musteriId: "m1", tutar: 1000 }];
    const sonuc = borclariHesapla(isler, odemeler);
    expect(sonuc).toHaveLength(0);
  });
});