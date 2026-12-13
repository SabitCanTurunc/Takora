"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { User, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { TelefonInput } from "@/components/ui/telefon-input";
import { Button } from "@/components/ui/button";
import { profilGuncelle } from "@/app/actions/hesap";

interface Props {
  initialData: {
    name: string;
    email: string;
    telefon: string;
    sehir: string;
    adres: string;
  };
  mod?: "bireysel" | "atolye";
}

export function ProfilBilgileriKart({ initialData, mod = "bireysel" }: Props) {
  const router = useRouter();
  const eksik = !initialData.telefon;
  const [hata, setHata] = useState<string | null>(null);
  const [kaydedildi, setKaydedildi] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setHata(null);
    setKaydedildi(false);
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const sonuc = await profilGuncelle(fd);
      if (sonuc && "hata" in sonuc && sonuc.hata) {
        setHata(sonuc.hata);
        return;
      }
      setKaydedildi(true);
      router.refresh();
    });
  }

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-zinc-500" />
          <h1 className="font-semibold text-zinc-900 dark:text-white">
            {mod === "atolye" ? "Kişisel Hesap Bilgilerim" : "Profil Bilgilerim"}
          </h1>
          {eksik ? (
            <Badge variant="warning">Telefon Eksik</Badge>
          ) : (
            <Badge variant="success">Tamamlandı</Badge>
          )}
        </div>
        <span className="text-xs text-zinc-500">{initialData.email}</span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        {mod === "atolye" ? (
          <p className="text-xs text-zinc-500">
            Şahsi araçlarınızın <strong>Plaka Sorgula (Garajım)</strong> ekranında otomatik görünmesi için kişisel telefon numaranızı kaydedebilirsiniz.
          </p>
        ) : (
          eksik && (
            <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/20 rounded-lg px-3 py-2">
              Atölyelerde kayıtlı araçlarınızın Garajım sayfasında otomatik görünmesi için telefon numaranızı ekleyin.
            </p>
          )
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Ad Soyad"
            name="name"
            defaultValue={initialData.name}
            placeholder="Ahmet Yılmaz"
            required
          />
          <TelefonInput
            label="Telefon Numarası"
            name="telefon"
            defaultValue={initialData.telefon}
            required
          />
        </div>

        {mod === "bireysel" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Şehir"
              name="sehir"
              defaultValue={initialData.sehir}
              placeholder="Örn: İstanbul"
            />
            <Input
              label="Adres (Opsiyonel)"
              name="adres"
              defaultValue={initialData.adres}
              placeholder="İlçe / Mahalle"
            />
          </div>
        )}

        {hata && (
          <p className="text-xs text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2">
            {hata}
          </p>
        )}

        {kaydedildi && (
          <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Profil bilgileriniz kaydedildi.
          </p>
        )}

        <div className="flex justify-end">
          <Button type="submit" size="sm" loading={isPending}>
            Bilgileri Kaydet
          </Button>
        </div>
      </form>
    </Card>
  );
}
