import { describe, it, expect } from "vitest";
import {
  otpKodUret,
  otpTokenHashle,
  otomatikGirisTokenImzala,
  otomatikGirisTokenDogrula,
} from "./otp-utils";

describe("otp-utils", () => {
  it("6 haneli sayısal OTP üretir", () => {
    for (let i = 0; i < 10; i++) {
      const kod = otpKodUret();
      expect(kod).toMatch(/^\d{6}$/);
    }
  });

  it("aynı amaç, e-posta ve kod için deterministik hash üretir, farklı amaçta değişir", () => {
    const h1 = otpTokenHashle("VERIFY", "Test@Mail.com ", "123456");
    const h2 = otpTokenHashle("VERIFY", "test@mail.com", "123456");
    const h3 = otpTokenHashle("RESET", "test@mail.com", "123456");
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
  });

  it("otomatik giriş tokenını imzalar, doğrular ve süresi geçince reddeder", () => {
    const now = 1_700_000_000_000;
    const token = otomatikGirisTokenImzala("usr_123", now);
    expect(otomatikGirisTokenDogrula(token, now + 30_000)).toBe("usr_123");
    expect(otomatikGirisTokenDogrula(token, now + 100_000)).toBeNull();
    expect(otomatikGirisTokenDogrula(token + "a", now)).toBeNull();
  });
});
