import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Türk para formatı: 1500 → "₺1.500,00" */
export function formatPara(miktar: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(miktar);
}

/** Türk tarih formatı: Date → "20 Kasım 2026" */
export function formatTarih(tarih: Date | string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(tarih));
}

/** Türk tarih + saat: "20 Kasım 2026, 14:30" */
export function formatTarihSaat(tarih: Date | string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(tarih));
}

/** Not tarihi: bugünse "Bugün 14:30", değilse "20 Kas 14:30" */
export function formatNotTarih(tarih: Date | string): string {
  const dt = new Date(tarih);
  const simdi = new Date();
  const ayniGun =
    dt.getFullYear() === simdi.getFullYear() &&
    dt.getMonth() === simdi.getMonth() &&
    dt.getDate() === simdi.getDate();

  const saat = dt.toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (ayniGun) return `Bugün ${saat}`;
  const gunAy = dt.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
  });
  return `${gunAy} ${saat}`;
}

/** Türk telefon formatı: "5551234567" → "0555 123 45 67" */
export function formatTelefon(tel: string): string {
  const temiz = telefonAboneNo(tel);
  if (temiz.length !== 10) return tel;
  return `0${temiz.slice(0, 3)} ${temiz.slice(3, 6)} ${temiz.slice(6, 8)} ${temiz.slice(8)}`;
}

/** Türk telefon numarasından 10 haneli abone numarasını çıkarır */
export function telefonAboneNo(tel: string): string {
  const cleaned = tel.replace(/^[^\d+]+/, "");
  let digits: string;

  if (/^\+\s*90/.test(cleaned)) {
    digits = cleaned.replace(/^\+\s*90/, "").replace(/\D/g, "");
  } else if (cleaned.startsWith("0090")) {
    digits = cleaned.slice(4).replace(/\D/g, "");
  } else {
    digits = cleaned.replace(/\D/g, "");
    if (digits.startsWith("90") && digits.length > 10) {
      digits = digits.slice(2);
    }
  }

  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

/** 10 haneli abone numarasını okunaklı biçimler: "5551234567" → "555 123 45 67" */
export function formatAboneNo(digits: string): string {
  const d = digits.slice(0, 10);
  const p1 = d.slice(0, 3);
  const p2 = d.slice(3, 6);
  const p3 = d.slice(6, 8);
  const p4 = d.slice(8, 10);
  return [p1, p2, p3, p4].filter(Boolean).join(" ");
}

/** İki telefon numarasının aynı numaraya karşılık gelip gelmediğini kontrol eder */
export function telefonEsitMi(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  const na = telefonAboneNo(a);
  const nb = telefonAboneNo(b);
  return na.length > 0 && na === nb;
}

/** Plaka normalizasyonu: "34 abc 123" → "34ABC123" */
export function plakaNormalize(plaka?: string | null): string {
  if (!plaka) return "";
  return plaka
    .toUpperCase()
    .replace(/[\s\-_.]+/g, "")
    .replace(/[^A-Z0-9]/g, "");
}

/** Slug üretici */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
