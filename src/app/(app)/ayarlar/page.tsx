import Link from "next/link";
import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import { isletmeGuncelle, uyeRolGuncelle, uyeCikar } from "./actions";
import { Settings, Users, Building2, ShieldCheck } from "lucide-react";
import { SEKTORLER, sektorBul } from "@/lib/sektorler";
import { premiumMu } from "@/lib/planlar";
import { formatTarih } from "@/lib/utils";
import {
  ROL_BILGILERI,
  finansVeYonetimYetkisi,
  rolEtiketi,
  sahipMi,
  gecerliRolMu,
} from "@/lib/roller";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TelefonInput } from "@/components/ui/telefon-input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProfilBilgileriKart } from "@/components/profil-bilgileri-kart";
import { HesapSilKart } from "@/components/hesap-sil-kart";
import { UyeEkleForm } from "./uye-ekle-form";

export default async function AyarlarPage() {
  let isletmeId: string | null = null;
  let rol = "CALISAN";
  let aktifUyeId: string | null = null;
  let destekModu = false;
  let aktifUserId: string | null = null;
  let sessionUser: { name?: string | null; email?: string | null } | null = null;
  try {
    const ctx = await aktifUyelik();
    isletmeId = ctx.isletmeId;
    rol = ctx.uyelik.rol;
    aktifUyeId = ctx.uyelik.id;
    destekModu = ctx.destekModu;
    aktifUserId = ctx.session.user?.id || null;
    sessionUser = ctx.session.user || null;
  } catch {
    isletmeId = null;
  }

  if (!isletmeId) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-xl font-semibold mb-4">Ayarlar</h1>
        <p className="text-sm text-zinc-500">Aktif işletme bulunamadı.</p>
      </div>
    );
  }

  const yonetimYetkisi = finansVeYonetimYetkisi(rol);
  const isSahip = sahipMi(rol);

  const [isletme, uyeler, aktifUser] = await Promise.all([
    db.orm.public.Isletme.where({ id: isletmeId }).first(),
    yonetimYetkisi
      ? db.orm.public.IsletmeUye.where({ isletmeId, aktif: true }).all()
      : Promise.resolve([]),
    aktifUserId
      ? db.orm.public.User.where({ id: aktifUserId }).first()
      : Promise.resolve(null),
  ]);

  const userIds = uyeler.map((u) => u.userId);
  const users =
    userIds.length > 0
      ? await db.orm.public.User.where((u) => u.id.in(userIds)).all()
      : [];
  const userMap = new Map(users.map((u) => [u.id, u]));

  const aktifRolBilgi = gecerliRolMu(rol)
    ? ROL_BILGILERI[rol]
    : ROL_BILGILERI.CALISAN;

  return (
    <div className="max-w-3xl flex flex-col gap-6">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">
            {yonetimYetkisi ? "Ayarlar & Ekip Yönetimi" : "Profilim & Çalışma Bilgileri"}
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {yonetimYetkisi
              ? "İşletme bilgileri, abonelik durumu ve personel yetkileri"
              : "Kişisel iletişim bilgileriniz ve görev tanımınız"}
          </p>
        </div>
        <Badge variant={isSahip ? "warning" : yonetimYetkisi ? "info" : "default"}>
          {aktifRolBilgi.etiket}
        </Badge>
      </div>

      {/* Çalışanlar (Operatör / Usta) için önce Kişisel Profil + Salt-Okunur İşletme Kartı */}
      {!yonetimYetkisi && !destekModu && (
        <div id="profil">
          <ProfilBilgileriKart
            mod="atolye"
            initialData={{
              name: aktifUser?.name || sessionUser?.name || "",
              email: aktifUser?.email || sessionUser?.email || "",
              telefon: aktifUser?.telefon || "",
              sehir: aktifUser?.sehir || "",
              adres: aktifUser?.adres || "",
            }}
          />
        </div>
      )}

      {/* İşletme Profili */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="h-5 w-5 text-zinc-500" />
          <h2 className="font-semibold text-zinc-900 dark:text-white">
            {yonetimYetkisi ? "İşletme Profili" : "Bağlı Olduğunuz İşletme"}
          </h2>
        </div>

        {yonetimYetkisi ? (
          <form
            action={isletmeGuncelle as unknown as (formData: FormData) => void}
            className="flex flex-col gap-3"
          >
            <Input
              label="İşletme Adı"
              name="ad"
              defaultValue={isletme?.ad || ""}
              required
            />
            <TelefonInput
              label="Telefon"
              name="telefon"
              defaultValue={isletme?.telefon || ""}
            />
            <Input
              label="Adres"
              name="adres"
              defaultValue={isletme?.adres || ""}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Sektör
              </label>
              <select
                name="sektor"
                defaultValue={isletme?.sektor || "oto-servis"}
                className="flex h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              >
                {SEKTORLER.map((s) => (
                  <option key={s.kod} value={s.kod}>
                    {s.ad}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm">
                Kaydet
              </Button>
            </div>
          </form>
        ) : (
          <div className="text-sm text-zinc-600 dark:text-zinc-400 flex flex-col gap-1.5">
            <p>
              <strong>İşletme:</strong> {isletme?.ad}
            </p>
            <p>
              <strong>Sektör:</strong> {sektorBul(isletme?.sektor || "oto-servis").ad}
            </p>
            <p>
              <strong>Telefon:</strong> {isletme?.telefon || "-"}
            </p>
            <p>
              <strong>Adres:</strong> {isletme?.adres || "-"}
            </p>
            <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-start gap-2 text-xs text-zinc-500">
              <ShieldCheck className="h-4 w-4 text-zinc-400 shrink-0 mt-0.5" />
              <span>
                <strong>Göreviniz ({aktifRolBilgi.etiket}):</strong> {aktifRolBilgi.aciklama}
              </span>
            </div>
          </div>
        )}
      </Card>

      {/* Plan ve Modüller — Yalnızca İşletme Sahibi ve Muhasebe */}
      {yonetimYetkisi && (
        <Card className="p-5">
          <h2 className="font-semibold text-zinc-900 dark:text-white mb-2">
            Plan ve Modüller
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Plan:{" "}
            <strong>
              {premiumMu(isletme?.plan, isletme?.planBitisTarihi)
                ? isletme?.planTipiDetay === "DEMO"
                  ? "Premium (14 Günlük Demo)"
                  : isletme?.planTipiDetay === "YILLIK"
                  ? "Premium (Yıllık)"
                  : isletme?.planTipiDetay === "AYLIK"
                  ? "Premium (Aylık)"
                  : "Premium"
                : "Lite (Ücretsiz)"}
            </strong>
          </p>
          {isletme?.planBitisTarihi && (
            <p className="text-xs text-zinc-500 mt-1">
              Abonelik:{" "}
              {isletme.planBaslangicTarihi
                ? `${formatTarih(isletme.planBaslangicTarihi)} – `
                : ""}
              <strong>{formatTarih(isletme.planBitisTarihi)}</strong>
            </p>
          )}
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Sektör:{" "}
            <strong>{sektorBul(isletme?.sektor || "oto-servis").ad}</strong>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sektorBul(isletme?.sektor || "oto-servis").moduller.map((m) => (
              <span
                key={m}
                className="text-xs px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
              >
                {m}
              </span>
            ))}
          </div>
          {!premiumMu(isletme?.plan, isletme?.planBitisTarihi) && (
            <p className="text-xs text-zinc-400 mt-3">
              Premium ile sınırsız iş, ekip üyesi, AI OCR, fatura arşivi, işletme markalı takip sayfası ve borç defteri CSV dışa aktarımı açılır.
            </p>
          )}
          <div className="mt-3">
            <Link href="/planlar">
              <Button type="button" size="sm" variant="outline">
                Planları Karşılaştır
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Ekip & Çalışan Yönetimi — Yalnızca İşletme Sahibi ve Muhasebe */}
      {yonetimYetkisi && (
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-zinc-500" />
              <h2 className="font-semibold text-zinc-900 dark:text-white">
                Ekip &amp; Personel Yönetimi
              </h2>
            </div>
            <span className="text-xs text-zinc-500">{uyeler.length} aktif üye</span>
          </div>
          <p className="text-xs text-zinc-500 mb-4">
            <strong>Muhasebe &amp; Ön Büro:</strong> Borç defteri, tahsilat, fatura ve personel yönetimi ·{" "}
            <strong>Servis Kabul / Operatör:</strong> Araç kabul, iş ve randevu takibi ·{" "}
            <strong>Usta / Teknisyen:</strong> Aşama, teknik not ve fotoğraf güncelleme.
          </p>

          <div className="flex flex-col gap-2 mb-4">
            {uyeler.map((u) => {
              const user = userMap.get(u.userId);
              const hedefSahip = u.rol === "SAHIP";
              const kendiKaydi = u.id === aktifUyeId;
              const duzenleyebilir =
                isSahip || (!hedefSahip && !kendiKaydi);
              const cikarabilir =
                !kendiKaydi && (isSahip || !hedefSahip);

              return (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium text-zinc-900 dark:text-white truncate">
                      {user?.name || user?.email || u.userId}
                    </span>
                    <span className="text-xs text-zinc-500 truncate">
                      {user?.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {duzenleyebilir ? (
                      <form
                        action={
                          uyeRolGuncelle as unknown as (
                            formData: FormData
                          ) => void
                        }
                        className="flex items-center gap-2"
                      >
                        <input type="hidden" name="uyeId" value={u.id} />
                        <select
                          name="rol"
                          defaultValue={u.rol}
                          className="text-xs border border-zinc-200 dark:border-zinc-700 rounded px-2 py-1.5 bg-white dark:bg-zinc-900"
                        >
                          {isSahip && (
                            <option value="SAHIP">
                              {ROL_BILGILERI.SAHIP.etiket}
                            </option>
                          )}
                          <option value="YONETICI">
                            {ROL_BILGILERI.YONETICI.etiket}
                          </option>
                          <option value="OPERATOR">
                            {ROL_BILGILERI.OPERATOR.etiket}
                          </option>
                          <option value="CALISAN">
                            {ROL_BILGILERI.CALISAN.etiket}
                          </option>
                        </select>
                        <Button type="submit" size="sm" variant="outline">
                          Güncelle
                        </Button>
                      </form>
                    ) : (
                      <span className="text-xs px-2.5 py-1 rounded bg-zinc-100 dark:bg-zinc-800 font-medium text-zinc-700 dark:text-zinc-300">
                        {rolEtiketi(u.rol)}
                      </span>
                    )}
                    {cikarabilir && (
                      <form
                        action={
                          uyeCikar as unknown as (formData: FormData) => void
                        }
                      >
                        <input type="hidden" name="uyeId" value={u.id} />
                        <Button
                          type="submit"
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-700"
                        >
                          Çıkar
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <UyeEkleForm isSahip={isSahip} />
        </Card>
      )}

      {yonetimYetkisi && !destekModu && (
        <div id="profil">
          <ProfilBilgileriKart
            mod="atolye"
            initialData={{
              name: aktifUser?.name || sessionUser?.name || "",
              email: aktifUser?.email || sessionUser?.email || "",
              telefon: aktifUser?.telefon || "",
              sehir: aktifUser?.sehir || "",
              adres: aktifUser?.adres || "",
            }}
          />
        </div>
      )}

      <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <Settings className="h-3.5 w-3.5" />
          Yetki Grubu: {aktifRolBilgi.etiket}
        </div>
      </div>

      {/* YALNIZCA İşletme Sahibi kendi hesabını kapatabilir; personel/çalışan hesap kapatamaz */}
      {isSahip && !destekModu && (
        <HesapSilKart sifreVarMi={Boolean(aktifUser?.passwordHash)} />
      )}
    </div>
  );
}
