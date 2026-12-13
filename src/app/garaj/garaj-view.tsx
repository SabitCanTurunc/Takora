"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Search, Car, Wrench, Calendar, Gauge } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatTarih } from "@/lib/utils";
import { plakaSorgula, type GarajIsGecmisiItem } from "./actions";

export interface KullaniciAracItem {
  id: string;
  plaka: string;
  plakaNormalize: string;
  marka: string | null;
  model: string | null;
  yil: number | null;
  km: number | null;
  isSayisi: number;
}

export function GarajView({
  kullaniciAraclari = [],
  telefonVar = false,
  profilLink = "/profil",
}: {
  kullaniciAraclari?: KullaniciAracItem[];
  telefonVar?: boolean;
  profilLink?: string;
}) {
  const [plaka, setPlaka] = useState("");
  const [isPending, startTransition] = useTransition();
  const [hata, setHata] = useState<string | null>(null);
  const [sorgulananPlaka, setSorgulananPlaka] = useState<string | null>(null);
  const [aracOzeti, setAracOzeti] = useState<{
    plaka: string;
    marka: string | null;
    model: string | null;
    yil: number | null;
    sonKm: number | null;
  } | null>(null);
  const [kayitlar, setKayitlar] = useState<GarajIsGecmisiItem[] | null>(null);

  function sorgula(hedefPlaka: string) {
    setHata(null);
    setPlaka(hedefPlaka.toUpperCase());
    startTransition(async () => {
      const sonuc = await plakaSorgula(hedefPlaka);
      if (sonuc.hata) {
        setHata(sonuc.hata);
        return;
      }
      setSorgulananPlaka(sonuc.plaka || null);
      setAracOzeti(sonuc.aracOzeti || null);
      setKayitlar(sonuc.kayitlar || []);
    });
  }

  function handleSorgula(e: React.FormEvent) {
    e.preventDefault();
    sorgula(plaka);
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Car className="h-4 w-4 text-zinc-500" />
            <h2 className="font-semibold text-zinc-900 dark:text-white text-sm">
              Araçlarım ({kullaniciAraclari.length})
            </h2>
          </div>
        </div>

        {kullaniciAraclari.length === 0 ? (
          <p className="text-xs text-zinc-500">
            {telefonVar ? (
              "E-posta veya telefon numaranızla eşleşen kayıtlı araç bulunamadı. Aşağıdan plaka ile manuel sorgulama yapabilirsiniz."
            ) : (
              <>
                Atölyelerde kayıtlı araçlarınızın burada otomatik görünmesi için{" "}
                <Link
                  href={profilLink}
                  className="font-medium text-zinc-900 dark:text-white underline underline-offset-2"
                >
                  Profil
                </Link>{" "}
                sayfasından telefon numaranızı ekleyin.
              </>
            )}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {kullaniciAraclari.map((arac) => {
              const secili =
                sorgulananPlaka &&
                arac.plakaNormalize &&
                sorgulananPlaka === arac.plakaNormalize;
              return (
                <button
                  key={arac.id}
                  type="button"
                  disabled={isPending || !arac.plakaNormalize}
                  onClick={() => sorgula(arac.plaka)}
                  className={`text-left p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                    secili
                      ? "border-zinc-900 dark:border-white bg-zinc-50 dark:bg-zinc-900"
                      : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm tracking-wider text-zinc-900 dark:text-white">
                      {arac.plaka}
                    </div>
                    <div className="text-xs text-zinc-500 truncate mt-0.5">
                      {[arac.marka, arac.model, arac.yil]
                        .filter(Boolean)
                        .join(" ") || "Araç bilgisi"}
                    </div>
                  </div>
                  <Badge variant="outline" className="shrink-0">
                    {arac.isSayisi} İşlem
                  </Badge>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      <Card className="p-5">
        <h1 className="text-xl font-bold text-zinc-900 dark:text-white">
          Araç Servis Geçmişi Sorgulama
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Plaka girerek aracın Takora üyesi atölyelerdeki bakım ve onarım geçmişini görüntüleyin.
        </p>

        <form onSubmit={handleSorgula} className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1">
            <Input
              placeholder="Örn: 34 ABC 123"
              value={plaka}
              onChange={(e) => setPlaka(e.target.value.toUpperCase())}
              className="uppercase tracking-wider font-semibold"
              required
            />
          </div>
          <Button type="submit" loading={isPending} className="sm:w-40">
            <Search className="h-4 w-4" />
            Geçmişi Sorgula
          </Button>
        </form>

        {hata && (
          <p className="mt-3 text-sm text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
            {hata}
          </p>
        )}
      </Card>

      {sorgulananPlaka && (
        <div className="flex flex-col gap-4">
          <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                <Car className="h-5 w-5 text-zinc-600 dark:text-zinc-300" />
              </div>
              <div>
                <div className="font-bold text-zinc-900 dark:text-white tracking-wider">
                  {aracOzeti?.plaka || sorgulananPlaka}
                </div>
                <div className="text-xs text-zinc-500">
                  {[aracOzeti?.marka, aracOzeti?.model, aracOzeti?.yil]
                    .filter(Boolean)
                    .join(" ") || "Araç bilgisi"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs text-zinc-500">
              {aracOzeti?.sonKm != null && (
                <span className="flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300">
                  <Gauge className="h-3.5 w-3.5" />
                  Son Km: {aracOzeti.sonKm.toLocaleString("tr-TR")} km
                </span>
              )}
              <Badge variant="outline">{kayitlar?.length ?? 0} Servis Kaydı</Badge>
            </div>
          </Card>

          {kayitlar && kayitlar.length === 0 ? (
            <Card className="p-8 text-center text-sm text-zinc-500">
              <strong>{sorgulananPlaka}</strong> plakasına ait kayıtlı bir servis işlemi bulunamadı.
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {kayitlar?.map((k) => (
                <Card key={k.id} className="p-4 flex flex-col gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-zinc-900 dark:text-white">
                        {k.baslik}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Wrench className="h-3.5 w-3.5" />
                          {k.isletmeAd}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatTarih(k.createdAt)}
                        </span>
                        {k.km != null && (
                          <span className="flex items-center gap-1">
                            <Gauge className="h-3.5 w-3.5" />
                            {k.km.toLocaleString("tr-TR")} km
                          </span>
                        )}
                      </div>
                    </div>
                    <Badge variant={k.asama === "TESLIM_EDILDI" ? "success" : "info"}>
                      {k.asamaEtiketi}
                    </Badge>
                  </div>

                  {k.aciklama && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-800/40 rounded-lg p-2.5">
                      {k.aciklama}
                    </p>
                  )}

                  {k.fotolar.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1">
                      {k.fotolar.map((f) => (
                        <div
                          key={f.id}
                          className="aspect-square overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={`/api/fotograf?key=${encodeURIComponent(f.key)}`}
                            alt="Servis fotoğrafı"
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
