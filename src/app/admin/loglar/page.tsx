import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { adminMi } from "@/lib/admin";
import { db } from "@/prisma/db";
import { formatTarihSaat } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppHeader } from "@/components/layout/app-header";
import { ServisSecici } from "./servis-secici";

const SAYFA_BOYUTU = 25;

const EYLEM_SECENEKLERI = [
  "KULLANICI_KAYIT",
  "EPOSTA_DOGRULANDI",
  "SIFRE_SIFIRLANDI",
  "GOOGLE_KURULUM_TAMAMLANDI",
  "GIRIS_BASARILI",
  "DESTEK_MODU_BASLADI",
  "DESTEK_MODU_BITTI",
  "PLAN_GUNCELLENDI",
  "UYE_EKLENDI",
  "UYE_ROL_GUNCELLENDI",
  "UYE_CIKARILDI",
  "IS_OLUSTURULDU",
  "IS_ASAMA_GUNCELLENDI",
  "IS_SILINDI",
  "ODEME_EKLENDI",
  "ODEME_SILINDI",
  "PLAKA_SORGULANDI",
  "HESAP_SILME_TALEBI",
  "HESAP_KALICI_SILINDI",
  "PROFIL_GUNCELLENDI",
];

function sayfaLinkOlustur(
  params: {
    kapsam?: string;
    isletmeId?: string;
    servisAdi?: string;
    eylem?: string;
  },
  sayfa: number
) {
  const qs = new URLSearchParams();
  if (params.kapsam) qs.set("kapsam", params.kapsam);
  if (params.isletmeId) qs.set("isletmeId", params.isletmeId);
  if (params.servisAdi) qs.set("servisAdi", params.servisAdi);
  if (params.eylem) qs.set("eylem", params.eylem);
  qs.set("sayfa", String(sayfa));
  return `/admin/loglar?${qs.toString()}`;
}

export default async function AdminLoglarPage({
  searchParams,
}: {
  searchParams: Promise<{
    kapsam?: string;
    eylem?: string;
    isletmeId?: string;
    servisAdi?: string;
    sayfa?: string;
  }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");
  if (!adminMi(session.user.email)) redirect("/dashboard");

  const sp = await searchParams;
  const kapsam = (sp.kapsam || "").trim();
  const eylemFiltre = (sp.eylem || "").trim();
  const isletmeFiltre = (sp.isletmeId || "").trim();
  const servisAdi = (sp.servisAdi || "").trim();

  const sorgulandi = Boolean(
    kapsam || isletmeFiltre || servisAdi || eylemFiltre
  );

  const [isletmeler, adminUyelik] = await Promise.all([
    db.orm.public.Isletme.all(),
    db.orm.public.IsletmeUye.where({ userId: session.user.id, aktif: true }).first(),
  ]);
  const siraliIsletmeler = [...isletmeler].sort((a, b) =>
    a.ad.localeCompare(b.ad, "tr")
  );
  const isletmeMap = new Map(isletmeler.map((i) => [i.id, i.ad]));

  let loglar: Awaited<ReturnType<typeof db.orm.public.AuditLog.all>> = [];
  let toplamKayit = 0;
  let toplamSayfa = 1;
  let mevcutSayfa = Math.max(1, Number(sp.sayfa) || 1);
  const userMap = new Map<string, string>();

  if (sorgulandi) {
    let hamLoglar: Awaited<ReturnType<typeof db.orm.public.AuditLog.all>> = [];

    if (isletmeFiltre) {
      hamLoglar = await db.orm.public.AuditLog.where({
        isletmeId: isletmeFiltre,
        ...(eylemFiltre ? { eylem: eylemFiltre } : {}),
      }).all();
    } else if (servisAdi) {
      const aranan = servisAdi.toLowerCase();
      const eslesenIds = isletmeler
        .filter((i) => i.ad.toLowerCase().includes(aranan))
        .map((i) => i.id);

      if (eslesenIds.length > 0) {
        hamLoglar = await db.orm.public.AuditLog.where((l) =>
          l.isletmeId.in(eslesenIds)
        ).all();
        if (eylemFiltre) {
          hamLoglar = hamLoglar.filter((l) => l.eylem === eylemFiltre);
        }
      }
    } else if (eylemFiltre) {
      hamLoglar = await db.orm.public.AuditLog.where({
        eylem: eylemFiltre,
      }).all();
    } else {
      hamLoglar = await db.orm.public.AuditLog.all();
    }

    const sirali = [...hamLoglar].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    toplamKayit = sirali.length;
    toplamSayfa = Math.max(1, Math.ceil(toplamKayit / SAYFA_BOYUTU));
    mevcutSayfa = Math.min(mevcutSayfa, toplamSayfa);

    const baslangic = (mevcutSayfa - 1) * SAYFA_BOYUTU;
    loglar = sirali.slice(baslangic, baslangic + SAYFA_BOYUTU);

    const userIds = Array.from(
      new Set(
        loglar
          .flatMap((l) => [l.userId, l.impersonatorId])
          .filter((id): id is string => Boolean(id))
      )
    );
    if (userIds.length > 0) {
      const users = await db.orm.public.User.where((u) => u.id.in(userIds)).all();
      for (const u of users) {
        userMap.set(u.id, u.email);
      }
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <AppHeader
        kullaniciAd={session.user.name || session.user.email || ""}
        isAdmin={true}
        atolyeVar={Boolean(adminUyelik)}
        rol={adminUyelik?.rol ?? null}
        sidebarVar={false}
      />

      <main className="max-w-6xl mx-auto px-4 py-6 flex flex-col gap-4">
        <Card className="p-4">
          <form method="GET" className="flex flex-wrap items-end gap-2.5">
            <input type="hidden" name="kapsam" value="filtre" />
            <ServisSecici
              servisler={siraliIsletmeler.map((i) => ({ id: i.id, ad: i.ad }))}
              initialIsletmeId={isletmeFiltre}
              initialServisAdi={servisAdi}
            />

            <div className="flex flex-col gap-1 min-w-[180px]">
              <label className="text-xs font-medium text-zinc-500">
                Eylem Türü
              </label>
              <select
                name="eylem"
                defaultValue={eylemFiltre}
                className="h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 text-sm"
              >
                <option value="">Tüm Eylemler</option>
                {EYLEM_SECENEKLERI.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Button type="submit" size="sm" className="h-9">
                Logları Getir
              </Button>
              <Link href="/admin/loglar?kapsam=hepsi&sayfa=1">
                <Button type="button" size="sm" variant="outline" className="h-9">
                  Tüm Loglar
                </Button>
              </Link>
            </div>
          </form>
        </Card>

        {!sorgulandi ? (
          <Card className="p-8 text-center flex flex-col items-center gap-2">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Sistemi yavaşlatmamak için loglar başlangıçta otomatik yüklenmez.
            </p>
            <p className="text-xs text-zinc-500">
              Yukarıdan belirli bir servis seçin, servis adı yazın veya{" "}
              <strong>Tüm Loglar</strong> butonuna tıklayın.
            </p>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
              <span>
                Toplam <strong>{toplamKayit}</strong> kayıt bulundu (Sayfa{" "}
                {mevcutSayfa} / {toplamSayfa})
              </span>
              {sorgulandi && (
                <Link
                  href="/admin/loglar"
                  className="underline hover:text-zinc-900 dark:hover:text-white"
                >
                  Filtreyi Temizle
                </Link>
              )}
            </div>

            <Card className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500">
                  <tr>
                    <th className="p-3 font-medium">Tarih</th>
                    <th className="p-3 font-medium">Eylem</th>
                    <th className="p-3 font-medium">İşletme</th>
                    <th className="p-3 font-medium">Kullanıcı</th>
                    <th className="p-3 font-medium">Detay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {loglar.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-zinc-500">
                        Seçilen kriterlere uygun log kaydı bulunamadı.
                      </td>
                    </tr>
                  ) : (
                    loglar.map((l) => (
                      <tr key={l.id}>
                        <td className="p-3 whitespace-nowrap text-zinc-500">
                          {formatTarihSaat(l.createdAt)}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <Badge variant="outline">{l.eylem}</Badge>
                          {l.impersonatorId && (
                            <Badge variant="warning" className="ml-1">
                              Destek
                            </Badge>
                          )}
                        </td>
                        <td className="p-3">
                          {l.isletmeId
                            ? isletmeMap.get(l.isletmeId) || l.isletmeId
                            : "—"}
                        </td>
                        <td className="p-3">
                          {l.userId ? userMap.get(l.userId) || l.userId : "—"}
                        </td>
                        <td
                          className="p-3 max-w-md truncate text-zinc-500"
                          title={l.detay || ""}
                        >
                          {l.detay || "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </Card>

            {toplamSayfa > 1 && (
              <div className="flex items-center justify-between gap-2">
                <div>
                  {mevcutSayfa > 1 && (
                    <Link
                      href={sayfaLinkOlustur(
                        {
                          kapsam: kapsam || "filtre",
                          isletmeId: isletmeFiltre,
                          servisAdi,
                          eylem: eylemFiltre,
                        },
                        mevcutSayfa - 1
                      )}
                    >
                      <Button size="sm" variant="outline">
                        Önceki Sayfa
                      </Button>
                    </Link>
                  )}
                </div>
                <span className="text-xs text-zinc-500">
                  Sayfa {mevcutSayfa} / {toplamSayfa}
                </span>
                <div>
                  {mevcutSayfa < toplamSayfa && (
                    <Link
                      href={sayfaLinkOlustur(
                        {
                          kapsam: kapsam || "filtre",
                          isletmeId: isletmeFiltre,
                          servisAdi,
                          eylem: eylemFiltre,
                        },
                        mevcutSayfa + 1
                      )}
                    >
                      <Button size="sm" variant="outline">
                        Sonraki Sayfa
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
