import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Check, X, Crown, Sparkles, ArrowRight } from "lucide-react";
import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import { finansVeYonetimYetkisi } from "@/lib/roller";
import {
  PLAN_OZELLIKLERI,
  planBilgisi,
  premiumMu,
  kalanAbonelikGunu,
} from "@/lib/planlar";
import { formatTarih } from "@/lib/utils";
import { destekIletisimLinki } from "@/lib/admin-utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Planlar" };

type KarsilastirmaSatiri = {
  ozellik: string;
  free: string | boolean;
  premium: string | boolean;
};

const KARSILASTIRMA: KarsilastirmaSatiri[] = [
  { ozellik: "Aylık iş kaydı", free: "En fazla 50 iş / ay", premium: "Sınırsız" },
  { ozellik: "Kullanıcı / ekip üyesi", free: "1 kullanıcı (Sahip)", premium: "Sınırsız ekip üyesi" },
  { ozellik: "Plaka & Ruhsat OCR (AI)", free: "Günde 3 tarama", premium: "Sınırsız tarama" },
  { ozellik: "İş başına fotoğraf yükleme", free: "En fazla 2 fotoğraf", premium: "Sınırsız fotoğraf" },
  { ozellik: "Fatura arşivi yükleme", free: false, premium: true },
  { ozellik: "Müşteri takip linki (/takip)", free: "Standart Takora başlığı", premium: "İşletme adı, adres & telefonla arama" },
  { ozellik: "Bakım & muayene hatırlatma (Tek tık WhatsApp)", free: true, premium: true },
  { ozellik: "Borç defteri dışa aktarım (CSV)", free: false, premium: true },
];

function DegerHucre({ deger }: { deger: string | boolean }) {
  if (typeof deger === "boolean") {
    return deger ? (
      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
        <Check className="h-4 w-4" /> Var
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-zinc-400">
        <X className="h-4 w-4" /> Yok
      </span>
    );
  }
  return <span>{deger}</span>;
}

export default async function PlanlarPage() {
  const ctx = await aktifUyelik().catch(() => null);
  const isletmeId = ctx?.isletmeId ?? null;
  const rol = ctx?.uyelik.rol ?? "CALISAN";

  if (!finansVeYonetimYetkisi(rol)) {
    redirect("/dashboard");
  }

  if (!isletmeId) {
    return (
      <div className="max-w-4xl">
        <h1 className="text-xl font-semibold">Planlar</h1>
        <p className="text-sm text-zinc-500 mt-2">Aktif işletme bulunamadı.</p>
      </div>
    );
  }

  const [isletme, uyeler, isler, ocrKullanimlar] = await Promise.all([
    db.orm.public.Isletme.where({ id: isletmeId }).first(),
    db.orm.public.IsletmeUye.where({ isletmeId, aktif: true }).all(),
    db.orm.public.Is.where({ isletmeId }).all(),
    db.orm.public.OcrKullanim.where({ isletmeId }).all(),
  ]);

  const mevcutPlan = planBilgisi(isletme?.plan, isletme?.planBitisTarihi);
  const isPremium = premiumMu(isletme?.plan, isletme?.planBitisTarihi);
  const kalanGun = kalanAbonelikGunu(isletme?.planBitisTarihi);
  const suresiDolmus =
    isletme?.plan === "PREMIUM" && !isPremium && isletme?.planBitisTarihi;
  const planDetayEtiket = isPremium
    ? isletme?.planTipiDetay === "DEMO"
      ? "14 Günlük Demo"
      : isletme?.planTipiDetay === "YILLIK"
      ? "Yıllık Premium"
      : isletme?.planTipiDetay === "AYLIK"
      ? "Aylık Premium"
      : "Premium"
    : "Lite";
  const demoTalepLink =
    destekIletisimLinki(`14 Günlük Demo Talebi - ${isletme?.ad || ""}`) ||
    `mailto:destek@takora.app?subject=${encodeURIComponent(
      `14 Günlük Demo Talebi - ${isletme?.ad || ""}`
    )}`;
  const premiumTalepLink =
    destekIletisimLinki(`Premium Plan Talebi - ${isletme?.ad || ""}`) ||
    `mailto:destek@takora.app?subject=${encodeURIComponent(
      `Premium Plan Talebi - ${isletme?.ad || ""}`
    )}`;

  const ayBasi = new Date();
  ayBasi.setDate(1);
  ayBasi.setHours(0, 0, 0, 0);
  const buAyIs = isler.filter((i) => new Date(i.createdAt) >= ayBasi).length;

  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);
  const bugunOcr = ocrKullanimlar.filter((k) => new Date(k.tarih) >= bugun).length;

  const freePlan = PLAN_OZELLIKLERI.FREE;
  const premiumPlan = PLAN_OZELLIKLERI.PREMIUM;

  return (
    <div className="max-w-5xl flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">
              Abonelik Planları
            </h1>
            <Badge variant={isPremium ? "success" : "default"}>
              Mevcut: {planDetayEtiket}
            </Badge>
          </div>
          <p className="text-sm text-zinc-500 mt-0.5">
            {isletme?.ad} için plan limitleri ve Lite / Premium farkları
          </p>
          {(isletme?.planBaslangicTarihi || isletme?.planBitisTarihi) && (
            <p className="text-xs text-zinc-500 mt-1">
              {isletme?.planBaslangicTarihi && (
                <>Başlangıç: <strong>{formatTarih(isletme.planBaslangicTarihi)}</strong></>
              )}
              {isletme?.planBaslangicTarihi && isletme?.planBitisTarihi && " · "}
              {isletme?.planBitisTarihi && (
                <>
                  Bitiş: <strong>{formatTarih(isletme.planBitisTarihi)}</strong>
                  {suresiDolmus ? (
                    <span className="text-red-600 font-medium"> (Süresi doldu)</span>
                  ) : kalanGun !== null ? (
                    <span className="text-emerald-600 dark:text-emerald-400"> ({kalanGun} gün kaldı)</span>
                  ) : null}
                </>
              )}
            </p>
          )}
        </div>
        <Link href="/ayarlar">
          <Button variant="outline" size="sm">
            Ayarlara Dön
          </Button>
        </Link>
      </div>

      {/* Anlık Kullanım Özeti */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs text-zinc-500">Bu Ayki İş Kaydı</p>
          <p className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">
            {buAyIs}
            <span className="text-sm font-normal text-zinc-400">
              {" "}
              / {mevcutPlan.aylikIsLimiti ?? "Sınırsız"}
            </span>
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-zinc-500">Aktif Ekip Üyesi</p>
          <p className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">
            {uyeler.length}
            <span className="text-sm font-normal text-zinc-400">
              {" "}
              / {mevcutPlan.uyeLimiti ?? "Sınırsız"}
            </span>
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-zinc-500">Bugünkü AI OCR Taraması</p>
          <p className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">
            {bugunOcr}
            <span className="text-sm font-normal text-zinc-400">
              {" "}
              / {mevcutPlan.gunlukOcrLimiti ?? "Sınırsız"}
            </span>
          </p>
        </Card>
      </div>

      {/* Paket Kartları */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className={`p-6 flex flex-col justify-between ${!isPremium ? "ring-2 ring-zinc-900 dark:ring-white" : ""}`}>
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                Lite
              </h2>
              {!isPremium && <Badge variant="default">Mevcut Planınız</Badge>}
            </div>
            <p className="text-sm text-zinc-500 mt-1">{freePlan.aciklama}</p>
            <p className="text-2xl font-bold mt-4 text-zinc-900 dark:text-white">
              {freePlan.fiyatEtiketi}
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                Aylık en fazla 50 iş kaydı
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                1 kullanıcı (İşletme sahibi)
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                Günde 3 adet Plaka &amp; Ruhsat OCR
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                İş başına en fazla 2 fotoğraf
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                Tek tık WhatsApp paylaşımı ve bakım/muayene hatırlatmaları
              </li>
            </ul>
          </div>
          <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
            Küçük atölyeler için temel iş takibi
          </div>
        </Card>

        <Card className={`p-6 flex flex-col justify-between relative overflow-hidden ${isPremium ? "ring-2 ring-amber-500" : "border-amber-300 dark:border-amber-700"}`}>
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                  {premiumPlan.ad}
                </h2>
              </div>
              {isPremium ? (
                <Badge variant="success">Aktif Planınız</Badge>
              ) : (
                <Badge variant="warning">Önerilen</Badge>
              )}
            </div>
            <p className="text-sm text-zinc-500 mt-1">{premiumPlan.aciklama}</p>
            <p className="text-2xl font-bold mt-4 text-zinc-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Sınırsız Erişim
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-amber-500 shrink-0" />
                <strong>Sınırsız</strong> aylık iş kaydı ve ekip üyesi
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-amber-500 shrink-0" />
                <strong>Sınırsız</strong> Plaka & Ruhsat OCR taraması
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-amber-500 shrink-0" />
                <strong>Sınırsız</strong> fotoğraf + <strong>Fatura arşivi</strong>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-amber-500 shrink-0" />
                İşletme adı, adres ve telefonlu müşteri takip sayfası
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-amber-500 shrink-0" />
                Borç defteri CSV dışa aktarım
              </li>
            </ul>
          </div>
          <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            {isPremium ? (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                {isletme?.planTipiDetay === "DEMO"
                  ? "14 günlük ücretsiz Demo paketiniz aktif — tüm Premium özellikleri deneyebilirsiniz."
                  : "Tüm Premium özellikler işletmeniz için aktif."}
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                <a href={premiumTalepLink} target="_blank" rel="noreferrer">
                  <Button className="w-full" size="sm">
                    Premium&apos;a Geçiş Talebi Gönder
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
                <a href={demoTalepLink} target="_blank" rel="noreferrer">
                  <Button className="w-full" size="sm" variant="outline">
                    14 Günlük Ücretsiz Demo İste
                  </Button>
                </a>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Detaylı Karşılaştırma Tablosu */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="font-semibold text-zinc-900 dark:text-white">
            Özellik Karşılaştırması
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-left">
                <th className="px-5 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Özellik
                </th>
                <th className="px-5 py-3 font-medium text-zinc-600 dark:text-zinc-400">
                  Lite
                </th>
                <th className="px-5 py-3 font-medium text-amber-600 dark:text-amber-400">
                  Premium
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {KARSILASTIRMA.map((satir) => (
                <tr key={satir.ozellik}>
                  <td className="px-5 py-3 font-medium text-zinc-900 dark:text-white">
                    {satir.ozellik}
                  </td>
                  <td className="px-5 py-3 text-zinc-600 dark:text-zinc-400">
                    <DegerHucre deger={satir.free} />
                  </td>
                  <td className="px-5 py-3 text-zinc-900 dark:text-zinc-100">
                    <DegerHucre deger={satir.premium} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
