import { NextResponse } from "next/server";
import { aktifUyelik } from "@/lib/tenant";
import { bildirimleriGetir } from "@/lib/bildirim";

export async function GET() {
  try {
    const { isletmeId } = await aktifUyelik();
    const bildirimler = await bildirimleriGetir(isletmeId);

    return NextResponse.json({
      bildirimler: bildirimler.map((b) => ({
        id: b.id,
        tip: b.tip,
        baslik: b.baslik,
        mesaj: b.mesaj,
        link: b.link,
        okundu: b.okundu,
        createdAt: new Date(b.createdAt).toISOString(),
      })),
      okunmamis: bildirimler.filter((b) => !b.okundu).length,
    });
  } catch {
    return NextResponse.json({ hata: "Yetkisiz istek." }, { status: 401 });
  }
}
