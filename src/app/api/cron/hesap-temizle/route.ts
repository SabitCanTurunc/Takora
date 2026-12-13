import { NextRequest, NextResponse } from "next/server";
import { suresiDolanHesaplariTemizle } from "@/lib/hesap-temizle";
import { superAdminKontrol } from "@/lib/admin";

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    const sonuc = await suresiDolanHesaplariTemizle();
    return NextResponse.json(sonuc);
  }

  try {
    await superAdminKontrol();
  } catch {
    return NextResponse.json({ hata: "Yetkisiz" }, { status: 401 });
  }

  const sonuc = await suresiDolanHesaplariTemizle();
  return NextResponse.json(sonuc);
}
