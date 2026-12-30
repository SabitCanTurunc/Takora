import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import { adminMi } from "@/lib/admin";
import { destekModundanCik } from "@/app/admin/actions";
import { Sidebar } from "@/components/layout/sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { Button } from "@/components/ui/button";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session) {
    redirect("/giris");
  }

  if (session.user?.kurulumTamamlandi === false) {
    redirect("/kurulum");
  }

  const isAdmin = adminMi(session.user.email);

  let destekModu = false;
  let destekIsletmeAd: string | null = null;
  let isletmeAd: string | null = null;
  let rol = "CALISAN";
  try {
    const uyelik = await aktifUyelik();
    destekModu = uyelik.destekModu;
    destekIsletmeAd = uyelik.destekIsletmeAd;
    rol = uyelik.uyelik.rol;
    if (destekIsletmeAd) {
      isletmeAd = destekIsletmeAd;
    } else {
      const isletme = await db.orm.public.Isletme.where({
        id: uyelik.isletmeId,
      }).first();
      isletmeAd = isletme?.ad ?? null;
    }
  } catch {
    if (isAdmin) {
      redirect("/admin");
    }
    redirect("/garaj");
  }

  const kullaniciAd = session.user.name || session.user.email || "";

  return (
    <div className="flex h-full">
      <Suspense fallback={<aside className="hidden lg:flex w-56 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 h-full" />}>
        <Sidebar rol={rol} />
      </Suspense>
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {destekModu && (
          <div className="bg-amber-500 text-zinc-950 px-4 py-1.5 text-xs font-medium flex items-center justify-between gap-2 shrink-0">
            <span>
              Destek Modu: <strong>{destekIsletmeAd}</strong> (Süper Admin müdahale görünümü)
            </span>
            <form action={destekModundanCik}>
              <Button type="submit" size="sm" variant="secondary" className="h-6 px-2 text-xs">
                Admin Paneline Dön
              </Button>
            </form>
          </div>
        )}
        <Suspense fallback={<header className="h-14 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shrink-0" />}>
          <AppHeader
            kullaniciAd={kullaniciAd}
            atolyeVar={true}
            isAdmin={isAdmin}
            rol={rol}
            isletmeAd={isletmeAd}
            sidebarVar={true}
            destekModu={destekModu}
          />
        </Suspense>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
