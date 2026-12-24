"use client";

import { useState, useTransition } from "react";
import { Car, Wrench } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { googleKurulumTamamla } from "./actions";

export function KurulumForm({ kullaniciAd }: { kullaniciAd: string }) {
  const [secim, setSecim] = useState<"ATOLYE" | "ARAC_SAHIBI">("ATOLYE");
  const [isletmeAdi, setIsletmeAdi] = useState("");
  const [hata, setHata] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setHata(null);
    if (secim === "ATOLYE" && isletmeAdi.trim().length < 2) {
      setHata("İşletme / servis adı en az 2 karakter olmalıdır.");
      return;
    }

    const fd = new FormData();
    fd.set("hesapTipi", secim);
    fd.set("isletmeAdi", isletmeAdi);

    startTransition(async () => {
      const sonuc = await googleKurulumTamamla(fd);
      if (sonuc?.hata) {
        setHata(sonuc.hata);
      }
    });
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Hoş geldiniz{kullaniciAd ? `, ${kullaniciAd}` : ""}!</CardTitle>
        <CardDescription>
          Takora&apos;yı hangi amaçla kullanacağınızı seçin.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSecim("ATOLYE");
                setHata(null);
              }}
              className={`p-3.5 rounded-xl border text-left transition-colors flex flex-col gap-1.5 ${
                secim === "ATOLYE"
                  ? "border-zinc-900 dark:border-white bg-zinc-50 dark:bg-zinc-900"
                  : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/40"
              }`}
            >
              <Wrench className="h-5 w-5 text-zinc-700 dark:text-zinc-200" />
              <div className="font-semibold text-sm text-zinc-900 dark:text-white">
                Atölye / Servis Sahibiyim
              </div>
              <div className="text-xs text-zinc-500">
                İş, müşteri, araç ve borç takibi yapacağım
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSecim("ARAC_SAHIBI");
                setHata(null);
              }}
              className={`p-3.5 rounded-xl border text-left transition-colors flex flex-col gap-1.5 ${
                secim === "ARAC_SAHIBI"
                  ? "border-zinc-900 dark:border-white bg-zinc-50 dark:bg-zinc-900"
                  : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/40"
              }`}
            >
              <Car className="h-5 w-5 text-zinc-700 dark:text-zinc-200" />
              <div className="font-semibold text-sm text-zinc-900 dark:text-white">
                Araç Sahibi / Çalışan
              </div>
              <div className="text-xs text-zinc-500">
                Plakayla geçmiş sorgulayacağım veya ekibe katılacağım
              </div>
            </button>
          </div>

          {secim === "ATOLYE" && (
            <Input
              label="İşletme / Servis Adı"
              value={isletmeAdi}
              onChange={(e) => setIsletmeAdi(e.target.value)}
              placeholder="Örn: Yılmaz Oto Servis"
              autoFocus
              required
            />
          )}

          {hata && (
            <p className="text-xs text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
              {hata}
            </p>
          )}

          <Button type="submit" loading={isPending} className="w-full">
            {secim === "ATOLYE" ? "Atölyemi Oluştur ve Başla" : "Garajım'a Devam Et"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
