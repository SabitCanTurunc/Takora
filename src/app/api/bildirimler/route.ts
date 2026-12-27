import { NextResponse } from "next/server";
import { aktifUyelik } from "@/lib/tenant";
import { finansVeYonetimYetkisi } from "@/lib/roller";
import { bildirimleriGetir } from "@/lib/bildirim";

function finansBildirimiMi(b: { link?: string | null; baslik: string }) {
  if (b.link === "/borc-defteri") return true;
  const baslik = b.baslik.toLowerCase();
  return (
    baslik.includes("ödeme") ||
    baslik.includes("tahsilat") ||
    baslik.includes("borç") ||
    baslik.includes("borcu")
  );
}

export async function GET() {
  try {
    const { isletmeId, uyelik } = await aktifUyelik();
    const tumBildirimler = await bildirimleriGetir(isletmeId);
    const finansAcik = finansVeYonetimYetkisi(uyelik.rol);
    const bildirimler = finansAcik
      ? tumBildirimler
      : tumBildirimler.filter((b) => !finansBildirimiMi(b));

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
