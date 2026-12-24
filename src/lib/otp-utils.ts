import crypto from "node:crypto";

export type OtpAmac = "VERIFY" | "RESET";

function getSecret(): string {
  return process.env.AUTH_SECRET || "takora-otp-fallback-secret";
}

export function otpKodUret(): string {
  const n = crypto.randomInt(100000, 1000000);
  return String(n);
}

export function otpIdentifier(amac: OtpAmac, email: string): string {
  return `${amac}:${email.trim().toLowerCase()}`;
}

export function otpTokenHashle(amac: OtpAmac, email: string, kod: string): string {
  const temizEmail = email.trim().toLowerCase();
  const temizKod = kod.trim();
  const hmac = crypto
    .createHmac("sha256", getSecret())
    .update(`${amac}:${temizEmail}:${temizKod}`)
    .digest("hex");
  return `${amac}:${hmac}`;
}

/**
 * Doğrulama veya şifre sıfırlama tamamlandığında kullanıcıyı şifresini tekrar yazmadan
 * tek seferlik (90 saniye geçerli) imzalı token ile NextAuth üzerinden içeri alır.
 */
export function otomatikGirisTokenImzala(userId: string, nowMs = Date.now()): string {
  const exp = nowMs + 90_000;
  const payload = `${userId}.${exp}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(`AUTOLOGIN:${payload}`)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function otomatikGirisTokenDogrula(
  token?: string | null,
  nowMs = Date.now()
): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!userId || !Number.isFinite(exp) || exp < nowMs) return null;

  const beklenen = crypto
    .createHmac("sha256", getSecret())
    .update(`AUTOLOGIN:${userId}.${expStr}`)
    .digest("hex");

  const a = Buffer.from(sig);
  const b = Buffer.from(beklenen);
  if (a.length !== b.length) return null;
  return crypto.timingSafeEqual(a, b) ? userId : null;
}
