import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/prisma/db";
import { adminMi } from "@/lib/admin";
import { aktifUyelik } from "@/lib/tenant";
import { AppHeader } from "@/components/layout/app-header";
import { ProfilBilgileriKart } from "@/components/profil-bilgileri-kart";
import { HesapSilKart } from "@/components/hesap-sil-kart";

export default async function ProfilPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/giris");
  }
  if (session.user.kurulumTamamlandi === false) {
    redirect("/kurulum");
  }

  const [atolyeCtx, uyelik, user, isAdmin] = await Promise.all([
    aktifUyelik().catch(() => null),
    db.orm.public.IsletmeUye.where({ userId: session.user.id, aktif: true }).first(),
    db.orm.public.User.where({ id: session.user.id }).first(),
    Promise.resolve(adminMi(session.user.email)),
  ]);

  if (uyelik && !isAdmin) {
    redirect("/ayarlar#profil");
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <AppHeader
        kullaniciAd={user?.name || session.user.name || session.user.email || ""}
        isAdmin={isAdmin}
        atolyeVar={Boolean(atolyeCtx || uyelik)}
        rol={atolyeCtx?.uyelik.rol ?? uyelik?.rol ?? null}
        sidebarVar={false}
      />

      <main className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-6">
        <ProfilBilgileriKart
          initialData={{
            name: user?.name || session.user.name || "",
            email: user?.email || session.user.email || "",
            telefon: user?.telefon || "",
            sehir: user?.sehir || "",
            adres: user?.adres || "",
          }}
        />

        <div className="px-1">
          <HesapSilKart sifreVarMi={Boolean(user?.passwordHash)} />
        </div>
      </main>
    </div>
  );
}
