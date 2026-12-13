"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { fotoEkle, fotoSil } from "@/app/(app)/isler/actions";
import type { IsFotoItem } from "@/types/isler";
import { Trash2, Lock } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/toast";

interface Props {
  isId: string;
  tip: "FOTO" | "FATURA";
  fotolar: IsFotoItem[];
  kilitli?: boolean;
}

export function FotoSection({ isId, tip, fotolar, kilitli = false }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [fotoHata, setFotoHata] = useState<string | null>(null);
  const [fotoPending, startFotoTransition] = useTransition();
  const [seciliFotolar, setSeciliFotolar] = useState<File[]>([]);
  const [onizlemeler, setOnizlemeler] = useState<string[]>([]);

  const filtrelenmis = fotolar.filter((f) =>
    tip === "FATURA" ? f.tip === "FATURA" : (f.tip || "FOTO") !== "FATURA"
  );

  const isFatura = tip === "FATURA";
  const inputId = `${tip.toLowerCase()}-${isId}`;

  function handleFotoEkle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("isId", isId);
    startFotoTransition(async () => {
      const sonuc = await fotoEkle(isId, fd);
      if (sonuc?.hata) {
        setFotoHata(sonuc.hata);
        toast({
          baslik: isFatura ? "Fatura yüklenemedi" : "Fotoğraf yüklenemedi",
          aciklama: sonuc.hata,
          varyant: "hata",
        });
        return;
      }
      toast({
        baslik: isFatura ? "Fatura yüklendi" : "Fotoğraflar yüklendi",
        aciklama: `${seciliFotolar.length} dosya kaydedildi.`,
        varyant: "basari",
      });
      setFotoHata(null);
      onizlemeler.forEach((u) => URL.revokeObjectURL(u));
      setOnizlemeler([]);
      setSeciliFotolar([]);
      form.reset();
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2 pt-1">
      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        {isFatura ? "Faturalar" : "Fotoğraflar"} ({filtrelenmis.length})
      </span>

      {filtrelenmis.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {filtrelenmis.map((f) => (
            <div
              key={f.id}
              className="relative aspect-square overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 group"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/fotograf?key=${encodeURIComponent(f.key)}`}
                alt={isFatura ? "Fatura" : "İş fotoğrafı"}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  startFotoTransition(async () => {
                    const sonuc = await fotoSil(isId, f.id);
                    if (sonuc?.hata) {
                      toast({ baslik: "Silinemedi", aciklama: sonuc.hata, varyant: "hata" });
                      return;
                    }
                    toast({ baslik: isFatura ? "Fatura silindi" : "Fotoğraf silindi", varyant: "bilgi" });
                    router.refresh();
                  })
                }
                className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full w-7 h-7 flex items-center justify-center shadow-md"
                title="Sil"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {kilitli ? (
        <div className="mt-1 flex items-center justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 p-3 text-xs">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
            <Lock className="h-4 w-4 shrink-0" />
            <span>Fatura yükleme ve arşivleme özelliği Premium planda aktiftir.</span>
          </div>
          <Link
            href="/planlar"
            className="shrink-0 font-semibold text-amber-900 dark:text-amber-200 underline underline-offset-2 hover:opacity-80"
          >
            Planları Gör
          </Link>
        </div>
      ) : (
        <form onSubmit={handleFotoEkle} className="flex flex-col gap-2 mt-2">
          {isFatura && <input type="hidden" name="tip" value="FATURA" />}
          <label
            htmlFor={inputId}
            className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl p-4 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
          >
            <span className="text-sm font-medium text-zinc-500">
              {isFatura ? "Fatura fotoğrafı seç" : "Fotoğraf seç"}
            </span>
            {!isFatura && (
              <span className="text-xs text-zinc-400 text-center">
                Galeriden veya kameradan çoklu seçim yapabilirsiniz
              </span>
            )}
            <input
              id={inputId}
              type="file"
              name="foto"
              accept="image/*"
              multiple
              capture={isFatura ? undefined : "environment"}
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                onizlemeler.forEach((u) => URL.revokeObjectURL(u));
                setSeciliFotolar(files);
                setOnizlemeler(files.map((f) => URL.createObjectURL(f)));
              }}
            />
          </label>

          {onizlemeler.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {onizlemeler.map((src, i) => (
                <div
                  key={i}
                  className="aspect-square overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 relative"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="önizleme" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}

          {seciliFotolar.length > 0 && (
            <p className="text-xs text-zinc-500">
              {seciliFotolar.length} fotoğraf seçildi
            </p>
          )}

          <Button
            size="sm"
            type="submit"
            disabled={fotoPending || seciliFotolar.length === 0}
            className="self-end"
          >
            {fotoPending
              ? "Yükleniyor..."
              : isFatura
              ? "Faturaları Yükle"
              : "Seçilenleri Yükle"}
          </Button>
        </form>
      )}
      {fotoHata && <p className="text-xs text-red-600">{fotoHata}</p>}
    </div>
  );
}
