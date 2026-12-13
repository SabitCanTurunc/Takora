import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import {
  DESTEK_COOKIE_ADI,
  adminEmailListesi,
  adminMi,
  destekTokenImzala,
  destekTokenDogrula,
} from "./admin-utils";

export {
  DESTEK_COOKIE_ADI,
  adminEmailListesi,
  adminMi,
  destekTokenImzala,
  destekTokenDogrula,
};

export async function destekIsletmeIdGetir(): Promise<string | null> {
  try {
    const store = await cookies();
    const raw = store.get(DESTEK_COOKIE_ADI)?.value;
    return destekTokenDogrula(raw);
  } catch {
    return null;
  }
}

export async function superAdminKontrol() {
  const session = await auth();
  if (!session?.user?.id || !adminMi(session.user.email)) {
    throw new Error("Bu işlem için Süper Admin yetkisi gereklidir.");
  }
  return session;
}
