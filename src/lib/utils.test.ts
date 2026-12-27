import { describe, it, expect } from "vitest";
import {
  slugify,
  formatPara,
  formatNotTarih,
  telefonAboneNo,
  formatAboneNo,
  formatTelefon,
  telefonEsitMi,
  plakaNormalize,
} from "./utils";

describe("utils", () => {
  it("slugify türkçe karakterleri dönüştürür", () => {
    expect(slugify("Yılmaz Oto Servis")).toBe("yilmaz-oto-servis");
  });

  it("formatPara try formatı döner", () => {
    expect(formatPara(1500)).toContain("1.500");
  });

  it("formatNotTarih bugünkü tarihi Bugün olarak formatlar", () => {
    const simdi = new Date();
    expect(formatNotTarih(simdi)).toMatch(/^Bugün \d{2}:\d{2}$/);
  });

  it("formatNotTarih geçmiş tarihi gün ve ay ile formatlar", () => {
    const gecmis = new Date("2025-01-15T10:30:00");
    const sonuc = formatNotTarih(gecmis);
    expect(sonuc).not.toContain("Bugün");
    expect(sonuc).toContain("10:30");
  });

  it("telefonAboneNo baştaki 0, 0090 veya +90 ekini temizler", () => {
    expect(telefonAboneNo("0532 123 45 67")).toBe("5321234567");
    expect(telefonAboneNo("+90 532 123 45 67")).toBe("5321234567");
    expect(telefonAboneNo("0090 532 123 45 67")).toBe("5321234567");
    expect(telefonAboneNo("905321234567")).toBe("5321234567");
    expect(telefonAboneNo("5321234567")).toBe("5321234567");
  });

  it("telefonAboneNo kısmi +90 numaralarını silerken başa 90 eklemez", () => {
    // 10 haneden tek tek silinirken her adımda +90 öneki doğru ayrıştırılmalı
    const tam = "1231232323";
    for (let len = tam.length; len >= 1; len--) {
      const kismi = tam.slice(0, len);
      const formatted = `+90 ${formatAboneNo(kismi)}`;
      expect(telefonAboneNo(formatted)).toBe(kismi);
    }
    expect(telefonAboneNo("+90")).toBe("");
    expect(telefonAboneNo("+90 ")).toBe("");
  });

  it("formatAboneNo numarayı boşluklarla biçimler", () => {
    expect(formatAboneNo("5321234567")).toBe("532 123 45 67");
    expect(formatAboneNo("53212")).toBe("532 12");
  });

  it("formatTelefon 0 ve +90 ile yazılan numaraları okunaklı biçimler", () => {
    expect(formatTelefon("05327778899")).toBe("0532 777 88 99");
    expect(formatTelefon("+90 532 777 88 99")).toBe("0532 777 88 99");
    expect(formatTelefon("5327778899")).toBe("0532 777 88 99");
    expect(formatTelefon("123")).toBe("123");
  });

  it("telefonEsitMi farklı formatlardaki aynı numaraları eşleştirir", () => {
    expect(telefonEsitMi("+90 532 123 45 67", "0532 123 45 67")).toBe(true);
    expect(telefonEsitMi("5321234567", "+905321234567")).toBe(true);
    expect(telefonEsitMi("5321234567", "5331234567")).toBe(false);
  });

  it("plakaNormalize boşluk ve tireleri temizleyip büyük harfe çevirir", () => {
    expect(plakaNormalize("34 abc 123")).toBe("34ABC123");
    expect(plakaNormalize("06-tk-999")).toBe("06TK999");
    expect(plakaNormalize(null)).toBe("");
  });
});