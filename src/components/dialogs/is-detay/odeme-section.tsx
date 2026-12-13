"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  odemeEkle,
  odemeSil,
  isToplamGuncelle,
} from "@/app/(app)/isler/actions";
import type { IsOdemeItem } from "@/types/isler";
import { Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { bildirimleriYenile } from "@/lib/bildirim-istemci";

interface Props {
  isId: string;
  tahminiTutar?: number | null;
  gercekTutar?: number | null;
  odemeler: IsOdemeItem[];
}

export function OdemeSection({
  isId,
  tahminiTutar,
  gercekTutar,
  odemeler,
}: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [odemeTutar, setOdemeTutar] = useState("");
  const [odemeNotlar, setOdemeNotlar] = useState("");
  const [odemeTarih, setOdemeTarih] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [odemePending, startOdemeTransition] = useTransition();

  const toplam = gercekTutar ?? tahminiTutar ?? 0;
  const odenen = odemeler.reduce((s, o) => s + o.tutar, 0);
  const kalan = toplam - odenen;

  return (
    <div className="flex flex-col gap-2 pt-1">
      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Ödemeler
      </span>
      <div className="flex flex-col gap-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            startOdemeTransition(async () => {
              const sonuc = await isToplamGuncelle(isId, fd);
              if (sonuc?.hata) {
                toast({ baslik: "Tutar kaydedilemedi", aciklama: sonuc.hata, varyant: "hata" });
                return;
              }
              toast({ baslik: "İş tutarı güncellendi", varyant: "basari" });
              router.refresh();
            });
          }}
          className="flex gap-2"
        >
          <Input
            name="toplam"
            type="number"
            placeholder="Toplam tutar (₺)"
            defaultValue={toplam || ""}
            className="text-xs h-9"
          />
          <Button size="sm" type="submit" variant="outline" disabled={odemePending}>
            Kaydet
          </Button>
        </form>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-2 bg-zinc-50 dark:bg-zinc-800/60 rounded-lg">
            <span className="text-[10px] text-zinc-500 block">Toplam</span>
            <span className="text-sm font-semibold">
              {toplam.toLocaleString("tr-TR")} ₺
            </span>
          </div>
          <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <span className="text-[10px] text-zinc-500 block">Ödenen</span>
            <span className="text-sm font-semibold text-green-600">
              {odenen.toLocaleString("tr-TR")} ₺
            </span>
          </div>
          <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <span className="text-[10px] text-zinc-500 block">Kalan</span>
            <span className="text-sm font-semibold text-red-600">
              {kalan.toLocaleString("tr-TR")} ₺
            </span>
          </div>
        </div>

        {odemeler.length > 0 && (
          <ul className="flex flex-col gap-1 max-h-32 overflow-y-auto">
            {odemeler.map((o) => (
              <li
                key={o.id}
                className="flex items-center justify-between text-xs p-2 bg-zinc-50 dark:bg-zinc-800/40 rounded-lg"
              >
                <span>
                  {o.tutar.toLocaleString("tr-TR")} ₺
                  {o.notlar ? ` — ${o.notlar}` : ""}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-400">{o.tarih}</span>
                  <button
                    type="button"
                    onClick={() =>
                      startOdemeTransition(async () => {
                        const sonuc = await odemeSil(o.id);
                        if (sonuc?.hata) {
                          toast({ baslik: "Ödeme silinemedi", aciklama: sonuc.hata, varyant: "hata" });
                          return;
                        }
                        toast({ baslik: "Ödeme silindi", varyant: "bilgi" });
                        router.refresh();
                      })
                    }
                    className="text-red-500 hover:text-red-700"
                    title="Sil"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!odemeTutar.trim()) return;
            const fd = new FormData();
            fd.set("tutar", odemeTutar.trim());
            fd.set("notlar", odemeNotlar.trim());
            fd.set("tarih", odemeTarih);
            startOdemeTransition(async () => {
              const sonuc = await odemeEkle(isId, fd);
              if (sonuc?.hata) {
                toast({ baslik: "Ödeme kaydedilemedi", aciklama: sonuc.hata, varyant: "hata" });
                return;
              }
              const kalanYeni = kalan - Number(odemeTutar);
              toast({
                baslik: "Ödeme kaydedildi",
                aciklama:
                  kalanYeni <= 0
                    ? "Kalan bakiye sıfırlandı, borç kapandı."
                    : `Kalan bakiye: ${kalanYeni.toLocaleString("tr-TR")} ₺`,
                varyant: kalanYeni <= 0 ? "basari" : "bilgi",
              });
              bildirimleriYenile();
              setOdemeTutar("");
              setOdemeNotlar("");
              router.refresh();
            });
          }}
          className="flex flex-wrap sm:flex-nowrap gap-2 mt-2"
        >
          <Input
            placeholder="Tutar (₺)"
            value={odemeTutar}
            onChange={(e) => setOdemeTutar(e.target.value)}
            className="text-xs h-9"
            type="number"
          />
          <Input
            type="date"
            value={odemeTarih}
            onChange={(e) => setOdemeTarih(e.target.value)}
            className="text-xs h-9 w-auto"
          />
          <Input
            placeholder="Not (opsiyonel)"
            value={odemeNotlar}
            onChange={(e) => setOdemeNotlar(e.target.value)}
            className="text-xs h-9"
          />
          <Button size="sm" type="submit" disabled={odemePending}>
            {odemePending ? "..." : "Öde"}
          </Button>
        </form>
      </div>
    </div>
  );
}
