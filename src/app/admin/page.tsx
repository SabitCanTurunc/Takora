import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { adminMi } from "@/lib/admin";
import { db } from "@/prisma/db";
import { kalanAbonelikGunu, premiumMu } from "@/lib/planlar";
import { formatTarih } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AppHeader } from "@/components/layout/app-header";
import { aktifUyelik } from "@/lib/tenant";
import { suresiDolanKullaniciSayisi } from "@/lib/hesap-temizle";
import { AdminIsletmeKarti } from "./admin-isletme-karti";
import { suresiDolanlariTemizleAction } from "./actions";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; plan?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/giris");
  }

  if (!adminMi(session.user.email)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950">
        <Card className="p-6 max-w-md text-center flex flex-col gap-3">
          <h1 className="text-lg font-bold">Yetkisiz Erişim</h1>
          <p className="text-sm text-zinc-500">
            Bu sayfaya yalnızca Süper Admin e-posta listesinde tanımlı kullanıcılar erişebilir.
          </p>
          <Link href="/dashboard">
            <Button size="sm">Panele Dön</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const sp = await searchParams;
  const arama = (sp.q || "").trim().toLowerCase();
  const planFiltre = (sp.plan || "").trim().toUpperCase();

  const [isletmeler, uyeler, kullanicilar, isler, atolyeCtx] = await Promise.all([
    db.orm.public.Isletme.all(),
    db.orm.public.IsletmeUye.all(),
    db.orm.public.User.all(),
    db.orm.public.Is.all(),
    aktifUyelik().catch(() => null),
  ]);

  const userMap = new Map(kullanicilar.map((u) => [u.id, u]));

  const uyeSayisiMap = new Map<string, number>();
  const sahipMap = new Map<string, { name: string | null; email: string }>();
  for (const u of uyeler) {
    if (u.aktif) {
      uyeSayisiMap.set(u.isletmeId, (uyeSayisiMap.get(u.isletmeId) || 0) + 1);
    }
    if (u.rol === "SAHIP" && !sahipMap.has(u.isletmeId)) {
      const user = userMap.get(u.userId);
      if (user) {
        sahipMap.set(u.isletmeId, { name: user.name, email: user.email });
      }
    }
  }

  const isSayisiMap = new Map<string, number>();
  for (const i of isler) {
    isSayisiMap.set(i.isletmeId, (isSayisiMap.get(i.isletmeId) || 0) + 1);
  }

  const siraliIsletmeler = [...isletmeler]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .filter((isl) => {
      const sahip = sahipMap.get(isl.id);
      if (arama) {
        const eslesme =
          isl.ad.toLowerCase().includes(arama) ||
          (sahip?.email || "").toLowerCase().includes(arama) ||
          (sahip?.name || "").toLowerCase().includes(arama);
        if (!eslesme) return false;
      }
      if (planFiltre === "PREMIUM") {
        return premiumMu(isl.plan, isl.planBitisTarihi);
      }
      if (planFiltre === "FREE") {
        return !premiumMu(isl.plan, isl.planBitisTarihi);
      }
      if (planFiltre === "DEMO") {
        return premiumMu(isl.plan, isl.planBitisTarihi) && isl.planTipiDetay === "DEMO";
      }
      return true;
    });

  const premiumSayisi = isletmeler.filter((i) =>
    premiumMu(i.plan, i.planBitisTarihi)
  ).length;
  const demoSayisi = isletmeler.filter(
    (i) => premiumMu(i.plan, i.planBitisTarihi) && i.planTipiDetay === "DEMO"
  ).length;
  const suresiDolanSilinecek = suresiDolanKullaniciSayisi(kullanicilar);
  const adminUyelik = uyeler.find(
    (u) => u.userId === session.user.id && u.aktif
  );
  const adminAtolyeVar = Boolean(atolyeCtx || adminUyelik);
  const adminRol = atolyeCtx?.uyelik.rol ?? adminUyelik?.rol ?? null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <AppHeader
        kullaniciAd={session.user.name || session.user.email || ""}
        isAdmin={true}
        atolyeVar={adminAtolyeVar}
        rol={adminRol}
        sidebarVar={false}
      />

      <main className="max-w-6xl mx-auto px-4 py-6 flex flex-col gap-6">
        {suresiDolanSilinecek > 0 && (
          <Card className="p-3.5 border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 flex items-center justify-between gap-3">
            <span className="text-xs text-red-700 dark:text-red-300">
              30 günlük saklama süresi dolmuş <strong>{suresiDolanSilinecek}</strong> hesap kalıcı silinmeyi bekliyor.
            </span>
            <form action={suresiDolanlariTemizleAction}>
              <Button size="sm" variant="destructive" type="submit">
                Süresi Dolanları Temizle
              </Button>
            </form>
          </Card>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="p-4">
            <div className="text-xs text-zinc-500">Toplam Atölye</div>
            <div className="text-2xl font-bold mt-1">{isletmeler.length}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-zinc-500">Aktif Premium</div>
            <div className="text-2xl font-bold mt-1 text-emerald-600">{premiumSayisi}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-zinc-500">Aktif Demo (14 Gün)</div>
            <div className="text-2xl font-bold mt-1 text-amber-600">{demoSayisi}</div>
          </Card>
          <Card className="p-4">
            <div className="text-xs text-zinc-500">Toplam Kullanıcı</div>
            <div className="text-2xl font-bold mt-1">{kullanicilar.length}</div>
          </Card>
        </div>

        <Card className="p-4">
          <form method="GET" className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              name="q"
              defaultValue={sp.q || ""}
              placeholder="Atölye adı veya sahip e-posta ara..."
              className="flex-1 min-w-[200px] h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 text-sm"
            />
            <select
              name="plan"
              defaultValue={sp.plan || ""}
              className="h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 text-sm"
            >
              <option value="">Tüm Planlar</option>
              <option value="PREMIUM">Premium</option>
              <option value="DEMO">Demo (14 Gün)</option>
              <option value="FREE">Free</option>
            </select>
            <Button type="submit" size="sm">
              Filtrele
            </Button>
          </form>
        </Card>

        <div className="flex flex-col gap-3">
          {siraliIsletmeler.map((isl) => {
            const sahip = sahipMap.get(isl.id);
            const aktifPremium = premiumMu(isl.plan, isl.planBitisTarihi);
            const kalanGun = kalanAbonelikGunu(isl.planBitisTarihi);
            const mevcutPaket = aktifPremium
              ? isl.planTipiDetay === "DEMO"
                ? "DEMO"
                : isl.planTipiDetay === "YILLIK"
                  ? "YILLIK"
                  : "AYLIK"
              : "FREE";
            const etiket = aktifPremium
              ? mevcutPaket === "DEMO"
                ? "14 Günlük Demo"
                : mevcutPaket === "YILLIK"
                  ? "Yıllık Premium"
                  : "Aylık Premium"
              : "Free";

            return (
              <AdminIsletmeKarti
                key={isl.id}
                isletme={{
                  id: isl.id,
                  ad: isl.ad,
                  aktifPremium,
                  mevcutPaket,
                  etiket,
                  kalanGun,
                  planBitisStr: isl.planBitisTarihi
                    ? formatTarih(isl.planBitisTarihi)
                    : null,
                  sahipBilgi: sahip
                    ? `${sahip.name || ""} (${sahip.email})`
                    : "—",
                  uyeSayisi: uyeSayisiMap.get(isl.id) || 0,
                  isSayisi: isSayisiMap.get(isl.id) || 0,
                  kayitTarihiStr: formatTarih(isl.createdAt),
                }}
              />
            );
          })}
        </div>
      </main>
    </div>
  );
}
