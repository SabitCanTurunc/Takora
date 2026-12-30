"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Clock,
  CheckCircle,
  PackageCheck,
  Plus,
  UserPlus,
  Car,
  CalendarClock,
  BellRing,
  MessageCircle,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { IsDetay } from "@/components/dialogs/is-detay-dialog";
import type { AsamaTipi } from "@/types/isler";
import type { HatirlatmaItem } from "@/lib/hatirlatma";
import { hatirlatmaTamamla } from "@/app/(app)/isler/actions";

const YeniIsDialog = dynamic(() =>
  import("@/components/dialogs/yeni-is-dialog").then((m) => ({ default: m.YeniIsDialog }))
);
const YeniMusteriDialog = dynamic(() =>
  import("@/components/dialogs/yeni-musteri-dialog").then((m) => ({ default: m.YeniMusteriDialog }))
);
const YeniAracDialog = dynamic(() =>
  import("@/components/dialogs/yeni-arac-dialog").then((m) => ({ default: m.YeniAracDialog }))
);
const YeniRandevuDialog = dynamic(() =>
  import("@/components/dialogs/yeni-randevu-dialog").then((m) => ({ default: m.YeniRandevuDialog }))
);
const IsDetayDialog = dynamic(
  () => import("@/components/dialogs/is-detay-dialog").then((m) => ({ default: m.IsDetayDialog })),
  { ssr: false }
);

const asamaBadge: Record<
  AsamaTipi,
  { label: string; variant: "default" | "warning" | "info" | "success" | "outline" }
> = {
  BEKLIYOR: { label: "Bekliyor", variant: "default" },
  DEVAM_EDIYOR: { label: "Devam Ediyor", variant: "info" },
  TAMAMLANDI: { label: "Tamamlandı", variant: "success" },
  TESLIM_EDILDI: { label: "Teslim Edildi", variant: "outline" },
  IPTAL: { label: "İptal", variant: "warning" },
};

interface Props {
  kullaniciAdi: string;
  isler: IsDetay[];
  hatirlatmalar?: HatirlatmaItem[];
  rol?: string;
}

export function DashboardView({
  kullaniciAdi,
  isler,
  hatirlatmalar = [],
  rol = "CALISAN",
}: Props) {
  const router = useRouter();
  const [seciliId, setSeciliId] = useState<string | null>(null);
  const [hatirlatmaPending, startHatirlatmaTransition] = useTransition();

  const bugun = new Intl.DateTimeFormat("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const ozet = {
    bekleyen: isler.filter((i) => i.asama === "BEKLIYOR").length,
    devamEden: isler.filter((i) => i.asama === "DEVAM_EDIYOR").length,
    tamamlanan: isler.filter((i) => i.asama === "TAMAMLANDI").length,
    teslimHazir: isler.filter((i) => i.asama === "TESLIM_EDILDI").length,
  };

  const bugunIso = new Date().toLocaleDateString("en-CA", {
    timeZone: "Europe/Istanbul",
  });

  const gosterilecekIsler = isler.filter(
    (i) =>
      (i.asama !== "TESLIM_EDILDI" && i.asama !== "IPTAL") ||
      i.tarih === bugunIso
  );

  const seciliIs = isler.find((i) => i.id === seciliId) || null;

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div>
        <p className="text-sm text-zinc-500 capitalize">{bugun}</p>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-white">
          Merhaba, {kullaniciAdi} 👋
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <OzetKart baslik="Bekleyen" sayi={ozet.bekleyen} icon={ClipboardList} renk="bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300" />
        <OzetKart baslik="Devam Eden" sayi={ozet.devamEden} icon={Clock} renk="bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
        <OzetKart baslik="Tamamlanan" sayi={ozet.tamamlanan} icon={CheckCircle} renk="bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400" />
        <OzetKart baslik="Teslime Hazır" sayi={ozet.teslimHazir} icon={PackageCheck} renk="bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" />
      </div>

      <div>
        <h2 className="text-sm font-medium text-zinc-500 mb-3">Hızlı İşlemler</h2>
        <div className="flex flex-wrap gap-2.5">
          <YeniIsDialog rol={rol} trigger={<Button variant="default" size="sm"><Plus className="h-4 w-4" />Yeni İş Aç</Button>} />
          <YeniMusteriDialog trigger={<Button variant="outline" size="sm"><UserPlus className="h-4 w-4" />Müşteri Ekle</Button>} />
          <YeniAracDialog trigger={<Button variant="outline" size="sm"><Car className="h-4 w-4" />Araç Ekle</Button>} />
          <YeniRandevuDialog trigger={<Button variant="outline" size="sm"><CalendarClock className="h-4 w-4" />Randevu Oluştur</Button>} />
        </div>
      </div>

      {hatirlatmalar.length > 0 && (
        <Card className="border-amber-200 dark:border-amber-900/60">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BellRing className="h-4 w-4 text-amber-500" />
                <CardTitle>
                  Yaklaşan Bakım &amp; Muayene Hatırlatmaları ({hatirlatmalar.length})
                </CardTitle>
              </div>
              <span className="text-xs text-zinc-500">Tek tıkla WhatsApp&apos;tan gönder</span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {hatirlatmalar.map((h) => (
                <li
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={h.tip === "MUAYENE" ? "warning" : "info"}>
                        {h.tip === "ZIYARET"
                          ? "Yıllık Bakım (10+ Ay)"
                          : h.tip === "BAKIM"
                          ? "Yıllık Bakım"
                          : "Muayene"}
                      </Badge>
                      {h.plaka && (
                        <span className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded font-medium">
                          {h.plaka}
                        </span>
                      )}
                      <span className="text-sm font-medium text-zinc-900 dark:text-white truncate">
                        {h.musteriAd}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">
                      {h.tip === "ZIYARET" ? (
                        <>
                          Son ziyaret: <strong>{h.tarihLabel}</strong> ·{" "}
                          {Math.max(10, Math.floor((h.gecenGun ?? 300) / 30))} aydır
                          servis kaydı yok
                        </>
                      ) : (
                        <>
                          Tarih: <strong>{h.tarihLabel}</strong> ·{" "}
                          {h.kalanGun < 0
                            ? `${Math.abs(h.kalanGun)} gün gecikti`
                            : h.kalanGun === 0
                            ? "Bugün"
                            : `${h.kalanGun} gün kaldı`}
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {h.whatsappUrl && (
                      <a
                        href={h.whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => {
                          startHatirlatmaTransition(async () => {
                            await hatirlatmaTamamla(h.tip, h.kayitId);
                            router.refresh();
                          });
                        }}
                      >
                        <Button size="sm" variant="default" disabled={hatirlatmaPending}>
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp&apos;tan Gönder
                        </Button>
                      </a>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      title="Hatırlatmayı kapat"
                      disabled={hatirlatmaPending}
                      onClick={() => {
                        startHatirlatmaTransition(async () => {
                          await hatirlatmaTamamla(h.tip, h.kayitId);
                          router.refresh();
                        });
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Bugünkü & Devam Eden İşler ({gosterilecekIsler.length})</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/isler">Tümünü gör</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {gosterilecekIsler.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ClipboardList className="h-10 w-10 text-zinc-300 mb-3" />
              <p className="text-sm font-medium text-zinc-600">Bugün veya devam eden iş kaydı yok</p>
              <p className="text-xs text-zinc-400 mt-1">
                İlk iş kaydını oluşturmak için &quot;Yeni İş Aç&quot; butonunu kullanın.
              </p>
              <div className="mt-4">
                <YeniIsDialog rol={rol} trigger={<Button size="sm"><Plus className="h-4 w-4" />Yeni İş Oluştur</Button>} />
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {gosterilecekIsler.map((is) => {
                const badge = asamaBadge[is.asama];
                return (
                  <li key={is.id}>
                    <button
                      type="button"
                      onClick={() => setSeciliId(is.id)}
                      className="w-full text-left flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-900 dark:text-white truncate">
                          {is.baslik}
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-zinc-500 min-w-0">
                          {is.plaka && (
                            <span className="font-mono bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-700 dark:text-zinc-300 font-medium shrink-0">
                              {is.plaka}
                            </span>
                          )}
                          <span className="truncate">{is.musteriAd}</span>
                          {is.markaModel && (
                            <span className="hidden sm:inline text-zinc-400 truncate">
                              · {is.markaModel}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="hidden sm:inline text-xs text-zinc-400">
                          {is.saat}
                        </span>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <IsDetayDialog
        isKaydi={seciliIs}
        rol={rol}
        open={Boolean(seciliIs)}
        onOpenChange={(acik) => {
          if (!acik) setSeciliId(null);
        }}
      />
    </div>
  );
}

function OzetKart({
  baslik,
  sayi,
  icon: Icon,
  renk,
}: {
  baslik: string;
  sayi: number;
  icon: React.ElementType;
  renk: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className={`inline-flex p-2 rounded-lg ${renk} mb-3`}>
          <Icon className="h-4 w-4" />
        </div>
        <p className="text-2xl font-bold text-zinc-900 dark:text-white">{sayi}</p>
        <p className="text-xs text-zinc-500 mt-0.5">{baslik}</p>
      </CardContent>
    </Card>
  );
}