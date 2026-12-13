import crypto from "node:crypto";

export const DESTEK_COOKIE_ADI = "takora_destek_isletme_id";

function getSecret(): string {
  return process.env.AUTH_SECRET || "takora-fallback-secret";
}

export function adminEmailListesi(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function adminMi(email?: string | null): boolean {
  if (!email) return false;
  const liste = adminEmailListesi();
  return liste.includes(email.trim().toLowerCase());
}

export function destekIletisimLinki(konu = "Takora Destek"): string | null {
  const wp = (process.env.NEXT_PUBLIC_DESTEK_WHATSAPP || "").replace(/\D/g, "");
  if (wp) {
    return `https://wa.me/${wp}?text=${encodeURIComponent(konu)}`;
  }
  const email =
    (process.env.NEXT_PUBLIC_DESTEK_EMAIL || "").trim() ||
    adminEmailListesi()[0] ||
    "";
  if (email) {
    return `mailto:${email}?subject=${encodeURIComponent(konu)}`;
  }
  return null;
}

export function destekTokenImzala(isletmeId: string): string {
  const hmac = crypto
    .createHmac("sha256", getSecret())
    .update(isletmeId)
    .digest("hex");
  return `${isletmeId}.${hmac}`;
}

export function destekTokenDogrula(token?: string | null): string | null {
  if (!token) return null;
  const nokta = token.lastIndexOf(".");
  if (nokta <= 0) return null;
  const isletmeId = token.slice(0, nokta);
  const imza = token.slice(nokta + 1);
  if (!isletmeId || !imza) return null;

  const beklenen = crypto
    .createHmac("sha256", getSecret())
    .update(isletmeId)
    .digest("hex");

  const a = Buffer.from(imza);
  const b = Buffer.from(beklenen);
  if (a.length !== b.length) return null;
  return crypto.timingSafeEqual(a, b) ? isletmeId : null;
}
