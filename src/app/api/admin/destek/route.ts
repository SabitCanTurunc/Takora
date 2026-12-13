import { NextRequest, NextResponse } from "next/server";
import { db } from "@/prisma/db";
import {
  DESTEK_COOKIE_ADI,
  destekTokenImzala,
  superAdminKontrol,
} from "@/lib/admin";
import { logYaz } from "@/lib/audit";

export async function POST(request: NextRequest) {
  let session;
  try {
    session = await superAdminKontrol();
  } catch {
    return NextResponse.redirect(new URL("/giris", request.url), 303);
  }

  const formData = await request.formData();
  const isletmeId = String(formData.get("isletmeId") || "").trim();
  if (!isletmeId) {
    return NextResponse.redirect(new URL("/admin", request.url), 303);
  }

  const isletme = await db.orm.public.Isletme.where({ id: isletmeId }).first();
  if (!isletme) {
    return NextResponse.redirect(new URL("/admin", request.url), 303);
  }

  await logYaz({
    isletmeId,
    userId: session.user.id ?? null,
    impersonatorId: session.user.id ?? null,
    eylem: "DESTEK_MODU_BASLADI",
    hedefTip: "ISLETME",
    hedefId: isletmeId,
    detay: { isletmeAd: isletme.ad },
  });

  const response = NextResponse.redirect(new URL("/dashboard", request.url), 303);
  response.cookies.set(DESTEK_COOKIE_ADI, destekTokenImzala(isletmeId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 4,
  });

  return response;
}
