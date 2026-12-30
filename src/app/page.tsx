import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { adminMi } from "@/lib/admin-utils";
import { LandingView } from "@/components/landing/landing-view";

export const metadata: Metadata = {
  title: "Takora — Oto Servis İş Emri, Borç Defteri ve Plaka Takip Sistemi",
  description:
    "Oto servisler ve atölyeler için kamera ile plaka/ruhsat okuma, iş emri, açık hesap borç defteri, personel yetki ayrımı ve 10 ay yıllık bakım hatırlatma sistemi.",
};

export default async function Home() {
  const session = await auth();
  let oturumHedefi: string | null = null;

  if (session?.user) {
    oturumHedefi = adminMi(session.user.email)
      ? "/admin"
      : session.user.isletmeId
      ? "/dashboard"
      : "/garaj";
  }

  return <LandingView oturumHedefi={oturumHedefi} />;
}
