import { db } from "@/prisma/db";
import {
  otpIdentifier,
  otpKodUret,
  otpTokenHashle,
  type OtpAmac,
} from "./otp-utils";
import {
  dogrulamaKoduEpostasiGonder,
  sifreSifirlamaEpostasiGonder,
} from "./email";

const OTP_SURE_MS = 15 * 60 * 1000; // 15 dakika
const TEKRAR_GONDERIM_BEKLEME_MS = 45 * 1000; // 45 saniye

export async function otpOlusturVeGonder(
  amac: OtpAmac,
  emailRaw: string
): Promise<{ ok: boolean; hata?: string; devFallback?: boolean }> {
  const email = emailRaw.trim().toLowerCase();
  const identifier = otpIdentifier(amac, email);
  const simdi = Date.now();

  const mevcutlar = await db.orm.public.VerificationToken.where({
    identifier,
  }).all();

  // Son 45 saniye içinde üretilmiş aktif bir kod varsa spam engelle
  for (const m of mevcutlar) {
    const bitisMs = new Date(m.expires).getTime();
    const olusturulmaTahmini = bitisMs - OTP_SURE_MS;
    if (simdi - olusturulmaTahmini < TEKRAR_GONDERIM_BEKLEME_MS && bitisMs > simdi) {
      const kalanSn = Math.ceil(
        (TEKRAR_GONDERIM_BEKLEME_MS - (simdi - olusturulmaTahmini)) / 1000
      );
      return {
        ok: false,
        hata: `Yeni kod istemek için lütfen ${kalanSn} saniye bekleyin.`,
      };
    }
  }

  // Eski kodları temizle
  if (mevcutlar.length > 0) {
    await db.orm.public.VerificationToken.where({ identifier }).delete();
  }

  const kod = otpKodUret();
  const tokenHash = otpTokenHashle(amac, email, kod);
  const expires = new Date(simdi + OTP_SURE_MS);

  await db.orm.public.VerificationToken.create({
    identifier,
    token: tokenHash,
    expires,
  });

  const gonderim =
    amac === "VERIFY"
      ? await dogrulamaKoduEpostasiGonder(email, kod)
      : await sifreSifirlamaEpostasiGonder(email, kod);

  if (!gonderim.ok) {
    await db.orm.public.VerificationToken.where({ identifier }).delete();
    return { ok: false, hata: gonderim.hata || "Kod gönderilemedi." };
  }

  return { ok: true, devFallback: gonderim.devFallback };
}

export async function otpDogrulaVeTuket(
  amac: OtpAmac,
  emailRaw: string,
  kodRaw: string
): Promise<{ ok: boolean; hata?: string }> {
  const email = emailRaw.trim().toLowerCase();
  const kod = kodRaw.replace(/\D/g, "");
  if (kod.length !== 6) {
    return { ok: false, hata: "Lütfen 6 haneli doğrulama kodunu eksiksiz girin." };
  }

  const identifier = otpIdentifier(amac, email);
  const beklenenHash = otpTokenHashle(amac, email, kod);

  const kayit = await db.orm.public.VerificationToken.where({
    identifier,
    token: beklenenHash,
  }).first();

  if (!kayit) {
    return { ok: false, hata: "Girdiğiniz kod hatalı veya geçersiz." };
  }

  if (new Date(kayit.expires).getTime() < Date.now()) {
    await db.orm.public.VerificationToken.where({ identifier }).delete();
    return { ok: false, hata: "Doğrulama kodunun süresi dolmuş. Lütfen yeni kod isteyin." };
  }

  await db.orm.public.VerificationToken.where({ identifier }).delete();
  return { ok: true };
}
