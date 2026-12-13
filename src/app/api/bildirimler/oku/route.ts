import { NextResponse } from "next/server";
import { aktifUyelik } from "@/lib/tenant";
import {
  bildirimOku,
  bildirimleriGetir,
  tumBildirimleriOku,
} from "@/lib/bildirim";

export async function POST(request: Request) {
  try {
    const { isletmeId } = await aktifUyelik();
    const govde = (await request.json().catch(() => ({}))) as { id?: string };

    if (govde.id) {
      const bulundu = await bildirimOku(govde.id, isletmeId);
      if (!bulundu) {
        return NextResponse.json(
          { hata: "Bildirim bulunamadı." },
          { status: 404 }
        );
      }
    } else {
      await tumBildirimleriOku(isletmeId);
    }

    const bildirimler = await bildirimleriGetir(isletmeId);

    return NextResponse.json({
      ok: true,
      okunmamis: bildirimler.filter((b) => !b.okundu).length,
    });
  } catch {
    return NextResponse.json({ hata: "Yetkisiz istek." }, { status: 401 });
  }
}
